import { db } from "./db";
import { users, friendships, messages, blockedUsers, accessBlocks, emailConsent, emailThreads, emailMessages, type User, type Friendship, type Message, type AccessBlock, type EmailConsent, type EmailThread, type EmailMessage } from "@shared/schema";
import { eq, and, or, sql, desc, isNull, inArray, notInArray } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUniqueCode(code: string): Promise<User | undefined>;
  createUser(data: { email: string; password?: string; name: string; uniqueCode: string; cipherKey: string }): Promise<User>;
  deleteUser(userId: string): Promise<void>;
  updateUserLocation(userId: string, latitude: number, longitude: number, ipAddress?: string): Promise<void>;
  
  // Friendship operations
  getFriends(userId: string): Promise<User[]>;
  getFriendship(userId: string, friendId: string): Promise<Friendship | undefined>;
  createFriendship(userId: string, friendId: string): Promise<void>;
  deleteFriendship(userId: string, friendId: string): Promise<void>;
  getMutualFriendsCount(userId: string, targetUserId: string): Promise<number>;
  getSuggestedFriends(userId: string): Promise<Array<User & { mutualCount: number }>>;
  
  // Message operations
  getConversationMessages(userId: string, friendId: string): Promise<Message[]>;
  createMessage(senderId: string, receiverId: string, encryptedContent: string, encryptedKey: string): Promise<Message>;
  markMessageAsRead(messageId: string): Promise<void>;
  markMessageAsDelivered(messageId: string): Promise<void>;
  deleteOldMessages(): Promise<void>;
  
  // Block operations
  blockUser(userId: string, blockedUserId: string): Promise<void>;
  unblockUser(userId: string, blockedUserId: string): Promise<void>;
  isBlocked(userId: string, otherUserId: string): Promise<boolean>;
  getBlockedUserIds(userId: string): Promise<string[]>;
  
  // Access block operations
  recordAccessBlock(userId: string, country: string, latitude?: number, longitude?: number, ipAddress?: string): Promise<AccessBlock>;
  
  // Email operations
  getUserChattyEmail(userId: string): Promise<string | undefined>;
  setChattyEmail(userId: string, email: string): Promise<void>;
  setAgentMailInboxId(userId: string, inboxId: string): Promise<void>;
  getAgentMailInboxId(userId: string): Promise<string | undefined>;
  hasEmailConsent(userId: string): Promise<boolean>;
  createEmailConsent(userId: string): Promise<EmailConsent>;
  createEmailThread(userId: string, recipientEmail: string, subject: string): Promise<EmailThread>;
  getEmailThreads(userId: string): Promise<EmailThread[]>;
  getEmailThread(threadId: string): Promise<EmailThread | undefined>;
  updateThreadLastMessage(threadId: string): Promise<void>;
  createEmailMessage(threadId: string, fromEmail: string, toEmail: string, subject: string, body: string, isOutbound: boolean, agentMailId?: string): Promise<EmailMessage>;
  getThreadMessages(threadId: string): Promise<EmailMessage[]>;
  findThreadByRecipientAndSubject(userId: string, recipientEmail: string, subject: string): Promise<EmailThread | undefined>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  async getUserByUniqueCode(code: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.uniqueCode, code)).limit(1);
    return user;
  }

  async createUser(data: { email: string; password?: string; name: string; uniqueCode: string; cipherKey: string }): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async getFriends(userId: string): Promise<User[]> {
    const friends = await db
      .select()
      .from(friendships)
      .innerJoin(users, 
        or(
          and(eq(friendships.userId, userId), eq(friendships.friendId, users.id)),
          and(eq(friendships.friendId, userId), eq(friendships.userId, users.id))
        )!
      )
      .where(
        or(
          eq(friendships.userId, userId),
          eq(friendships.friendId, userId)
        )!
      );

    const blockedIds = await this.getBlockedUserIds(userId);
    return friends
      .map(f => f.users)
      .filter((f: User) => f.id !== userId && !blockedIds.includes(f.id));
  }

  async getFriendship(userId: string, friendId: string): Promise<Friendship | undefined> {
    const [friendship] = await db
      .select()
      .from(friendships)
      .where(
        or(
          and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)),
          and(eq(friendships.userId, friendId), eq(friendships.friendId, userId))
        )!
      )
      .limit(1);
    return friendship;
  }

  async createFriendship(userId: string, friendId: string): Promise<void> {
    await db.insert(friendships).values({
      userId,
      friendId,
    });
  }

  async deleteFriendship(userId: string, friendId: string): Promise<void> {
    await db
      .delete(friendships)
      .where(
        or(
          and(eq(friendships.userId, userId), eq(friendships.friendId, friendId)),
          and(eq(friendships.userId, friendId), eq(friendships.friendId, userId))
        )!
      );
  }

  async getMutualFriendsCount(userId: string, targetUserId: string): Promise<number> {
    const userFriends = await this.getFriends(userId);
    const targetFriends = await this.getFriends(targetUserId);
    
    const userFriendIds = new Set(userFriends.map(f => f.id));
    const mutualCount = targetFriends.filter(f => userFriendIds.has(f.id)).length;
    
    return mutualCount;
  }

  async getSuggestedFriends(userId: string): Promise<Array<User & { mutualCount: number }>>  {
    const userFriends = await this.getFriends(userId);
    const userFriendIds = new Set(userFriends.map(f => f.id));
    
    const suggestions = new Map<string, number>();
    
    for (const friend of userFriends) {
      const friendsOfFriend = await this.getFriends(friend.id);
      for (const fof of friendsOfFriend) {
        if (fof.id !== userId && !userFriendIds.has(fof.id)) {
          suggestions.set(fof.id, (suggestions.get(fof.id) || 0) + 1);
        }
      }
    }
    
    const suggestionIds = Array.from(suggestions.keys());
    
    if (suggestionIds.length === 0) {
      return [];
    }
    
    const suggestedUsers = await db
      .select()
      .from(users)
      .where(inArray(users.id, suggestionIds));
    
    return suggestedUsers.map((user: User) => ({
      ...user,
      mutualCount: suggestions.get(user.id) || 0,
    })).sort((a: any, b: any) => b.mutualCount - a.mutualCount);
  }

  async getConversationMessages(userId: string, friendId: string): Promise<Message[]> {
    const msgs = await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId), eq(messages.receiverId, friendId)),
          and(eq(messages.senderId, friendId), eq(messages.receiverId, userId))
        )!
      )
      .orderBy(desc(messages.createdAt));
    
    return msgs;
  }

  async createMessage(senderId: string, receiverId: string, encryptedContent: string, encryptedKey: string): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values({
        senderId,
        receiverId,
        encryptedContent,
        encryptedKey,
        isEphemeral: true,
      })
      .returning();
    
    return message;
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    await db
      .update(messages)
      .set({
        isRead: true,
        readAt: new Date(),
      })
      .where(eq(messages.id, messageId));
  }

  async markMessageAsDelivered(messageId: string): Promise<void> {
    await db
      .update(messages)
      .set({
        deliveredAt: new Date(),
      })
      .where(eq(messages.id, messageId));
  }

  async deleteOldMessages(): Promise<void> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await db
      .delete(messages)
      .where(sql`${messages.createdAt} < ${twentyFourHoursAgo}`);
  }

  async blockUser(userId: string, blockedUserId: string): Promise<void> {
    await db.insert(blockedUsers).values({ userId, blockedUserId });
  }

  async unblockUser(userId: string, blockedUserId: string): Promise<void> {
    await db.delete(blockedUsers).where(
      and(eq(blockedUsers.userId, userId), eq(blockedUsers.blockedUserId, blockedUserId))!
    );
  }

  async isBlocked(userId: string, otherUserId: string): Promise<boolean> {
    const [block] = await db.select().from(blockedUsers).where(
      or(
        and(eq(blockedUsers.userId, userId), eq(blockedUsers.blockedUserId, otherUserId)),
        and(eq(blockedUsers.userId, otherUserId), eq(blockedUsers.blockedUserId, userId))
      )!
    ).limit(1);
    return !!block;
  }

  async getBlockedUserIds(userId: string): Promise<string[]> {
    const blocks = await db.select().from(blockedUsers).where(eq(blockedUsers.userId, userId));
    return blocks.map(b => b.blockedUserId);
  }

  async deleteUser(userId: string): Promise<void> {
    await db.delete(messages).where(
      or(
        eq(messages.senderId, userId),
        eq(messages.receiverId, userId)
      )!
    );
    
    await db.delete(friendships).where(
      or(
        eq(friendships.userId, userId),
        eq(friendships.friendId, userId)
      )!
    );
    
    await db.delete(blockedUsers).where(
      or(
        eq(blockedUsers.userId, userId),
        eq(blockedUsers.blockedUserId, userId)
      )!
    );
    
    await db.delete(users).where(eq(users.id, userId));
  }

  async updateUserLocation(userId: string, latitude: number, longitude: number, ipAddress?: string): Promise<void> {
    await db.update(users).set({
      latitude,
      longitude,
      ipAddress: ipAddress || null,
      lastLocationUpdate: new Date(),
    }).where(eq(users.id, userId));
  }

  async recordAccessBlock(userId: string, country: string, latitude?: number, longitude?: number, ipAddress?: string): Promise<AccessBlock> {
    const [block] = await db.insert(accessBlocks).values({
      userId,
      country,
      latitude: latitude || null,
      longitude: longitude || null,
      ipAddress: ipAddress || null,
    }).returning();
    return block;
  }

  async getUserChattyEmail(userId: string): Promise<string | undefined> {
    const user = await this.getUser(userId);
    return user?.chattyEmail || undefined;
  }

  async setChattyEmail(userId: string, email: string): Promise<void> {
    await db.update(users).set({ chattyEmail: email }).where(eq(users.id, userId));
  }

  async setAgentMailInboxId(userId: string, inboxId: string): Promise<void> {
    await db.update(users).set({ agentMailInboxId: inboxId }).where(eq(users.id, userId));
  }

  async getAgentMailInboxId(userId: string): Promise<string | undefined> {
    const user = await this.getUser(userId);
    return user?.agentMailInboxId || undefined;
  }

  async hasEmailConsent(userId: string): Promise<boolean> {
    const [consent] = await db.select().from(emailConsent).where(eq(emailConsent.userId, userId)).limit(1);
    return !!consent;
  }

  async createEmailConsent(userId: string): Promise<EmailConsent> {
    const [consent] = await db.insert(emailConsent).values({ userId }).returning();
    return consent;
  }

  async createEmailThread(userId: string, recipientEmail: string, subject: string): Promise<EmailThread> {
    const [thread] = await db.insert(emailThreads).values({
      userId,
      recipientEmail,
      subject,
      lastMessageAt: new Date(),
    }).returning();
    return thread;
  }

  async getEmailThreads(userId: string): Promise<EmailThread[]> {
    return await db.select()
      .from(emailThreads)
      .where(eq(emailThreads.userId, userId))
      .orderBy(desc(emailThreads.lastMessageAt));
  }

  async getEmailThread(threadId: string): Promise<EmailThread | undefined> {
    const [thread] = await db.select()
      .from(emailThreads)
      .where(eq(emailThreads.id, threadId))
      .limit(1);
    return thread;
  }

  async updateThreadLastMessage(threadId: string): Promise<void> {
    await db.update(emailThreads)
      .set({ lastMessageAt: new Date() })
      .where(eq(emailThreads.id, threadId));
  }

  async createEmailMessage(
    threadId: string,
    fromEmail: string,
    toEmail: string,
    subject: string,
    body: string,
    isOutbound: boolean,
    agentMailId?: string
  ): Promise<EmailMessage> {
    const [message] = await db.insert(emailMessages).values({
      threadId,
      fromEmail,
      toEmail,
      subject,
      body,
      isOutbound,
      agentMailId: agentMailId || null,
    }).returning();
    return message;
  }

  async getThreadMessages(threadId: string): Promise<EmailMessage[]> {
    return await db.select()
      .from(emailMessages)
      .where(eq(emailMessages.threadId, threadId))
      .orderBy(emailMessages.createdAt);
  }

  async findThreadByRecipientAndSubject(userId: string, recipientEmail: string, subject: string): Promise<EmailThread | undefined> {
    const [thread] = await db.select()
      .from(emailThreads)
      .where(
        and(
          eq(emailThreads.userId, userId),
          eq(emailThreads.recipientEmail, recipientEmail),
          eq(emailThreads.subject, subject)
        )!
      )
      .limit(1);
    return thread;
  }
}

export const storage = new DbStorage();
