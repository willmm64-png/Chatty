import MainLayout from '../MainLayout';

const mockUser = {
  name: 'Alex Johnson',
  email: 'alex.johnson@example.com',
  uniqueCode: 'CHAT-7X9K-2M4P'
};

const mockStats = {
  friendsCount: 24,
  messagesSent: 1547,
  daysActive: 89
};

const mockConversations = [
  {
    id: '1',
    name: 'Sarah Chen',
    lastMessage: 'See you tomorrow!',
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
  }
];

const mockFriends = [
  { id: '1', name: 'Sarah Chen', mutualFriendsCount: 12, isOnline: true },
  { id: '2', name: 'Alex Rivera', mutualFriendsCount: 8, isOnline: false },
  { id: '3', name: 'Jamie Park', mutualFriendsCount: 15, isOnline: true }
];

const mockSuggestions = [
  { id: '7', name: 'Casey Morgan', mutualFriendsCount: 12 },
  { id: '8', name: 'Riley Chen', mutualFriendsCount: 8 }
];

export default function MainLayoutExample() {
  return (
    <div className="h-screen">
      <MainLayout
        user={mockUser}
        stats={mockStats}
        conversations={mockConversations}
        friends={mockFriends}
        suggestions={mockSuggestions}
        onLogout={() => console.log('Logout clicked')}
      />
    </div>
  );
}
