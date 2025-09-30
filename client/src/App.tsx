import { Switch, Route, Router } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import NotFound from "@/pages/not-found";
import TermsPage from "@/pages/TermsPage";
import PrivacyPage from "@/pages/PrivacyPage";
import HomePage from "@/components/HomePage";
import AuthCard from "@/components/AuthCard";
import MainLayout from "@/components/MainLayout";
import { checkAuth, type User } from "./lib/api";

function AppContent() {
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

  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
  };

  const handleGoogleSignIn = () => {
    window.location.href = "/auth/google";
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

  return (
    <Switch>
      <Route path="/terms">
        <TermsPage />
      </Route>
      <Route path="/privacy">
        <PrivacyPage />
      </Route>
      <Route path="/">
        {!user ? (
          showAuth ? (
            <AuthCard onGoogleSignIn={handleGoogleSignIn} onAuthSuccess={handleAuthSuccess} />
          ) : (
            <HomePage onGetStarted={() => setShowAuth(true)} />
          )
        ) : (
          <MainLayout user={user} onLogout={handleLogout} />
        )}
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router>
          <Toaster />
          <AppContent />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
