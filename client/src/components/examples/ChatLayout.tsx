import ChatLayout from '../ChatLayout';

const mockConversations = [
  {
    id: '1',
    name: 'Sarah Chen',
    lastMessage: 'See you tomorrow! 👋',
    timestamp: '2m ago',
    unreadCount: 2,
    isOnline: true
  },
  {
    id: '2',
    name: 'Alex Rivera',
    lastMessage: 'Thanks for the help!',
    timestamp: '1h ago',
    unreadCount: 0,
    isOnline: true
  },
  {
    id: '3',
    name: 'Jamie Park',
    lastMessage: 'Did you see the game?',
    timestamp: '3h ago',
    unreadCount: 5,
    isOnline: false
  }
];

const mockUser = {
  name: 'Alex Johnson'
};

export default function ChatLayoutExample() {
  return (
    <div className="h-screen">
      <ChatLayout
        conversations={mockConversations}
        currentUser={mockUser}
        onNavigateToAccount={() => console.log('Navigate to account')}
      />
    </div>
  );
}
