import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Send } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function EmailPage() {
  const { toast } = useToast();
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [composing, setComposing] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const { data: consentData } = useQuery({
    queryKey: ["/api/email/consent"],
  });

  const { data: threadsData } = useQuery({
    queryKey: ["/api/email/threads"],
    enabled: consentData?.hasConsent === true,
  });

  const { data: threadDetailData } = useQuery({
    queryKey: ["/api/email/threads", selectedThreadId],
    enabled: !!selectedThreadId,
  });

  const giveConsentMutation = useMutation({
    mutationFn: () => apiRequest("/api/email/consent", { method: "POST", body: {} }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/email/consent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/email/threads"] });
      setShowConsentModal(false);
      toast({
        title: "Email enabled!",
        description: "Your @chatty.app email address is ready to use.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to enable email feature",
        variant: "destructive",
      });
    },
  });

  const sendEmailMutation = useMutation({
    mutationFn: (data: { to: string; subject: string; body: string }) =>
      apiRequest("/api/email/send", { method: "POST", body: data }),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/email/threads"] });
      if (data.threadId) {
        queryClient.invalidateQueries({ queryKey: ["/api/email/threads", data.threadId] });
        setSelectedThreadId(data.threadId);
      }
      setComposing(false);
      setRecipient("");
      setSubject("");
      setBody("");
      toast({
        title: "Email sent!",
        description: "Your email has been delivered.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send email",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!recipient || !subject || !body) {
      toast({
        title: "Missing fields",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }
    sendEmailMutation.mutate({ to: recipient, subject, body });
  };

  if (!consentData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!consentData.hasConsent) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 gap-6">
        <Mail className="w-16 h-16 text-primary" />
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold mb-2">Enable Email</h2>
          <p className="text-muted-foreground mb-4">
            Get your own @chatty.app email address to send and receive emails in a
            chat-style interface.
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Note: Unlike regular chats, emails are <strong>not encrypted</strong> and
            are <strong>stored permanently</strong> (not deleted after 24 hours).
          </p>
          <Button onClick={() => setShowConsentModal(true)} size="lg" data-testid="button-enable-email">
            Enable Email Feature
          </Button>
        </div>

        <Dialog open={showConsentModal} onOpenChange={setShowConsentModal}>
          <DialogContent data-testid="modal-email-consent">
            <DialogHeader>
              <DialogTitle>Email Feature Consent</DialogTitle>
              <DialogDescription className="space-y-4 pt-4">
                <p>By enabling the email feature, you understand that:</p>
                <ul className="list-disc list-inside space-y-2 text-sm">
                  <li>Emails are <strong>not end-to-end encrypted</strong> (unlike chat messages)</li>
                  <li>Emails are <strong>stored permanently</strong> (not deleted after 24 hours)</li>
                  <li>You will receive a unique @chatty.app email address</li>
                  <li>This feature uses AgentMail for email delivery</li>
                </ul>
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowConsentModal(false)}
                    className="flex-1"
                    data-testid="button-cancel-consent"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => giveConsentMutation.mutate()}
                    disabled={giveConsentMutation.isPending}
                    className="flex-1"
                    data-testid="button-confirm-consent"
                  >
                    {giveConsentMutation.isPending ? "Enabling..." : "I Understand, Enable"}
                  </Button>
                </div>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b bg-card">
        <div>
          <h2 className="text-xl font-bold">Email</h2>
          <p className="text-sm text-muted-foreground">{consentData.chattyEmail}</p>
        </div>
        <Button onClick={() => setComposing(true)} data-testid="button-compose-email">
          <Send className="w-4 h-4 mr-2" />
          Compose
        </Button>
      </div>

      {composing ? (
        <div className="flex-1 p-4 overflow-y-auto">
          <Card className="p-6 max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold mb-4">New Email</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">To</label>
                <Input
                  type="email"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="recipient@example.com"
                  data-testid="input-email-to"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Subject</label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Email subject"
                  data-testid="input-email-subject"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Message</label>
                <Textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your message..."
                  rows={10}
                  data-testid="input-email-body"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setComposing(false)}
                  className="flex-1"
                  data-testid="button-cancel-compose"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSend}
                  disabled={sendEmailMutation.isPending}
                  className="flex-1"
                  data-testid="button-send-email"
                >
                  {sendEmailMutation.isPending ? "Sending..." : "Send Email"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : selectedThreadId && threadDetailData ? (
        <div className="flex-1 flex flex-col">
          <div className="p-4 border-b">
            <Button
              variant="ghost"
              onClick={() => setSelectedThreadId(null)}
              className="mb-2"
              data-testid="button-back-to-threads"
            >
              ← Back to Threads
            </Button>
            <h3 className="text-lg font-semibold">{threadDetailData.thread.subject}</h3>
            <p className="text-sm text-muted-foreground">To: {threadDetailData.thread.recipientEmail}</p>
          </div>
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {threadDetailData.messages?.map((message: any) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.isOutbound ? "justify-end" : "justify-start"
                )}
                data-testid={`message-${message.id}`}
              >
                <Card className={cn(
                  "p-4 max-w-[70%]",
                  message.isOutbound ? "bg-primary text-primary-foreground" : "bg-card"
                )}>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-medium">{message.fromEmail}</span>
                      <span className="text-xs opacity-70">
                        {new Date(message.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{message.body}</p>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 p-4 overflow-y-auto">
          {threadsData?.threads?.length > 0 ? (
            <div className="space-y-2">
              {threadsData.threads.map((thread: any) => (
                <Card
                  key={thread.id}
                  className="p-4 hover-elevate cursor-pointer"
                  onClick={() => setSelectedThreadId(thread.id)}
                  data-testid={`thread-${thread.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{thread.subject}</h4>
                      <p className="text-sm text-muted-foreground">To: {thread.recipientEmail}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(thread.lastMessageAt).toLocaleDateString()}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Mail className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No emails yet</p>
              <p className="text-sm text-muted-foreground">
                Click "Compose" to send your first email
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
