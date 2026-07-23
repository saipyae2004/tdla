import { useState } from 'react';
import Landing from './components/Landing';
import Auth from './components/Auth';
import AppShell from './components/AppShell';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const user = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  if (user === undefined) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid', placeItems: 'center',
        background: 'var(--paper)',
      }}>
        <div style={{
          fontFamily: 'var(--display)', fontWeight: 800,
          fontSize: 32, letterSpacing: '-0.04em', color: 'var(--ink)',
        }}>TDLA</div>
      </div>
    );
  }

  if (user) {
    return <AppShell user={user} />;
  }

  if (showAuth) {
    return <Auth onBack={() => setShowAuth(false)} />;
  }

  return <Landing onGetStarted={() => setShowAuth(true)} />;
}
