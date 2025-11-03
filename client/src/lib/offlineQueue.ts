interface QueuedMessage {
  id: string;
  receiverId: string;
  content: string;
  timestamp: number;
}

const QUEUE_KEY = "chatty_offline_queue";

export function addToQueue(receiverId: string, content: string): string {
  const queue = getQueue();
  const messageId = `offline_${Date.now()}_${Math.random()}`;
  
  queue.push({
    id: messageId,
    receiverId,
    content,
    timestamp: Date.now(),
  });
  
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  return messageId;
}

export function getQueue(): QueuedMessage[] {
  const stored = localStorage.getItem(QUEUE_KEY);
  if (!stored) return [];
  
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function clearQueue(): void {
  localStorage.removeItem(QUEUE_KEY);
}

export function removeFromQueue(messageId: string): void {
  const queue = getQueue();
  const filtered = queue.filter(msg => msg.id !== messageId);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
}
