import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { sessionMiddleware } from "./index";
import { storage } from "./storage";
import { encryptWithEphemeralKey, decryptWithEphemeralKey } from "./encryption";
import { isInRestrictedCountry, getRestrictedCountry } from "./geolocation";
import passport from "./auth";
import type { User } from "@shared/schema";
import { sanitizeUser } from "./utils";
import bcrypt from "bcrypt";
import { randomBytes } from "crypto";
import rateLimit from "express-rate-limit";
import { db } from "./db";
import { messages } from "@shared/schema";
import { eq } from "drizzle-orm";
import { createInbox, sendEmail as sendAgentEmail, getInboxMessages } from "./agentmail";
import { z } from "zod";

function isAuthenticated(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: "Unauthorized" });
}

function generateUniqueCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CHAT-';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  code += '-';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function generateCipherKey(): string {
  return randomBytes(32).toString('base64');
}

// Rate limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: { error: "Too many authentication attempts, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

const messageLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 messages per minute
  message: { error: "Too many messages, please slow down" },
  standardHeaders: true,
  legacyHeaders: false,
});

const friendLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 friend requests per minute
  message: { error: "Too many friend requests, please slow down" },
  standardHeaders: true,
  legacyHeaders: false,
});

const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 emails per hour
  message: { error: "Too many emails sent, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  // Per-user rate limiting for messages (persists across reconnects)
  const userMessageTimestamps = new Map<string, number[]>();
  const MESSAGE_LIMIT = 30; // 30 messages
  const MESSAGE_WINDOW = 60000; // per 60 seconds

  // Auth routes
  app.get("/auth/google", passport.authenticate("google", {
    scope: ["profile", "email"],
  }));

  app.get("/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/" }),
    (req, res) => {
      res.redirect("/");
    }
  );

  app.post("/api/auth/signup", authLimiter, async (req, res) => {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        return res.status(400).json({ error: "All fields are required" });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const uniqueCode = generateUniqueCode();
      const cipherKey = generateCipherKey();

      const user = await storage.createUser({
        email,
        password: hashedPassword,
        name,
        uniqueCode,
        cipherKey,
      });

      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to log in" });
        }
        res.json(sanitizeUser(user));
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  app.post("/api/auth/login",
    authLimiter,
    passport.authenticate("local"),
    (req, res) => {
      res.json(sanitizeUser(req.user as User));
    }
  );

  app.post("/api/logout", (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  app.delete("/api/account/delete", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      await storage.deleteUser(user.id);
      req.logout(() => {
        res.json({ success: true });
      });
    } catch (error) {
      console.error("Delete account error:", error);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  app.post("/api/location", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const { latitude, longitude } = req.body;
      
      if (typeof latitude !== 'number' || typeof longitude !== 'number') {
        return res.status(400).json({ error: "Invalid location data" });
      }

      // Check if user is in restricted country
      if (isInRestrictedCountry(latitude, longitude)) {
        const country = getRestrictedCountry(latitude, longitude);
        const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || 
                         req.socket.remoteAddress;
        
        await storage.recordAccessBlock(user.id, country || 'unknown', latitude, longitude, ipAddress);
        
        req.logout(() => {
          res.status(403).json({ 
            error: "Access denied. You have breached section 10 of the Privacy Policy.",
            restricted: true
          });
        });
        return;
      }

      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || 
                       req.socket.remoteAddress;
      
      await storage.updateUserLocation(user.id, latitude, longitude, ipAddress);
      res.json({ success: true });
    } catch (error) {
      console.error("Location update error:", error);
      res.status(500).json({ error: "Failed to update location" });
    }
  });

  app.get("/api/user", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    
    // Check if user is in restricted country
    if (user.latitude && user.longitude && isInRestrictedCountry(user.latitude, user.longitude)) {
      const country = getRestrictedCountry(user.latitude, user.longitude);
      await storage.recordAccessBlock(user.id, country || 'unknown', user.latitude, user.longitude, user.ipAddress || undefined);
      
      req.logout(() => {
        res.status(403).json({ 
          error: "Access denied. You have breached section 10 of the Privacy Policy.",
          restricted: true
        });
      });
      return;
    }
    
    res.json(sanitizeUser(user));
  });

  // Friend routes
  app.get("/api/friends", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const friends = await storage.getFriends(user.id);
    res.json(friends.map(sanitizeUser));
  });

  app.get("/api/friends/suggestions", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const suggestions = await storage.getSuggestedFriends(user.id);
    res.json(suggestions.map(s => ({ ...sanitizeUser(s), mutualCount: s.mutualCount })));
  });

  app.post("/api/friends/add", isAuthenticated, friendLimiter, async (req, res) => {
    const user = req.user as User;
    const { uniqueCode } = req.body;

    const friend = await storage.getUserByUniqueCode(uniqueCode);
    if (!friend) {
      return res.status(404).json({ error: "User not found" });
    }

    if (friend.id === user.id) {
      return res.status(400).json({ error: "Cannot add yourself" });
    }

    const existing = await storage.getFriendship(user.id, friend.id);
    if (existing) {
      return res.status(400).json({ error: "Already friends" });
    }

    await storage.createFriendship(user.id, friend.id);
    const mutualCount = await storage.getMutualFriendsCount(user.id, friend.id);

    res.json({ friend: sanitizeUser(friend), mutualCount });
  });

  app.delete("/api/friends/:friendId", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    await storage.deleteFriendship(user.id, req.params.friendId);
    res.json({ success: true });
  });

  app.post("/api/block/:userId", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    await storage.blockUser(user.id, req.params.userId);
    await storage.deleteFriendship(user.id, req.params.userId);
    res.json({ success: true });
  });

  app.delete("/api/block/:userId", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    await storage.unblockUser(user.id, req.params.userId);
    res.json({ success: true });
  });

  // Email routes
  app.post("/api/email/consent", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      
      const hasConsent = await storage.hasEmailConsent(user.id);
      if (hasConsent) {
        const chattyEmail = await storage.getUserChattyEmail(user.id);
        return res.json({ success: true, chattyEmail, message: "Already consented" });
      }

      await storage.createEmailConsent(user.id);
      
      // Generate unique chatty.app email if not exists
      let chattyEmail = await storage.getUserChattyEmail(user.id);
      if (!chattyEmail) {
        const username = user.uniqueCode.toLowerCase().replace(/-/g, '');
        try {
          const inbox = await createInbox(username);
          chattyEmail = (inbox as any).email || `${username}@chatty.app`;
          const inboxId = (inbox as any).inbox_id || (inbox as any).inboxId || username;
          await storage.setChattyEmail(user.id, chattyEmail);
          await storage.setAgentMailInboxId(user.id, inboxId);
        } catch (error: any) {
          // If inbox already exists, this is fine (idempotent)
          if (error?.message?.includes("already exists") || error?.statusCode === 409) {
            console.log("Inbox already exists for user", user.id);
            // Use the username as fallback email
            chattyEmail = `${username}@chatty.app`;
            await storage.setChattyEmail(user.id, chattyEmail);
            await storage.setAgentMailInboxId(user.id, username);
          } else {
            console.error("AgentMail inbox creation error:", error);
            throw error;
          }
        }
      }
      
      // Ensure chattyEmail exists before returning
      if (!chattyEmail) {
        throw new Error("Failed to generate chatty email address");
      }

      res.json({ success: true, chattyEmail });
    } catch (error) {
      console.error("Email consent error:", error);
      res.status(500).json({ error: "Failed to process consent" });
    }
  });

  app.get("/api/email/consent", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const hasConsent = await storage.hasEmailConsent(user.id);
    const chattyEmail = await storage.getUserChattyEmail(user.id);
    res.json({ hasConsent, chattyEmail });
  });

  app.post("/api/email/send", isAuthenticated, emailLimiter, async (req, res) => {
    try {
      const user = req.user as User;
      
      // Validate request body with Zod
      const schema = z.object({
        to: z.string().email("Invalid recipient email"),
        subject: z.string().min(1, "Subject is required").max(200, "Subject too long"),
        body: z.string().min(1, "Body is required").max(50000, "Body too long"),
      });

      const result = schema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors[0].message });
      }

      const { to, subject, body } = result.data;

      const hasConsent = await storage.hasEmailConsent(user.id);
      if (!hasConsent) {
        return res.status(403).json({ error: "Email consent required" });
      }

      let chattyEmail = await storage.getUserChattyEmail(user.id);
      if (!chattyEmail) {
        return res.status(400).json({ error: "No email address configured" });
      }

      // Find or create thread
      let thread = await storage.findThreadByRecipientAndSubject(user.id, to, subject);
      if (!thread) {
        thread = await storage.createEmailThread(user.id, to, subject);
      }

      // Get inbox ID
      const inboxId = await storage.getAgentMailInboxId(user.id);
      if (!inboxId) {
        return res.status(400).json({ error: "Email inbox not configured" });
      }
      
      await sendAgentEmail(inboxId, to, subject, body);

      // Store message
      await storage.createEmailMessage(thread.id, chattyEmail, to, subject, body, true);
      await storage.updateThreadLastMessage(thread.id);

      res.json({ success: true, threadId: thread.id });
    } catch (error) {
      console.error("Email send error:", error);
      res.status(500).json({ error: "Failed to send email" });
    }
  });

  app.get("/api/email/threads", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const hasConsent = await storage.hasEmailConsent(user.id);
      
      if (!hasConsent) {
        return res.json({ threads: [], needsConsent: true });
      }

      const threads = await storage.getEmailThreads(user.id);
      res.json({ threads, needsConsent: false });
    } catch (error) {
      console.error("Get threads error:", error);
      res.status(500).json({ error: "Failed to get threads" });
    }
  });

  app.get("/api/email/threads/:threadId", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const thread = await storage.getEmailThread(req.params.threadId);
      
      if (!thread || thread.userId !== user.id) {
        return res.status(404).json({ error: "Thread not found" });
      }

      const messages = await storage.getThreadMessages(thread.id);
      res.json({ thread, messages });
    } catch (error) {
      console.error("Get thread messages error:", error);
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  // Message routes
  app.get("/api/messages/:friendId", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const friend = await storage.getUser(req.params.friendId);
    if (!friend) {
      return res.status(404).json({ error: "Friend not found" });
    }

    const messages = await storage.getConversationMessages(user.id, req.params.friendId);
    
    const decryptedMessages = messages.map(msg => {
      const cipherKeyToUse = msg.receiverId === user.id ? user.cipherKey : friend.cipherKey;
      return {
        ...msg,
        content: decryptWithEphemeralKey(msg.encryptedContent, msg.encryptedKey, cipherKeyToUse),
      };
    });

    res.json(decryptedMessages);
  });

  app.post("/api/messages/:friendId/read", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const { messageId } = req.body;
    
    // Verify ownership - user must be the receiver
    const [message] = await db.select().from(messages).where(eq(messages.id, messageId)).limit(1);
    if (!message || message.receiverId !== user.id) {
      console.log(`[SECURITY] Unauthorized read receipt attempt via REST API`);
      return res.status(403).json({ error: "Forbidden" });
    }
    
    await storage.markMessageAsRead(messageId);
    res.json({ success: true });
  });

  // WebSocket for real-time messaging with session auth
  io.engine.use(sessionMiddleware);
  io.engine.use(passport.initialize());
  io.engine.use(passport.session());

  io.on("connection", (socket: any) => {
    const user = socket.request.user as User | undefined;
    
    if (!user) {
      socket.disconnect();
      return;
    }

    const userId = user.id;
    const sessionId = socket.request.sessionID;
    socket.join(`user:${userId}`);

    socket.on("send_message", async (data: {
      receiverId: string;
      content: string;
    }) => {
      // Per-user rate limit check (persists across reconnects)
      const now = Date.now();
      const timestamps = userMessageTimestamps.get(userId) || [];
      timestamps.push(now);
      const recentMessages = timestamps.filter(ts => now - ts < MESSAGE_WINDOW);
      userMessageTimestamps.set(userId, recentMessages);

      if (recentMessages.length > MESSAGE_LIMIT) {
        console.log(`[SECURITY] Session ${sessionId.substring(0, 8)}... exceeded message rate limit`);
        socket.emit("error", { message: "Too many messages, please slow down" });
        return;
      }

      const receiver = await storage.getUser(data.receiverId);
      if (!receiver) return;

      const isBlocked = await storage.isBlocked(userId, data.receiverId);
      if (isBlocked) return;

      const { encryptedContent, encryptedKey } = encryptWithEphemeralKey(data.content, receiver.cipherKey);
      const message = await storage.createMessage(userId, data.receiverId, encryptedContent, encryptedKey);

      io.to(`user:${data.receiverId}`).emit("new_message", {
        ...message,
        content: data.content,
      });

      socket.emit("message_sent", {
        ...message,
        content: data.content,
      });
    });

    socket.on("message_delivered", async (data: { messageId: string }) => {
      const [message] = await db.select().from(messages).where(eq(messages.id, data.messageId)).limit(1);
      
      // Verify the user is the receiver of this message
      if (!message || message.receiverId !== userId) {
        console.log(`[SECURITY] Unauthorized delivery receipt attempt (session: ${sessionId.substring(0, 8)}...)`);
        return;
      }

      await storage.markMessageAsDelivered(data.messageId);
      io.to(`user:${message.senderId}`).emit("message_status_update", {
        messageId: data.messageId,
        status: "delivered",
        deliveredAt: new Date(),
      });
    });

    socket.on("message_read", async (data: { messageId: string }) => {
      const [message] = await db.select().from(messages).where(eq(messages.id, data.messageId)).limit(1);
      
      // Verify the user is the receiver of this message
      if (!message || message.receiverId !== userId) {
        console.log(`[SECURITY] Unauthorized read receipt attempt (session: ${sessionId.substring(0, 8)}...)`);
        return;
      }

      await storage.markMessageAsRead(data.messageId);
      io.to(`user:${message.senderId}`).emit("message_status_update", {
        messageId: data.messageId,
        status: "read",
        readAt: new Date(),
      });
    });

    socket.on("disconnect", () => {
      socket.leave(`user:${userId}`);
    });
  });

  // Cleanup messages older than 24 hours periodically
  setInterval(async () => {
    await storage.deleteOldMessages();
  }, 60000); // Every minute

  return httpServer;
}
