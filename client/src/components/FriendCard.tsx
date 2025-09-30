import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, MessageCircle, UserMinus } from "lucide-react";

interface FriendCardProps {
  id: string;
  name: string;
  avatar?: string;
  mutualFriendsCount: number;
  isOnline: boolean;
  onMessage?: (id: string) => void;
  onRemove?: (id: string) => void;
}

export default function FriendCard({
  id,
  name,
  avatar,
  mutualFriendsCount,
  isOnline,
  onMessage,
  onRemove
}: FriendCardProps) {
  return (
    <Card className="p-4 hover-elevate" data-testid={`friend-card-${id}`}>
      <div className="flex flex-col items-center text-center space-y-3">
        <div className="relative">
          <Avatar className="w-20 h-20">
            <AvatarImage src={avatar} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-chart-2 text-white text-xl">
              {name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {isOnline && (
            <div className="absolute bottom-1 right-1 w-4 h-4 bg-chart-3 border-2 border-card rounded-full" />
          )}
        </div>

        <div className="space-y-1 w-full">
          <h3 className="font-semibold truncate" data-testid={`friend-name-${id}`}>
            {name}
          </h3>
          <div className="flex items-center justify-center gap-1 text-muted-foreground">
            <Users className="w-3 h-3" />
            <span className="text-xs" data-testid={`mutual-count-${id}`}>
              {mutualFriendsCount} mutual friends
            </span>
          </div>
        </div>

        <div className="flex gap-2 w-full">
          <Button 
            className="flex-1" 
            size="sm"
            onClick={() => onMessage?.(id)}
            data-testid={`button-message-${id}`}
          >
            <MessageCircle className="w-4 h-4 mr-1" />
            Message
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onRemove?.(id)}
            data-testid={`button-remove-${id}`}
          >
            <UserMinus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
