import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
}

interface ConversationListProps {
  conversations: Conversation[];
  activeId?: string;
  onSelect?: (id: string) => void;
}

export default function ConversationList({ 
  conversations, 
  activeId,
  onSelect 
}: ConversationListProps) {
  return (
    <ScrollArea className="h-full">
      <div className="space-y-1 p-2">
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={cn(
              "flex items-center gap-3 p-3 rounded-md cursor-pointer transition-colors hover-elevate active-elevate-2",
              activeId === conv.id && "bg-accent"
            )}
            onClick={() => onSelect?.(conv.id)}
            data-testid={`conversation-${conv.id}`}
          >
            <div className="relative">
              <Avatar>
                <AvatarImage src={conv.avatar} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-chart-2 text-white">
                  {conv.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {conv.isOnline && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-chart-3 border-2 border-background rounded-full" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-medium text-sm truncate">{conv.name}</h4>
                <span className="text-xs text-muted-foreground">{conv.timestamp}</span>
              </div>
              <p className="text-sm text-muted-foreground truncate">{conv.lastMessage}</p>
            </div>
            
            {conv.unreadCount > 0 && (
              <Badge 
                className="bg-destructive text-destructive-foreground h-5 min-w-5 px-1.5"
                data-testid={`unread-count-${conv.id}`}
              >
                {conv.unreadCount}
              </Badge>
            )}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
