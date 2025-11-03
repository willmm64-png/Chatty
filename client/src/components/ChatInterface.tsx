import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Paperclip, MoreVertical, Phone, Video, Ban } from "lucide-react";
import MessageBubble from "./MessageBubble";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import { getMessages, type Message as ApiMessage } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import { encryptMessage } from "@/lib/encryption";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { addToQueue, getQueue, removeFromQueue } from "@/lib/offlineQueue";

interface Message {
  id: string;
  content: string;
  isSent: boolean;
  senderId: string;
  isEphemeral: boolean;
  isRead: boolean;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface ChatInterfaceProps {
  friendId: string;
  contactName: string;
  contactAvatar?: string;
  isOnline: boolean;
  currentUser: {
    id: string;
    name: string;
    cipherKey: string;
  };
  onBlock?: (userId: string) => void;
}

export default function ChatInterface({
  friendId,
  contactName,
  contactAvatar,
  isOnline,
  currentUser,
  onBlock
}: ChatInterfaceProps) {
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSocketConnected, setIsSocketConnected] = useState(true);

  const { data: apiMessages = [], refetch } = useQuery({
    queryKey: ["/api/messages", friendId],
    queryFn: () => getMessages(friendId),
    enabled: !!friendId,
    refetchInterval: 20000,
  });

  useEffect(() => {
    const transformedMessages = apiMessages.map((msg: ApiMessage) => ({
      id: msg.id,
      content: msg.content,
      isSent: msg.senderId === currentUser.id,
      senderId: msg.senderId,
      isEphemeral: false,
      isRead: msg.isRead,
      timestamp: new Date(msg.createdAt).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      }),
      status: msg.readAt ? 'read' as const : msg.deliveredAt ? 'delivered' as const : 'sent' as const,
    }));
    setMessages(transformedMessages);
  }, [apiMessages, currentUser.id]);

  useEffect(() => {
    const socket = getSocket();
    
    const handleConnect = () => {
      setIsSocketConnected(true);
      
      const queue = getQueue();
      queue.forEach(queuedMsg => {
        if (queuedMsg.receiverId === friendId) {
          socket.emit("send_message", {
            receiverId: queuedMsg.receiverId,
            content: queuedMsg.content,
          });
          removeFromQueue(queuedMsg.id);
        }
      });
    };

    const handleDisconnect = () => {
      setIsSocketConnected(false);
    };

    const handleNewMessage = (message: any) => {
      if (message.senderId === friendId) {
        socket.emit("message_delivered", { messageId: message.id });
        refetch();
      }
    };

    const handleMessageSent = (message: any) => {
      if (message.receiverId === friendId) {
        refetch();
      }
    };

    const handleStatusUpdate = (data: { messageId: string; status: string }) => {
      setMessages(prev => prev.map(msg => 
        msg.id === data.messageId 
          ? { ...msg, status: data.status as 'sent' | 'delivered' | 'read' }
          : msg
      ));
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("new_message", handleNewMessage);
    socket.on("message_sent", handleMessageSent);
    socket.on("message_status_update", handleStatusUpdate);

    setIsSocketConnected(socket.connected);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("new_message", handleNewMessage);
      socket.off("message_sent", handleMessageSent);
      socket.off("message_status_update", handleStatusUpdate);
    };
  }, [friendId, refetch]);

  const handleSend = () => {
    if (newMessage.trim()) {
      const socket = getSocket();
      
      if (isSocketConnected) {
        socket.emit("send_message", {
          receiverId: friendId,
          content: newMessage,
        });
      } else {
        addToQueue(friendId, newMessage);
        
        const tempMessage: Message = {
          id: `temp_${Date.now()}`,
          content: newMessage,
          isSent: true,
          isEphemeral: false,
          isRead: false,
          timestamp: new Date().toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit' 
          }),
          status: 'sent',
          senderId: currentUser.id,
        };
        setMessages(prev => [tempMessage, ...prev]);
      }
      
      setNewMessage("");
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b bg-card">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar>
              <AvatarImage src={contactAvatar} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-chart-2 text-white">
                {contactName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {isOnline && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-chart-3 border-2 border-card rounded-full" />
            )}
          </div>
          <div>
            <h3 className="font-semibold" data-testid="contact-name">{contactName}</h3>
            <p className="text-xs text-muted-foreground">
              {isOnline ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" data-testid="button-voice-call">
            <Phone className="w-5 h-5" />
          </Button>
          <Button size="icon" variant="ghost" data-testid="button-video-call">
            <Video className="w-5 h-5" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost" data-testid="button-more-options">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={() => onBlock?.(friendId)}
                className="text-destructive"
                data-testid="button-block-user"
              >
                <Ban className="w-4 h-4 mr-2" />
                Block User
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-6 py-4">
        <div className="space-y-1">
          {messages.map((message) => (
            <MessageBubble key={message.id} {...message} />
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="flex items-center gap-2 px-6 py-4 border-t bg-card">
        <Button size="icon" variant="ghost" data-testid="button-attach">
          <Paperclip className="w-5 h-5" />
        </Button>
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className="flex-1"
          data-testid="input-message"
        />
        <Button 
          size="icon" 
          onClick={handleSend}
          disabled={!newMessage.trim()}
          data-testid="button-send"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
