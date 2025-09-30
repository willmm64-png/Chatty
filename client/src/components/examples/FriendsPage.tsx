import FriendsPage from '../FriendsPage';

const mockFriends = [
  { id: '1', name: 'Sarah Chen', mutualFriendsCount: 12, isOnline: true },
  { id: '2', name: 'Alex Rivera', mutualFriendsCount: 8, isOnline: false },
  { id: '3', name: 'Jamie Park', mutualFriendsCount: 15, isOnline: true },
  { id: '4', name: 'Morgan Lee', mutualFriendsCount: 6, isOnline: false },
  { id: '5', name: 'Taylor Swift', mutualFriendsCount: 20, isOnline: true },
  { id: '6', name: 'Jordan Kim', mutualFriendsCount: 9, isOnline: false }
];

const mockSuggestions = [
  { id: '7', name: 'Casey Morgan', mutualFriendsCount: 12 },
  { id: '8', name: 'Riley Chen', mutualFriendsCount: 8 },
  { id: '9', name: 'Quinn Davis', mutualFriendsCount: 5 },
  { id: '10', name: 'Avery Brown', mutualFriendsCount: 3 }
];

export default function FriendsPageExample() {
  return (
    <div className="h-screen">
      <FriendsPage
        friends={mockFriends}
        suggestions={mockSuggestions}
        onMessageFriend={(id) => console.log('Message friend:', id)}
        onRemoveFriend={(id) => console.log('Remove friend:', id)}
        onAddFriend={(id) => console.log('Add friend:', id)}
        onDismissSuggestion={(id) => console.log('Dismiss suggestion:', id)}
      />
    </div>
  );
}
