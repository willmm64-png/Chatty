import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { sessionMiddleware } from "./index";
import { storage } from "./storage";
import { encryptMessage, decryptMessage } from "./encryption";
import passport from "./auth";
import { supabase } from "./supabase";
import type { User } from "@shared/schema";
import { randomBytes } from "crypto";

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

async function isAuthenticated(req: any, res: any, next: any) {
  // Check session-based auth (Google OAuth)
  if (req.isAuthenticated()) {
    return next();
  }
  
  // Check JWT-based auth (Supabase)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    
    const { data: { user: supabaseUser }, error } = await supabase.auth.getUser(token);
    
    if (supabaseUser && !error) {
      const dbUser = await storage.getUserByEmail(supabaseUser.email!);
      if (dbUser) {
        req.user = dbUser;
        return next();
      }
    }
  }
  
  res.status(401).json({ error: "Unauthorized" });
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  // Auth routes - Google OAuth
  app.get("/auth/google", passport.authenticate("google", {
    scope: ["profile", "email"],
  }));

  app.get("/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/" }),
    (req, res) => {
      res.redirect("/");
    }
  );

  // Auth routes - JWT/Supabase
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password, name } = req.body;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      if (data.user) {
        const uniqueCode = generateUniqueCode();
        const cipherKey = generateCipherKey();

        const dbUser = await storage.createUser({
          email: data.user.email!,
          name: name || email.split('@')[0],
          uniqueCode,
          cipherKey,
          googleId: null,
          avatar: null,
        });

        return res.json({
          user: dbUser,
          session: data.session,
        });
      }

      res.status(400).json({ error: "Failed to create user" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return res.status(401).json({ error: error.message });
      }

      if (data.user) {
        const dbUser = await storage.getUserByEmail(data.user.email!);
        
        if (!dbUser) {
          return res.status(404).json({ error: "User not found in database" });
        }

        return res.json({
          user: dbUser,
          session: data.session,
        });
      }

      res.status(401).json({ error: "Authentication failed" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/user", isAuthenticated, (req, res) => {
    res.json(req.user);
  });

  // Friend routes
  app.get("/api/friends", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const friends = await storage.getFriends(user.id);
    res.json(friends);
  });

  app.get("/api/friends/suggestions", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    const suggestions = await storage.getSuggestedFriends(user.id);
    res.json(suggestions);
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

    res.json({ friend, mutualCount });
  });

  app.delete("/api/friends/:friendId", isAuthenticated, async (req, res) => {
    const user = req.user as User;
    await storage.deleteFriendship(user.id, req.params.friendId);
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

  // Cleanup viewed messages periodically
  setInterval(async () => {
    await storage.deleteViewedMessages();
  }, 60000); // Every minute

  return httpServer;
}
