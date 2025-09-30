import AccountPage from '../AccountPage';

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

export default function AccountPageExample() {
  return (
    <AccountPage
      user={mockUser}
      stats={mockStats}
      onAddFriend={(code) => console.log('Add friend with code:', code)}
      onLogout={() => console.log('Logout clicked')}
    />
  );
}
