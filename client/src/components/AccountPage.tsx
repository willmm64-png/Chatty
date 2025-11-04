import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Users, TrendingUp, LogOut, Settings } from "lucide-react";
import UniqueCodeDisplay from "./UniqueCodeDisplay";
import { useMutation } from "@tanstack/react-query";
import { logout } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface AccountPageProps {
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
  onAddFriend?: (code: string) => void;
  onLogout?: () => void;
  onNavigateToSettings?: () => void;
}

export default function AccountPage({ user, stats, onAddFriend, onLogout, onNavigateToSettings }: AccountPageProps) {
  const { toast } = useToast();

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
      onLogout?.();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="h-full overflow-auto bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-accent font-bold">My Account</h1>
          <Button 
            variant="outline" 
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            {logoutMutation.isPending ? "Logging out..." : "Logout"}
          </Button>
        </div>

        {/* Profile Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-chart-2 text-white text-3xl">
                  {user.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 text-center md:text-left space-y-2">
                <h2 className="text-2xl font-bold" data-testid="user-name">{user.name}</h2>
                <p className="text-muted-foreground" data-testid="user-email">{user.email}</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-2">
                  <Badge variant="secondary">
                    <Users className="w-3 h-3 mr-1" />
                    {stats.friendsCount} Friends
                  </Badge>
                  <Badge variant="secondary">
                    <MessageCircle className="w-3 h-3 mr-1" />
                    {stats.messagesSent} Messages
                  </Badge>
                  <Badge variant="secondary">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {stats.daysActive} Days Active
                  </Badge>
                </div>
              </div>

              <Button 
                variant="outline" 
                onClick={() => onNavigateToSettings?.()}
                data-testid="button-settings"
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Unique Code Section */}
        <UniqueCodeDisplay code={user.uniqueCode} onAddFriend={onAddFriend} />

        {/* Privacy Notice */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Privacy & Security</CardTitle>
            <CardDescription>
              Your conversations on Chatty are protected
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-chart-3 rounded-full mt-2" />
              <div>
                <p className="font-medium">End-to-End Encryption</p>
                <p className="text-sm text-muted-foreground">
                  All messages are encrypted with custom cipher keys
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-chart-3 rounded-full mt-2" />
              <div>
                <p className="font-medium">Ephemeral Messages</p>
                <p className="text-sm text-muted-foreground">
                  Messages disappear after being read for maximum privacy
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-chart-3 rounded-full mt-2" />
              <div>
                <p className="font-medium">No Message History</p>
                <p className="text-sm text-muted-foreground">
                  Read messages are permanently deleted from our servers
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
