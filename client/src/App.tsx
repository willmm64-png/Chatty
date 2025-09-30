import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import NotFound from "@/pages/not-found";
import HomePage from "@/components/HomePage";
import AuthCard from "@/components/AuthCard";
import MainLayout from "@/components/MainLayout";

function Router() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  // Mock data for demo
  const mockUser = {
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    uniqueCode: 'CHAT-7X9K-2M4P'
  };

  const mockStats = {
    friendsCount: 24,
    messagesSent: 1547,
    daysActive: 89
  };

  const mockConversations = [
    {
      id: '1',
      name: 'Sarah Chen',
      lastMessage: 'See you tomorrow!',
      timestamp: '2m ago',
      unreadCount: 2,
      isOnline: true
    },
    {
      id: '2',
      name: 'Alex Rivera',
      lastMessage: 'Thanks for the help!',
      timestamp: '1h ago',
      unreadCount: 0,
      isOnline: true
    },
    {
      id: '3',
      name: 'Jamie Park',
      lastMessage: 'Did you see the game last night?',
      timestamp: '3h ago',
      unreadCount: 5,
      isOnline: false
    },
    {
      id: '4',
      name: 'Morgan Lee',
      lastMessage: 'Let me know when you\'re free',
      timestamp: 'Yesterday',
      unreadCount: 0,
      isOnline: false
    }
  ];

  const mockFriends = [
    { id: '1', name: 'Sarah Chen', mutualFriendsCount: 12, isOnline: true },
    { id: '2', name: 'Alex Rivera', mutualFriendsCount: 8, isOnline: false },
    { id: '3', name: 'Jamie Park', mutualFriendsCount: 15, isOnline: true },
    { id: '4', name: 'Morgan Lee', mutualFriendsCount: 6, isOnline: false },
    { id: '5', name: 'Taylor Swift', mutualFriendsCount: 20, isOnline: true },
    { id: '6', name: 'Jordan Kim', mutualFriendsCount: 9, isOnline: false }
  ];

  const mockSuggestions = [
    { id: '7', name: 'Casey Morgan', mutualFriendsCount: 12 },
    { id: '8', name: 'Riley Chen', mutualFriendsCount: 8 },
    { id: '9', name: 'Quinn Davis', mutualFriendsCount: 5 },
    { id: '10', name: 'Avery Brown', mutualFriendsCount: 3 }
  ];

  const handleGoogleSignIn = () => {
    console.log('Google sign in clicked');
    setIsAuthenticated(true);
    setShowAuth(false);
  };

  const handleLogout = () => {
    console.log('Logout clicked');
    setIsAuthenticated(false);
    setShowAuth(false);
  };

  if (!isAuthenticated) {
    return showAuth ? (
      <AuthCard onGoogleSignIn={handleGoogleSignIn} />
    ) : (
      <HomePage onGetStarted={() => setShowAuth(true)} />
    );
  }

  return (
    <MainLayout
      user={mockUser}
      stats={mockStats}
      conversations={mockConversations}
      friends={mockFriends}
      suggestions={mockSuggestions}
      onLogout={handleLogout}
    />
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
