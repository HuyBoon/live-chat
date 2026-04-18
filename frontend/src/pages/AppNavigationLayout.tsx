import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { MessageSquare, Globe, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export function AppNavigationLayout() {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/30">
      {/* Global Module Navigation Rail */}
      <nav className="w-16 flex-shrink-0 flex flex-col items-center py-4 bg-surface-dark border-r border-glass-border z-30 justify-between">
        <div className="flex flex-col items-center gap-4 w-full">
          {/* Brand/Home Icon */}
          <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center mb-2">
            <span className="font-bold text-primary">HB</span>
          </div>
          
          {/* Module Links */}
          <NavLink 
            to="/chat" 
            className={({ isActive }) => `w-12 h-12 rounded-2xl flex items-center justify-center transition-all group ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'bg-surface hover:bg-surface-light hover:rounded-xl text-text-muted hover:text-text-main'}`}
            title="Chat Platform"
          >
            <MessageSquare size={22} className="group-hover:scale-110 transition-transform"/>
          </NavLink>

          <NavLink 
            to="/forum" 
            className={({ isActive }) => `w-12 h-12 rounded-2xl flex items-center justify-center transition-all group ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'bg-surface hover:bg-surface-light hover:rounded-xl text-text-muted hover:text-text-main'}`}
            title="Community Ideas"
          >
            <Globe size={22} className="group-hover:scale-110 transition-transform"/>
          </NavLink>

          <NavLink 
            to="/settings" 
            className={({ isActive }) => `w-12 h-12 rounded-2xl flex items-center justify-center transition-all group ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'bg-surface hover:bg-surface-light hover:rounded-xl text-text-muted hover:text-text-main'}`}
            title="Settings"
          >
            <Settings size={22} className="group-hover:scale-110 transition-transform"/>
          </NavLink>
        </div>

        {/* User Footprint & Logout */}
        <div className="flex flex-col items-center gap-4 w-full relative">
          <div className="relative group cursor-pointer" onClick={() => navigate('/settings')} title={user?.username}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-sm text-white shadow-lg hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden">
              {user?.avatar ? (
                <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${user.avatar}`} alt="Me" className="w-full h-full object-cover" />
              ) : (
                user?.username.substring(0, 2).toUpperCase()
              )}
            </div>
            <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-surface ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          </div>

          <button 
            onClick={handleLogout}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-text-muted hover:text-red-400 hover:bg-red-400/10 transition-colors"
            title="Log out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      {/* Renders ChatLayout or ForumLayout Sub-routers */}
      <div className="flex-1 flex min-w-0 bg-background relative">
        <Outlet />
      </div>
    </div>
  );
}
