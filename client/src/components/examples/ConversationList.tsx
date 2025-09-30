import ConversationList from '../ConversationList';
import { useState } from 'react';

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
    lastMessage: 'Did you see the game last night?',
    timestamp: '3h ago',
    unreadCount: 5,
    isOnline: false
  },
  {
    id: '4',
    name: 'Morgan Lee',
    lastMessage: 'Let me know when you\'re free',
    timestamp: 'Yesterday',
    unreadCount: 0,
    isOnline: false
  }
];

export default function ConversationListExample() {
  const [activeId, setActiveId] = useState('1');
  
  return (
    <div className="h-[600px] w-80 bg-background border border-border rounded-md">
      <ConversationList 
        conversations={mockConversations}
        activeId={activeId}
        onSelect={(id) => {
          console.log('Selected conversation:', id);
          setActiveId(id);
        }}
      />
    </div>
  );
}
