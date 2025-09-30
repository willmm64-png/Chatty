import FriendCard from '../FriendCard';

export default function FriendCardExample() {
  return (
    <div className="p-6 bg-background grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl">
      <FriendCard
        id="1"
        name="Sarah Chen"
        mutualFriendsCount={12}
        isOnline={true}
        onMessage={(id) => console.log('Message friend:', id)}
        onRemove={(id) => console.log('Remove friend:', id)}
      />
      <FriendCard
        id="2"
        name="Alex Rivera"
        mutualFriendsCount={8}
        isOnline={false}
        onMessage={(id) => console.log('Message friend:', id)}
        onRemove={(id) => console.log('Remove friend:', id)}
      />
      <FriendCard
        id="3"
        name="Jamie Park"
        mutualFriendsCount={15}
        isOnline={true}
        onMessage={(id) => console.log('Message friend:', id)}
        onRemove={(id) => console.log('Remove friend:', id)}
      />
    </div>
  );
}
