import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, Users, User, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import ChatLayout from "./ChatLayout";
import FriendsPage from "./FriendsPage";
import AccountPage from "./AccountPage";

interface MainLayoutProps {
  user: {
    name: string;
    email: string;
    avatar?: string;
    uniqueCode: string;
  };
  stats: {
    friendsCount: number;
    messagesSent: number;
    daysActive: number;
  };
  conversations: any[];
  friends: any[];
  suggestions: any[];
  onLogout?: () => void;
}

export default function MainLayout({
  user,
  stats,
  conversations,
  friends,
  suggestions,
  onLogout
}: MainLayoutProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'friends' | 'account'>('chat');

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Mobile Navigation */}
      <div className="md:hidden border-t bg-card sticky bottom-0 z-50">
        <div className="flex items-center justify-around p-2">
          <Button
            variant="ghost"
            className={cn(
              "flex-1 flex-col gap-1 h-auto py-2",
              activeTab === 'chat' && "text-primary"
            )}
            onClick={() => setActiveTab('chat')}
            data-testid="nav-chat"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-xs">Chats</span>
          </Button>
          <Button
            variant="ghost"
            className={cn(
              "flex-1 flex-col gap-1 h-auto py-2",
              activeTab === 'friends' && "text-primary"
            )}
            onClick={() => setActiveTab('friends')}
            data-testid="nav-friends"
          >
            <Users className="w-5 h-5" />
            <span className="text-xs">Friends</span>
          </Button>
          <Button
            variant="ghost"
            className={cn(
              "flex-1 flex-col gap-1 h-auto py-2",
              activeTab === 'account' && "text-primary"
            )}
            onClick={() => setActiveTab('account')}
            data-testid="nav-account"
          >
            <User className="w-5 h-5" />
            <span className="text-xs">Account</span>
          </Button>
        </div>
      </div>

      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center justify-between px-6 py-4 border-b bg-card">
        <div className="flex items-center gap-2">
          <Globe className="w-8 h-8 text-primary" />
          <h1 className="font-accent font-bold text-2xl">Chatty</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={activeTab === 'chat' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('chat')}
            data-testid="nav-chat"
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Chats
          </Button>
          <Button
            variant={activeTab === 'friends' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('friends')}
            data-testid="nav-friends"
          >
            <Users className="w-4 h-4 mr-2" />
            Friends
          </Button>
          <Button
            variant={activeTab === 'account' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('account')}
            data-testid="nav-account"
          >
            <User className="w-4 h-4 mr-2" />
            Account
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'chat' && (
          <ChatLayout
            conversations={conversations}
            currentUser={user}
            onNavigateToAccount={() => setActiveTab('account')}
          />
        )}
        {activeTab === 'friends' && (
          <FriendsPage
            friends={friends}
            suggestions={suggestions}
            onMessageFriend={(id) => {
              console.log('Message friend:', id);
              setActiveTab('chat');
            }}
            onRemoveFriend={(id) => console.log('Remove friend:', id)}
            onAddFriend={(id) => console.log('Add friend:', id)}
            onDismissSuggestion={(id) => console.log('Dismiss suggestion:', id)}
          />
        )}
        {activeTab === 'account' && (
          <AccountPage
            user={user}
            stats={stats}
            onAddFriend={(code) => console.log('Add friend with code:', code)}
            onLogout={onLogout}
          />
        )}
      </div>
    </div>
  );
}
