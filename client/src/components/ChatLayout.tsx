import { useState } from "react";
import ConversationList from "./ConversationList";
import ChatInterface from "./ChatInterface";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Globe, Search, Plus, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
}

interface Message {
  id: string;
  content: string;
  isSent: boolean;
  isEphemeral: boolean;
  isRead: boolean;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface ChatLayoutProps {
  conversations: Conversation[];
  currentUser: {
    name: string;
    avatar?: string;
  };
  onNavigateToAccount?: () => void;
}

export default function ChatLayout({ 
  conversations, 
  currentUser,
  onNavigateToAccount 
}: ChatLayoutProps) {
  const [activeConvId, setActiveConvId] = useState(conversations[0]?.id);
  const [searchQuery, setSearchQuery] = useState("");

  // Mock messages for demo
  const messages: Message[] = [
    {
      id: '1',
      content: 'Hey! How are you doing today?',
      isSent: false,
      isEphemeral: true,
      isRead: false,
      timestamp: '2:30 PM',
      status: 'delivered'
    },
    {
      id: '2',
      content: 'I\'m doing great! Just finished working on an exciting project.',
      isSent: true,
      isEphemeral: true,
      isRead: false,
      timestamp: '2:31 PM',
      status: 'read'
    }
  ];

  const activeConv = conversations.find(c => c.id === activeConvId);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-80 border-r flex flex-col bg-card">
        {/* Sidebar Header */}
        <div className="p-4 border-b space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-8 h-8 text-primary" />
              <h1 className="font-accent font-bold text-2xl">Chatty</h1>
            </div>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="ghost" data-testid="button-new-chat">
                <Plus className="w-5 h-5" />
              </Button>
              <Button 
                size="icon" 
                variant="ghost"
                onClick={onNavigateToAccount}
                data-testid="button-account"
              >
                <Avatar className="w-8 h-8">
                  <AvatarImage src={currentUser.avatar} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-chart-2 text-white text-xs">
                    {currentUser.name.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="pl-9"
              data-testid="input-search"
            />
          </div>
        </div>

        {/* Conversations */}
        <ConversationList
          conversations={conversations.filter(c => 
            c.name.toLowerCase().includes(searchQuery.toLowerCase())
          )}
          activeId={activeConvId}
          onSelect={setActiveConvId}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1">
        {activeConv ? (
          <ChatInterface
            contactName={activeConv.name}
            contactAvatar={activeConv.avatar}
            isOnline={activeConv.isOnline}
            messages={messages}
            onSendMessage={(msg) => console.log('Send message:', msg)}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            <div className="text-center space-y-2">
              <Globe className="w-16 h-16 mx-auto opacity-50" />
              <p>Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
