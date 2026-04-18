import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthLayout } from './pages/AuthLayout';
import { AppNavigationLayout } from './pages/AppNavigationLayout';
import { ChatLayout } from './pages/ChatLayout';
import { ChatRoom } from './pages/ChatRoom';
import { ForumDashboard } from './pages/ForumDashboard';
import { ForumThreadView } from './pages/ForumThreadView';
import { SettingsLayout } from './pages/SettingsLayout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { useAuth } from './context/AuthContext';

function App() {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Auth Routes */}
        <Route element={isAuthenticated ? <Navigate to="/chat" replace /> : <AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Global Authenticated Shell Layout */}
        <Route element={isAuthenticated ? <AppNavigationLayout /> : <Navigate to="/login" replace />}>
          
          {/* Chat Module Pipeline */}
          <Route path="/chat" element={<ChatLayout />}>
            <Route index element={
              <div className="flex-1 flex flex-col items-center justify-center text-text-muted h-full w-full">
                 <div className="w-16 h-16 rounded-full bg-surface border border-glass-border flex items-center justify-center mb-4">
                   <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                   </svg>
                 </div>
                 <h3 className="text-xl font-medium text-text-main mb-2">Welcome to HB-Chat</h3>
                 <p>Select a conversation from the sidebar to start messaging</p>
              </div>
            } />
            <Route path=":id" element={<ChatRoom />} />
          </Route>

          {/* Community Forum Pipeline */}
          <Route path="/forum" element={<Outlet />}>
            <Route index element={<ForumDashboard />} />
            <Route path=":id" element={<ForumThreadView />} />
          </Route>

          <Route path="/settings" element={<SettingsLayout />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}


export default App;
