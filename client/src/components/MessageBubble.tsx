import { Eye, EyeOff, Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface MessageBubbleProps {
  content: string;
  isSent: boolean;
  isEphemeral?: boolean;
  isRead?: boolean;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

export default function MessageBubble({
  content,
  isSent,
  isEphemeral = true,
  isRead = false,
  timestamp,
  status = 'sent'
}: MessageBubbleProps) {
  return (
    <div 
      className={cn(
        "flex gap-2 mb-3 max-w-[80%]",
        isSent ? "ml-auto flex-row-reverse" : "mr-auto"
      )}
      data-testid={`message-${isSent ? 'sent' : 'received'}`}
    >
      <div className={cn(
        "rounded-2xl px-4 py-2 relative",
        isSent 
          ? "bg-primary text-primary-foreground" 
          : "bg-card border border-card-border"
      )}>
        {isEphemeral && !isRead && !isSent && (
          <Badge 
            variant="secondary" 
            className="absolute -top-2 -right-2 text-xs gap-1 h-5"
            data-testid="badge-view-once"
          >
            <Eye className="w-3 h-3" />
            View Once
          </Badge>
        )}
        
        <p className={cn(
          "text-sm break-words",
          isRead && isEphemeral && "blur-sm select-none"
        )}>
          {isRead && isEphemeral ? "Message has been viewed" : content}
        </p>
        
        <div className={cn(
          "flex items-center gap-1 mt-1",
          isSent ? "justify-end" : "justify-start"
        )}>
          <span className={cn(
            "text-xs",
            isSent ? "text-primary-foreground/70" : "text-muted-foreground"
          )}>
            {timestamp}
          </span>
          
          {isSent && (
            <span className="text-primary-foreground/70" data-testid="message-status">
              {status === 'sent' && <Check className="w-3 h-3" />}
              {status === 'delivered' && <CheckCheck className="w-3 h-3" />}
              {status === 'read' && <CheckCheck className="w-3 h-3 text-chart-3" />}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
