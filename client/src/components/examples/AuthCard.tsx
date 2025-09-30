import AuthCard from '../AuthCard';

export default function AuthCardExample() {
  return <AuthCard onGoogleSignIn={() => console.log('Google sign in clicked')} />;
}
