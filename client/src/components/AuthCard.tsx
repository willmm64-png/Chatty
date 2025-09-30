import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Globe, Lock, Mail } from "lucide-react";
import { SiGoogle } from "react-icons/si";
import { signup, login, setAuthSession } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function AuthCard({ onGoogleSignIn, onAuthSuccess }: { 
  onGoogleSignIn?: () => void;
  onAuthSuccess?: (user: any) => void;
}) {
  const [isSignup, setIsSignup] = useState(false);
  const [showEmailAuth, setShowEmailAuth] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = isSignup 
        ? await signup(email, password, name)
        : await login(email, password);

      setAuthSession(result.session);
      onAuthSuccess?.(result.user);

      toast({
        title: isSignup ? "Account created!" : "Welcome back!",
        description: isSignup 
          ? "Your account has been created successfully."
          : "You've successfully signed in.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Authentication failed",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (showEmailAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md backdrop-blur-md">
          <CardHeader className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <Globe className="w-10 h-10 text-primary" />
              <CardTitle className="font-accent text-3xl">Chatty</CardTitle>
            </div>
            <CardDescription className="text-base">
              {isSignup ? "Create your account" : "Welcome back"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isSignup && (
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={isSignup}
                    data-testid="input-name"
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  data-testid="input-password"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full"
                disabled={loading}
                data-testid="button-email-submit"
              >
                {loading ? "Loading..." : (isSignup ? "Sign Up" : "Sign In")}
              </Button>
            </form>

            <div className="space-y-3">
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setIsSignup(!isSignup)}
                data-testid="button-toggle-auth-mode"
              >
                {isSignup ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowEmailAuth(false)}
                data-testid="button-back-to-options"
              >
                Back to sign in options
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md backdrop-blur-md">
        <CardHeader className="space-y-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Globe className="w-10 h-10 text-primary" />
            <CardTitle className="font-accent text-3xl">Chatty</CardTitle>
          </div>
          <CardDescription className="text-base">
            Connect with friends around the world
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Button 
              className="w-full h-12 text-base gap-3"
              onClick={() => onGoogleSignIn?.()}
              data-testid="button-google-signin"
            >
              <SiGoogle className="w-5 h-5" />
              Sign in with Google
            </Button>

            <Button 
              variant="outline"
              className="w-full h-12 text-base gap-3"
              onClick={() => setShowEmailAuth(true)}
              data-testid="button-email-signin"
            >
              <Mail className="w-5 h-5" />
              Sign in with Email
            </Button>
            
            <p className="text-xs text-center text-muted-foreground">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t">
            <div className="flex items-center gap-3 text-sm">
              <Lock className="w-5 h-5 text-primary flex-shrink-0" />
              <p className="text-muted-foreground">
                <span className="text-foreground font-medium">End-to-end encrypted</span> - 
                Your conversations are completely private
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
