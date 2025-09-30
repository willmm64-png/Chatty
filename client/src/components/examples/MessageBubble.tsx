import MessageBubble from '../MessageBubble';

export default function MessageBubbleExample() {
  return (
    <div className="p-6 bg-background space-y-4">
      <MessageBubble 
        content="Hey! How are you doing?" 
        isSent={false}
        isEphemeral={true}
        isRead={false}
        timestamp="2:34 PM"
        status="delivered"
      />
      <MessageBubble 
        content="I'm doing great! Just finished working on an exciting project." 
        isSent={true}
        isEphemeral={true}
        isRead={false}
        timestamp="2:35 PM"
        status="read"
      />
      <MessageBubble 
        content="That's awesome! Tell me more about it!" 
        isSent={false}
        isEphemeral={true}
        isRead={true}
        timestamp="2:36 PM"
      />
    </div>
  );
}
