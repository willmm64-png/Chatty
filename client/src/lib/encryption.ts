export function encryptMessage(message: string, cipherKey: string): string {
  const keyBuffer = Uint8Array.from(atob(cipherKey), c => c.charCodeAt(0));
  const messageBuffer = new TextEncoder().encode(message);
  
  const encrypted = new Uint8Array(messageBuffer.length);
  for (let i = 0; i < messageBuffer.length; i++) {
    encrypted[i] = messageBuffer[i] ^ keyBuffer[i % keyBuffer.length];
  }
  
  return btoa(String.fromCharCode.apply(null, Array.from(encrypted)));
}

export function decryptMessage(encryptedMessage: string, cipherKey: string): string {
  const keyBuffer = Uint8Array.from(atob(cipherKey), c => c.charCodeAt(0));
  const encryptedBuffer = Uint8Array.from(atob(encryptedMessage), c => c.charCodeAt(0));
  
  const decrypted = new Uint8Array(encryptedBuffer.length);
  for (let i = 0; i < encryptedBuffer.length; i++) {
    decrypted[i] = encryptedBuffer[i] ^ keyBuffer[i % keyBuffer.length];
  }
  
  return new TextDecoder().decode(decrypted);
}
