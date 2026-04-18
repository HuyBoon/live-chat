import { useState, useRef, useEffect } from 'react';
import { Bell, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '../context/NotificationContext';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification._id);
    setIsOpen(false);
    if (notification.linkData) {
      const { type, id } = notification.linkData;
      if (type === 'forum') navigate(`/forum/${id}`);
      if (type === 'chat') navigate(`/chat`);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-text-muted hover:text-text-main hover:bg-surface-light rounded-xl transition-all group"
      >
        <Bell size={20} className={cn(unreadCount > 0 && "animate-pulse")} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-[10px] font-bold text-white rounded-full flex items-center justify-center ring-2 ring-background">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-3 w-80 bg-surface/90 backdrop-blur-2xl border border-glass-border rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-glass-border flex items-center justify-between bg-surface-light/30">
              <h3 className="font-bold text-text-main">Notifications</h3>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead}
                  className="text-xs text-primary hover:text-primary-light font-medium flex items-center gap-1"
                >
                  <Check size={12} /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-12 h-12 bg-surface-light rounded-full flex items-center justify-center mx-auto mb-3">
                    <Bell size={20} className="text-text-muted" />
                  </div>
                  <p className="text-sm text-text-muted">No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-glass-border">
                  {notifications.map((n) => (
                    <div
                      key={n._id}
                      onClick={() => handleNotificationClick(n)}
                      className={cn(
                        "p-4 hover:bg-surface-light/50 transition-colors cursor-pointer group relative",
                        !n.isRead && "bg-primary/5"
                      )}
                    >
                      <div className="flex gap-3">
                        <img
                          src={n.sender.avatar ? `http://localhost:3000${n.sender.avatar}` : `https://ui-avatars.com/api/?name=${n.sender.username}`}
                          className="w-10 h-10 rounded-full border border-glass-border object-cover"
                          alt=""
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-text-main truncate">
                            {n.title}
                          </p>
                          <p className="text-xs text-text-muted line-clamp-2 mt-0.5">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-text-muted mt-1">
                            {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                        {!n.isRead && (
                          <div className="w-2 h-2 bg-primary rounded-full mt-2 shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 bg-surface-light/30 border-t border-glass-border text-center">
              <button className="text-xs text-text-muted hover:text-text-main font-medium">
                View all activity
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
