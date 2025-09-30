import UniqueCodeDisplay from '../UniqueCodeDisplay';

export default function UniqueCodeDisplayExample() {
  return (
    <div className="p-6 bg-background max-w-2xl">
      <UniqueCodeDisplay
        code="CHAT-7X9K-2M4P"
        onAddFriend={(code) => console.log('Add friend with code:', code)}
      />
    </div>
  );
}
