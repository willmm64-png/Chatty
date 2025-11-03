import { apiRequest } from "./queryClient";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  uniqueCode: string;
  cipherKey: string;
  createdAt: string;
}

export interface Friend {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  uniqueCode: string;
  createdAt: string;
  mutualFriendsCount?: number;
  isOnline?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  encryptedContent: string;
  isEphemeral: boolean;
  deliveredAt: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export async function checkAuth(): Promise<User | null> {
  try {
    const response = await fetch("/api/user", {
      credentials: "include",
    });
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    return null;
  }
}

export async function signup(email: string, password: string, name: string): Promise<User> {
  const response = await fetch("/api/auth/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ email, password, name }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to sign up");
  }
  
  return await response.json();
}

export async function login(email: string, password: string): Promise<User> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to log in");
  }
  
  return await response.json();
}

export async function logout(): Promise<void> {
  await apiRequest("POST", "/api/logout");
}

export async function getFriends(): Promise<Friend[]> {
  const response = await fetch("/api/friends", {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch friends");
  }
  return await response.json();
}

export async function getFriendSuggestions(): Promise<Friend[]> {
  const response = await fetch("/api/friends/suggestions", {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch friend suggestions");
  }
  return await response.json();
}

export async function addFriend(uniqueCode: string): Promise<{ friend: Friend; mutualCount: number }> {
  const response = await fetch("/api/friends/add", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ uniqueCode }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to add friend");
  }
  return await response.json();
}

export async function removeFriend(friendId: string): Promise<void> {
  await apiRequest("DELETE", `/api/friends/${friendId}`);
}

export async function getMessages(friendId: string): Promise<Message[]> {
  const response = await fetch(`/api/messages/${friendId}`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Failed to fetch messages");
  }
  return await response.json();
}

export async function markMessageAsRead(friendId: string, messageId: string): Promise<void> {
  await apiRequest("POST", `/api/messages/${friendId}/read`, { messageId });
}
