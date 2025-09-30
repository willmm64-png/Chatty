import type { User } from "@shared/schema";

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
  uniqueCode: string;
  cipherKey: string;
  createdAt: Date;
}

export function sanitizeUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
    uniqueCode: user.uniqueCode,
    cipherKey: user.cipherKey,
    createdAt: user.createdAt,
  };
}
