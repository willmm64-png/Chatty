import { randomBytes } from 'crypto';

export function encryptMessage(message: string, cipherKey: string): string {
  const keyBuffer = Buffer.from(cipherKey, 'base64');
  const messageBuffer = Buffer.from(message, 'utf8');
  
  const encrypted = Buffer.alloc(messageBuffer.length);
  for (let i = 0; i < messageBuffer.length; i++) {
    encrypted[i] = messageBuffer[i] ^ keyBuffer[i % keyBuffer.length];
  }
  
  return encrypted.toString('base64');
}

export function decryptMessage(encryptedMessage: string, cipherKey: string): string {
  const keyBuffer = Buffer.from(cipherKey, 'base64');
  const encryptedBuffer = Buffer.from(encryptedMessage, 'base64');
  
  const decrypted = Buffer.alloc(encryptedBuffer.length);
  for (let i = 0; i < encryptedBuffer.length; i++) {
    decrypted[i] = encryptedBuffer[i] ^ keyBuffer[i % keyBuffer.length];
  }
  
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
