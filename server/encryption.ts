import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96 bits for GCM
const AUTH_TAG_LENGTH = 16; // 128 bits

export function encryptMessage(message: string, cipherKey: string): string {
  const keyBuffer = Buffer.from(cipherKey, 'base64');
  const iv = randomBytes(IV_LENGTH);
  
  const cipher = createCipheriv(ALGORITHM, keyBuffer, iv);
  
  let encrypted = cipher.update(message, 'utf8');
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  
  const authTag = cipher.getAuthTag();
  
  const result = Buffer.concat([iv, authTag, encrypted]);
  return result.toString('base64');
}

export function decryptMessage(encryptedMessage: string, cipherKey: string): string {
  const keyBuffer = Buffer.from(cipherKey, 'base64');
  const buffer = Buffer.from(encryptedMessage, 'base64');
  
  const iv = buffer.subarray(0, IV_LENGTH);
  const authTag = buffer.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const encrypted = buffer.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
  
  const decipher = createDecipheriv(ALGORITHM, keyBuffer, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  
  return decrypted.toString('utf8');
}

export function generateEphemeralKey(): string {
  return randomBytes(32).toString('base64');
}

export function encryptWithEphemeralKey(
  message: string,
  receiverCipherKey: string
): { encryptedContent: string; encryptedKey: string } {
  const ephemeralKey = generateEphemeralKey();
  const encryptedContent = encryptMessage(message, ephemeralKey);
  const encryptedKey = encryptMessage(ephemeralKey, receiverCipherKey);
  
  return { encryptedContent, encryptedKey };
}

export function decryptWithEphemeralKey(
  encryptedContent: string,
  encryptedKey: string,
  receiverCipherKey: string
): string {
  const ephemeralKey = decryptMessage(encryptedKey, receiverCipherKey);
  const decryptedMessage = decryptMessage(encryptedContent, ephemeralKey);
  
  return decryptedMessage;
}
