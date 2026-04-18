import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { MessageSquare, Globe, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { NotificationBell } from '../components/NotificationBell';

export function AppNavigationLayout() {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/chat', icon: MessageSquare, label: 'Chat' },
    { to: '/forum', icon: Globe, label: 'Forum' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/30 flex-col">
      {/* Top Header - Mobile and Desktop */}
      <header className="h-16 w-full flex-shrink-0 bg-surface/80 backdrop-blur-xl border-b border-glass-border z-40 px-4 md:px-6 flex items-center justify-between sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
            <span className="font-bold text-primary">HB</span>
          </div>
          <h1 className="text-lg font-bold text-text-main hidden sm:block">HB-Chat</h1>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <NotificationBell />
          
          <div className="h-8 w-[1px] bg-glass-border mx-1 hidden md:block" />

          <div className="flex items-center gap-3 pl-2">
            <div className="relative group cursor-pointer hidden md:block" onClick={() => navigate('/settings')} title={user?.username}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-sm text-white shadow-lg hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden border-2 border-surface">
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
              className="p-2 text-text-muted hover:text-red-400 transition-colors"
              title="Log out"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 min-w-0 overflow-hidden relative">
        {/* Desktop Sidebar Rail */}
        <nav className="hidden md:flex w-20 flex-shrink-0 flex-col items-center py-6 bg-surface-dark border-r border-glass-border z-30 gap-6">
          {navLinks.map((link) => (
            <NavLink 
              key={link.to}
              to={link.to} 
              className={({ isActive }) => `w-12 h-12 rounded-2xl flex items-center justify-center transition-all group ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'bg-surface hover:bg-surface-light hover:rounded-xl text-text-muted hover:text-text-main'}`}
              title={link.label}
            >
              <link.icon size={22} className="group-hover:scale-110 transition-transform"/>
            </NavLink>
          ))}
        </nav>

        {/* Dynamic Outlet */}
        <main className="flex-1 flex min-w-0 bg-background relative pb-20 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 h-16 bg-surface/80 backdrop-blur-2xl border border-glass-border rounded-3xl z-40 flex items-center justify-around px-4 shadow-2xl">
        {navLinks.map((link) => (
          <NavLink 
            key={link.to}
            to={link.to} 
            className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-primary' : 'text-text-muted'}`}
          >
            <link.icon size={20} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
