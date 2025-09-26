import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from './components/ui/sonner';
import { queryClient } from './lib/api';
import { useAppStore, useSimpleAuthStore } from './lib/store';
import { useEffect } from 'react';

// Layout components
import { AppLayout } from './components/layout/AppLayout';

// Pages
import { LoginPage } from './pages/LoginPage';
import { DatasetsPage } from './pages/DatasetsPage';
import { ChatPage } from './pages/ChatPage';
import { WhatsAppPage } from './pages/WhatsAppPage';
import { ApiKeysPage } from './pages/ApiKeysPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const { theme, setTheme } = useAppStore();
  const { isAuthenticated, setIsAuthenticated } = useSimpleAuthStore();

  // Initialize theme and auth on app load
  useEffect(() => {
    // Set initial theme if not set
    if (!theme) {
      setTheme('dark');
    } else {
      // Apply theme to document
      document.documentElement.className = theme;
    }

    // Check if user was previously authenticated
    const savedAuth = localStorage.getItem('simple-auth-storage');
    if (savedAuth) {
      try {
        const authData = JSON.parse(savedAuth);
        if (authData.state && authData.state.isAuthenticated) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error parsing auth data:', error);
      }
    }
  }, [theme, setTheme, setIsAuthenticated]);

  // Если пользователь не авторизован, показываем страницу входа
  if (!isAuthenticated) {
    return (
      <QueryClientProvider client={queryClient}>
        <div className="min-h-screen bg-background-solid/80 backdrop-blur-sm text-foreground">
          <LoginPage />
          <Toaster 
            position="top-right" 
            toastOptions={{
              className: 'glass-effect border-0',
              style: {
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'var(--foreground)',
              }
            }}
          />
        </div>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="h-screen relative overflow-hidden">
          {/* Анимированный фон */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-emerald-50/30 to-teal-50/50 dark:from-slate-900/50 dark:via-green-900/30 dark:to-emerald-900/50" />
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '0s' }} />
            <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-gradient-to-r from-emerald-400/20 to-teal-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
            <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-gradient-to-r from-teal-400/20 to-cyan-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          </div>
          
          <div className="relative h-full bg-background-solid/80 backdrop-blur-sm text-foreground">
            <AppLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/datasets" replace />} />
                <Route path="/datasets" element={<DatasetsPage />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/whatsapp" element={<WhatsAppPage />} />
                <Route path="/api-keys" element={<ApiKeysPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/datasets" replace />} />
              </Routes>
            </AppLayout>
          </div>
          
          <Toaster 
            position="top-right" 
            toastOptions={{
              className: 'glass-effect border-0',
              style: {
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'var(--foreground)',
              }
            }}
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
}