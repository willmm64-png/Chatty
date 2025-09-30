import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search } from "lucide-react";
import FriendCard from "./FriendCard";
import FriendSuggestions from "./FriendSuggestions";

interface Friend {
  id: string;
  name: string;
  avatar?: string;
  mutualFriendsCount: number;
  isOnline: boolean;
}

interface Suggestion {
  id: string;
  name: string;
  avatar?: string;
  mutualFriendsCount: number;
}

interface FriendsPageProps {
  friends: Friend[];
  suggestions: Suggestion[];
  onMessageFriend?: (id: string) => void;
  onRemoveFriend?: (id: string) => void;
  onAddFriend?: (id: string) => void;
  onDismissSuggestion?: (id: string) => void;
}

export default function FriendsPage({
  friends,
  suggestions,
  onMessageFriend,
  onRemoveFriend,
  onAddFriend,
  onDismissSuggestion
}: FriendsPageProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFriends = friends.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-6 border-b">
        <h1 className="text-2xl font-accent font-bold mb-4">Friends</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search friends..."
            className="pl-9"
            data-testid="input-search-friends"
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="flex-1 flex flex-col">
        <div className="px-6 pt-4">
          <TabsList className="w-full">
            <TabsTrigger value="all" className="flex-1" data-testid="tab-all-friends">
              All Friends ({friends.length})
            </TabsTrigger>
            <TabsTrigger value="suggestions" className="flex-1" data-testid="tab-suggestions">
              Suggestions ({suggestions.length})
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto">
          <TabsContent value="all" className="p-6 mt-0">
            {filteredFriends.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFriends.map((friend) => (
                  <FriendCard
                    key={friend.id}
                    {...friend}
                    onMessage={onMessageFriend}
                    onRemove={onRemoveFriend}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No friends found
              </div>
            )}
          </TabsContent>

          <TabsContent value="suggestions" className="p-6 mt-0">
            <FriendSuggestions
              suggestions={suggestions}
              onAdd={onAddFriend}
              onDismiss={onDismissSuggestion}
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
