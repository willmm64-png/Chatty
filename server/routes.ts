import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { sessionMiddleware } from "./index";
import { storage } from "./storage";
import { encryptMessage, decryptMessage } from "./encryption";
import passport from "./auth";
import type { User } from "@shared/schema";
import { sanitizeUser } from "./utils";
import bcrypt from "bcrypt";
import { randomBytes } from "crypto";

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

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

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

  app.post("/api/auth/signup", async (req, res) => {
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

  app.get("/api/user", isAuthenticated, (req, res) => {
    res.json(sanitizeUser(req.user as User));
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

  app.post("/api/friends/add", isAuthenticated, async (req, res) => {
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

  // Message routes
  app.get("/api/messages/:friendId", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const friend = await storage.getUser(req.params.friendId);
    if (!friend) {
      return res.status(404).json({ error: "Friend not found" });
    }

    const messages = await storage.getConversationMessages(user.id, req.params.friendId);
    
    const decryptedMessages = messages.map(msg => ({
      ...msg,
      content: msg.senderId === user.id 
        ? decryptMessage(msg.encryptedContent, user.cipherKey)
        : decryptMessage(msg.encryptedContent, friend.cipherKey),
    }));

    res.json(decryptedMessages);
  });

  app.post("/api/messages/:friendId/read", isAuthenticated, async (req, res) => {
    const { messageId } = req.body;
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
    socket.join(`user:${userId}`);

    socket.on("send_message", async (data: {
      receiverId: string;
      content: string;
    }) => {
      const receiver = await storage.getUser(data.receiverId);
      if (!receiver) return;

      const isBlocked = await storage.isBlocked(userId, data.receiverId);
      if (isBlocked) return;

      const encryptedContent = encryptMessage(data.content, user.cipherKey);
      const message = await storage.createMessage(userId, data.receiverId, encryptedContent);

      io.to(`user:${data.receiverId}`).emit("new_message", {
        ...message,
        content: data.content,
      });

      socket.emit("message_sent", {
        ...message,
        content: data.content,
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
