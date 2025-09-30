import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Users, X } from "lucide-react";

interface Suggestion {
  id: string;
  name: string;
  avatar?: string;
  mutualFriendsCount: number;
}

interface FriendSuggestionsProps {
  suggestions: Suggestion[];
  onAdd?: (id: string) => void;
  onDismiss?: (id: string) => void;
}

export default function FriendSuggestions({
  suggestions,
  onAdd,
  onDismiss
}: FriendSuggestionsProps) {
  const highlightedSuggestions = suggestions.filter(s => s.mutualFriendsCount >= 5);
  const regularSuggestions = suggestions.filter(s => s.mutualFriendsCount < 5);

  return (
    <div className="space-y-6">
      {highlightedSuggestions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-lg">Suggested Friends</h3>
            <Badge variant="secondary" className="bg-chart-2/20 text-chart-2">
              High Match
            </Badge>
          </div>
          <div className="space-y-2">
            {highlightedSuggestions.map((suggestion) => (
              <Card key={suggestion.id} className="p-4" data-testid={`suggestion-${suggestion.id}`}>
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={suggestion.avatar} />
                    <AvatarFallback className="bg-gradient-to-br from-chart-2 to-primary text-white">
                      {suggestion.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{suggestion.name}</h4>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="w-3 h-3" />
                      <span data-testid={`mutual-friends-${suggestion.id}`}>
                        {suggestion.mutualFriendsCount} mutual friends
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => onAdd?.(suggestion.id)}
                      data-testid={`button-add-${suggestion.id}`}
                    >
                      <UserPlus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDismiss?.(suggestion.id)}
                      data-testid={`button-dismiss-${suggestion.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {regularSuggestions.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-lg">People You May Know</h3>
          <div className="space-y-2">
            {regularSuggestions.map((suggestion) => (
              <Card key={suggestion.id} className="p-4" data-testid={`suggestion-${suggestion.id}`}>
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={suggestion.avatar} />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-chart-2 text-white">
                      {suggestion.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{suggestion.name}</h4>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="w-3 h-3" />
                      <span>{suggestion.mutualFriendsCount} mutual friends</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => onAdd?.(suggestion.id)}
                      data-testid={`button-add-${suggestion.id}`}
                    >
                      <UserPlus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDismiss?.(suggestion.id)}
                      data-testid={`button-dismiss-${suggestion.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
