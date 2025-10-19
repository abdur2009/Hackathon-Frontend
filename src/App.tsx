import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthForm from './components/AuthForm';
import ChatDashboard from './components/ChatDashboard';
import LandingPage from './components/LandingPage';
import { useState } from 'react';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<'landing' | 'chat'>('landing');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  if (currentView === 'landing') {
    return <LandingPage onNavigateToChat={() => setCurrentView('chat')} />;
  }

  return (
    <ChatDashboard 
      onBackToHome={() => setCurrentView('landing')} 
    />
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
