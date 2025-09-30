import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Globe, Lock } from "lucide-react";
import { SiGoogle } from "react-icons/si";

export default function AuthCard({ onGoogleSignIn }: { onGoogleSignIn?: () => void }) {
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
