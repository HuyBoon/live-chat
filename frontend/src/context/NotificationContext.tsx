import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import axios from 'axios';

interface Notification {
  _id: string;
  type: 'message' | 'upvote' | 'comment' | 'mention';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  sender: {
    _id: string;
    username: string;
    avatar?: string;
  };
  linkData?: {
    type: string;
    id: string;
  };
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  requestPushPermission: () => Promise<void>;
  pushPermission: NotificationPermission;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' ? Notification.permission : 'default'
  );
  const { socket } = useSocket();
  const { token } = useAuth();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await axios.get('http://localhost:3000/notifications/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const showNotification = useCallback((payload: Notification) => {
    // Play Sound
    const playSound = () => {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio play failed:', e));
    };

    playSound();

    // In-app Toast
    toast.custom((t) => (
      <div
        className={`${
          t.visible ? 'animate-enter' : 'animate-leave'
        } max-w-md w-full bg-surface/80 backdrop-blur-xl border border-glass-border shadow-2xl rounded-2xl pointer-events-auto flex ring-1 ring-black ring-opacity-5 cursor-pointer`}
        onClick={() => {
          if (payload.linkData) {
            window.location.href = payload.linkData.type === 'forum' ? `/forum/${payload.linkData.id}` : `/chat/${payload.linkData.id}`;
          }
          toast.dismiss(t.id);
        }}
      >
        <div className="flex-1 w-0 p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0 pt-0.5">
              <img
                className="h-10 w-10 rounded-full object-cover border border-primary/20"
                src={payload.sender.avatar ? `http://localhost:3000${payload.sender.avatar}` : `https://ui-avatars.com/api/?name=${payload.sender.username}`}
                alt=""
              />
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-bold text-text-main">
                {payload.title}
              </p>
              <p className="mt-1 text-sm text-text-muted">
                {payload.message}
              </p>
            </div>
          </div>
        </div>
        <div className="flex border-l border-glass-border">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toast.dismiss(t.id);
            }}
            className="w-full border border-transparent rounded-none rounded-r-2xl p-4 flex items-center justify-center text-sm font-medium text-primary hover:text-primary-light focus:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    ), { duration: 5000 });

    // Browser Push
    if (Notification.permission === 'granted' && document.hidden) {
      new Notification(payload.title, {
        body: payload.message,
        icon: payload.sender.avatar ? `http://localhost:3000${payload.sender.avatar}` : '/favicon.ico',
      });
    }
  }, []);

  // Tab Title Pulsing Logic
  useEffect(() => {
    if (unreadCount === 0) {
      document.title = 'HB-Chat';
      return;
    }

    let interval: any;
    const originalTitle = 'HB-Chat';
    const alertTitle = `(${unreadCount}) New Message!`;
    
    const handleVisibilityChange = () => {
      if (document.hidden) {
        interval = setInterval(() => {
          document.title = document.title === originalTitle ? alertTitle : originalTitle;
        }, 1500);
      } else {
        clearInterval(interval);
        document.title = originalTitle;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Trigger immediately if already hidden
    if (document.hidden) handleVisibilityChange();

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.title = originalTitle;
    };
  }, [unreadCount]);

  useEffect(() => {
    if (!socket) return;

    socket.on('notification', (payload: Notification) => {
      setNotifications(prev => [payload, ...prev]);
      
      // Don't show toast if user is already in that chat room
      const isChattingInTarget = 
        payload.type === 'message' && 
        window.location.pathname === `/chat/${payload.linkData?.id}`;
        
      if (!isChattingInTarget) {
        showNotification(payload);
      }
    });

    return () => {
      socket.off('notification');
    };
  }, [socket, showNotification]);

  const markAsRead = async (id: string) => {
    if (!token) return;
    try {
      await axios.patch(`http://localhost:3000/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(prev => 
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const markAllAsRead = async () => {
    if (!token) return;
    try {
      await axios.patch('http://localhost:3000/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const requestPushPermission = async () => {
    if (!('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    setPushPermission(permission);
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      requestPushPermission,
      pushPermission
    }}>
      {children}
      <Toaster position="top-right" />
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
  return context;
}
