import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, QrCode } from "lucide-react";
import { useState } from "react";

interface UniqueCodeDisplayProps {
  code: string;
  onAddFriend?: (code: string) => void;
}

export default function UniqueCodeDisplay({ code, onAddFriend }: UniqueCodeDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [friendCode, setFriendCode] = useState("");

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddFriend = () => {
    if (friendCode.trim()) {
      onAddFriend?.(friendCode);
      setFriendCode("");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Your Unique Code</CardTitle>
          <CardDescription>
            Share this code with friends to connect
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="flex-1 font-mono text-2xl font-bold text-center bg-muted px-6 py-4 rounded-md border">
              {code}
            </div>
            <Button
              size="icon"
              variant="outline"
              onClick={handleCopy}
              data-testid="button-copy-code"
            >
              {copied ? <Check className="w-5 h-5 text-chart-3" /> : <Copy className="w-5 h-5" />}
            </Button>
            <Button
              size="icon"
              variant="outline"
              data-testid="button-show-qr"
            >
              <QrCode className="w-5 h-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add a Friend</CardTitle>
          <CardDescription>
            Enter a friend's unique code to connect
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              value={friendCode}
              onChange={(e) => setFriendCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddFriend()}
              placeholder="Enter friend code..."
              className="flex-1 font-mono"
              data-testid="input-friend-code"
            />
            <Button
              onClick={handleAddFriend}
              disabled={!friendCode.trim()}
              data-testid="button-add-friend"
            >
              Add Friend
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
