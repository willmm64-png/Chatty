import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import NotFound from "@/pages/not-found";
import HomePage from "@/components/HomePage";
import AuthCard from "@/components/AuthCard";
import MainLayout from "@/components/MainLayout";
import { checkAuth, type User } from "./lib/api";

function Router() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function verifyAuth() {
      const authenticatedUser = await checkAuth();
      setUser(authenticatedUser);
      setIsLoading(false);
    }
    verifyAuth();
  }, []);

  const handleGoogleSignIn = () => {
    window.location.href = "/auth/google";
  };

  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    setShowAuth(false);
  };

  const handleLogout = () => {
    setUser(null);
    setShowAuth(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return showAuth ? (
      <AuthCard 
        onGoogleSignIn={handleGoogleSignIn}
        onAuthSuccess={handleAuthSuccess}
      />
    ) : (
      <HomePage onGetStarted={() => setShowAuth(true)} />
    );
  }

  return (
    <MainLayout
      user={user}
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
