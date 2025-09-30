import FriendSuggestions from '../FriendSuggestions';

const mockSuggestions = [
  { id: '1', name: 'Taylor Swift', mutualFriendsCount: 12 },
  { id: '2', name: 'Jordan Kim', mutualFriendsCount: 8 },
  { id: '3', name: 'Casey Morgan', mutualFriendsCount: 5 },
  { id: '4', name: 'Riley Chen', mutualFriendsCount: 3 }
];

export default function FriendSuggestionsExample() {
  return (
    <div className="p-6 bg-background max-w-2xl">
      <FriendSuggestions
        suggestions={mockSuggestions}
        onAdd={(id) => console.log('Add friend:', id)}
        onDismiss={(id) => console.log('Dismiss suggestion:', id)}
      />
    </div>
  );
}
