import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Paperclip, MoreVertical, Phone, Video } from "lucide-react";
import MessageBubble from "./MessageBubble";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  id: string;
  content: string;
  isSent: boolean;
  isEphemeral: boolean;
  isRead: boolean;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface ChatInterfaceProps {
  contactName: string;
  contactAvatar?: string;
  isOnline: boolean;
  messages: Message[];
  onSendMessage?: (message: string) => void;
}

export default function ChatInterface({
  contactName,
  contactAvatar,
  isOnline,
  messages,
  onSendMessage
}: ChatInterfaceProps) {
  const [newMessage, setNewMessage] = useState("");

  const handleSend = () => {
    if (newMessage.trim()) {
      onSendMessage?.(newMessage);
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
          <Button size="icon" variant="ghost" data-testid="button-more-options">
            <MoreVertical className="w-5 h-5" />
          </Button>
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
