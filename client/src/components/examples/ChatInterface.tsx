import ChatInterface from '../ChatInterface';

const mockMessages = [
  {
    id: '1',
    content: 'Hey! How are you doing today?',
    isSent: false,
    isEphemeral: true,
    isRead: false,
    timestamp: '2:30 PM',
    status: 'delivered' as const
  },
  {
    id: '2',
    content: 'I\'m doing great! Just finished working on an exciting new project.',
    isSent: true,
    isEphemeral: true,
    isRead: false,
    timestamp: '2:31 PM',
    status: 'read' as const
  },
  {
    id: '3',
    content: 'That sounds awesome! What kind of project?',
    isSent: false,
    isEphemeral: true,
    isRead: true,
    timestamp: '2:32 PM'
  },
  {
    id: '4',
    content: 'It\'s a messaging app with end-to-end encryption and ephemeral messages!',
    isSent: true,
    isEphemeral: true,
    isRead: false,
    timestamp: '2:33 PM',
    status: 'delivered' as const
  }
];

export default function ChatInterfaceExample() {
  return (
    <div className="h-[700px] max-w-4xl bg-background border border-border rounded-md overflow-hidden">
      <ChatInterface
        contactName="Sarah Chen"
        isOnline={true}
        messages={mockMessages}
        onSendMessage={(msg) => console.log('Send message:', msg)}
      />
    </div>
  );
}
