import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, Users, User, Globe, Settings, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import ChatLayout from "./ChatLayout";
import FriendsPage from "./FriendsPage";
import EmailPage from "./EmailPage";
import AccountPage from "./AccountPage";
import SettingsPage from "./SettingsPage";
import OnboardingTutorial from "./OnboardingTutorial";
import { getFriends, getFriendSuggestions, addFriend, removeFriend, type User as UserType } from "@/lib/api";
import { connectSocket, disconnectSocket, getSocket } from "@/lib/socket";
import { captureAndSendLocation } from "@/lib/geolocation";
import { useToast } from "@/hooks/use-toast";

interface MainLayoutProps {
  user: UserType;
  onLogout?: () => void;
}

export default function MainLayout({ user, onLogout }: MainLayoutProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'friends' | 'email' | 'account' | 'settings'>('chat');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const { toast } = useToast();

  // Check if user needs onboarding
  useEffect(() => {
    const hasCompletedOnboarding = localStorage.getItem("chatty_onboarding_completed");
    if (!hasCompletedOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  // Capture geolocation on mount
  useEffect(() => {
    captureAndSendLocation();
  }, []);

  // Connect to WebSocket on mount
  useEffect(() => {
    connectSocket();
    
    const socket = getSocket();
    
    socket.on("new_message", (message: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", message.senderId] });
      
      toast({
        title: "New message",
        description: "You have a new message",
      });
    });

    socket.on("message_sent", () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    });

    return () => {
      disconnectSocket();
    };
  }, [user.id, toast]);

  // Fetch friends list
  const { data: friends = [], isLoading: friendsLoading } = useQuery({
    queryKey: ["/api/friends"],
    queryFn: getFriends,
  });

  // Fetch friend suggestions
  const { data: suggestions = [], isLoading: suggestionsLoading } = useQuery({
    queryKey: ["/api/friends/suggestions"],
    queryFn: getFriendSuggestions,
  });

  // Add friend mutation
  const addFriendMutation = useMutation({
    mutationFn: (uniqueCode: string) => addFriend(uniqueCode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      queryClient.invalidateQueries({ queryKey: ["/api/friends/suggestions"] });
      toast({
        title: "Friend added!",
        description: "You are now connected with your friend.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add friend",
        variant: "destructive",
      });
    },
  });

  // Remove friend mutation
  const removeFriendMutation = useMutation({
    mutationFn: (friendId: string) => removeFriend(friendId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      toast({
        title: "Friend removed",
        description: "You have removed this friend.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove friend",
        variant: "destructive",
      });
    },
  });

  // Block user mutation
  const blockUserMutation = useMutation({
    mutationFn: (userId: string) => 
      fetch(`/api/block/${userId}`, { method: 'POST', credentials: 'include' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      setActiveTab('friends');
      toast({
        title: "User blocked",
        description: "This user has been blocked.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to block user",
        variant: "destructive",
      });
    },
  });

  // Calculate stats from friends data
  const stats = {
    friendsCount: friends.length,
    messagesSent: 0,
    daysActive: 0,
  };

  // Convert friends to conversations format for ChatLayout
  const conversations = friends.map(friend => ({
    id: friend.id,
    name: friend.name,
    avatar: friend.avatar || undefined,
    lastMessage: '',
    timestamp: '',
    unreadCount: 0,
    isOnline: friend.isOnline || false,
  }));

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
              activeTab === 'email' && "text-primary"
            )}
            onClick={() => setActiveTab('email')}
            data-testid="nav-email"
          >
            <Mail className="w-5 h-5" />
            <span className="text-xs">Email</span>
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
          <Button
            variant="ghost"
            className={cn(
              "flex-1 flex-col gap-1 h-auto py-2",
              activeTab === 'settings' && "text-primary"
            )}
            onClick={() => setActiveTab('settings')}
            data-testid="nav-settings"
          >
            <Settings className="w-5 h-5" />
            <span className="text-xs">Settings</span>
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
            variant={activeTab === 'email' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('email')}
            data-testid="nav-email"
          >
            <Mail className="w-4 h-4 mr-2" />
            Email
          </Button>
          <Button
            variant={activeTab === 'account' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('account')}
            data-testid="nav-account"
          >
            <User className="w-4 h-4 mr-2" />
            Account
          </Button>
          <Button
            variant={activeTab === 'settings' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('settings')}
            data-testid="nav-settings"
          >
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'chat' && (
          <ChatLayout
            conversations={conversations}
            currentUser={{
              id: user.id,
              name: user.name,
              avatar: user.avatar || undefined,
              cipherKey: user.cipherKey,
            }}
            onNavigateToAccount={() => setActiveTab('account')}
            onBlock={(userId) => blockUserMutation.mutate(userId)}
          />
        )}
        {activeTab === 'friends' && (
          <FriendsPage
            friends={friends.map(f => ({ 
              ...f, 
              avatar: f.avatar || undefined,
              mutualFriendsCount: f.mutualFriendsCount || 0, 
              isOnline: f.isOnline || false 
            }))}
            suggestions={suggestions.map(s => ({ 
              ...s, 
              avatar: s.avatar || undefined,
              mutualFriendsCount: s.mutualFriendsCount || 0 
            }))}
            onMessageFriend={(id) => {
              setActiveTab('chat');
            }}
            onRemoveFriend={(id) => removeFriendMutation.mutate(id)}
            onAddFriend={(id) => {}}
            onDismissSuggestion={(id) => {}}
          />
        )}
        {activeTab === 'email' && (
          <EmailPage />
        )}
        {activeTab === 'account' && (
          <AccountPage
            user={{
              name: user.name,
              email: user.email,
              avatar: user.avatar || undefined,
              uniqueCode: user.uniqueCode,
            }}
            stats={stats}
            onAddFriend={(code) => addFriendMutation.mutate(code)}
            onLogout={onLogout}
            onNavigateToSettings={() => setActiveTab('settings')}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsPage onLogout={onLogout} />
        )}
      </div>

      <OnboardingTutorial 
        open={showOnboarding} 
        onClose={() => setShowOnboarding(false)} 
      />
    </div>
  );
}
