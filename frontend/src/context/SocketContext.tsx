import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';


interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: Set<string>;
  sendMessage: (conversationId: string, content: string, attachments?: any[]) => void;
  sendTyping: (conversationId: string, isTyping: boolean) => void;
  markSeen: (conversationId: string, messageId: string) => void;
  joinRoom: (conversationId: string) => void;
  leaveRoom: (conversationId: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const socketInstance = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
      auth: {
        token: `Bearer ${token}`
      }
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      socketInstance.emit('authenticate');
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('user_online', ({ userId }) => {
      setOnlineUsers(prev => {
        const next = new Set(prev);
        next.add(userId);
        return next;
      });
    });

    socketInstance.on('user_offline', ({ userId }) => {
      setOnlineUsers(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [isAuthenticated, token]);

  const joinRoom = (conversationId: string) => {
    if (socket) socket.emit('join_room', { conversationId });
  };

  const leaveRoom = (conversationId: string) => {
    if (socket) socket.emit('leave_room', { conversationId });
  };

  const sendMessage = (conversationId: string, content: string) => {
    if (socket) Object.assign({}, socket.emit('send_message', { conversationId, content }));
  };

  const sendTyping = (conversationId: string, isTyping: boolean) => {
    if (socket) socket.emit('typing', { conversationId, isTyping });
  };

  const markSeen = (conversationId: string, messageId: string) => {
    if (socket) socket.emit('message_seen', { conversationId, messageId });
  };

  return (
    <SocketContext.Provider value={{
      socket,
      isConnected,
      onlineUsers,
      joinRoom,
      leaveRoom,
      sendMessage,
      sendTyping,
      markSeen
    }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}
