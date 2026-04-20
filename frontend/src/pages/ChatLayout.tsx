import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useParams } from 'react-router-dom';
import { Search, UserPlus, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { chatService } from '../services/chat.service';
import { usersService } from '../services/users.service';
import type { Conversation } from '../types/chat.types';
import type { User } from '../types/auth.types';
import { motion, AnimatePresence } from 'framer-motion';

export function ChatLayout() {
  const { user } = useAuth();
  const { onlineUsers, socket } = useSocket();
  const navigate = useNavigate();
  const { id: activeConversationId } = useParams();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const data = await chatService.getConversations();
      setConversations(data);
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  };

  // Clear unread count when switching chats
  useEffect(() => {
    if (activeConversationId && user?._id) {
      setConversations(prev => prev.map(c => {
        if (c._id === activeConversationId) {
          return {
            ...c,
            unreadCounts: { ...(c.unreadCounts || {}), [user._id]: 0 }
          };
        }
        return c;
      }));
    }
  }, [activeConversationId, user?._id]);

  useEffect(() => {
    if (!socket) return;

    socket.on('receive_message', (message: any) => {
      setConversations(prev => {
        const index = prev.findIndex(c => c._id === message.conversationId);
        const isActive = activeConversationId === message.conversationId;

        if (index !== -1) {
          const updated = [...prev];
          const target = updated[index];
          const currentUserId = user?._id || '';
          
          const newUnreadCounts = { ...(target.unreadCounts || {}) };
          if (!isActive && currentUserId) {
            newUnreadCounts[currentUserId] = (newUnreadCounts[currentUserId] || 0) + 1;
          } else if (currentUserId) {
            newUnreadCounts[currentUserId] = 0;
          }

          updated[index] = {
            ...target,
            lastMessage: message,
            updatedAt: message.createdAt,
            unreadCounts: newUnreadCounts
          };
          
          const conv = updated.splice(index, 1)[0];
          return [conv, ...updated];
        } else {
          loadConversations();
          return prev;
        }
      });
    });

    socket.on('all_notifications_read', () => {
      setConversations(prev => prev.map(c => ({ ...c, unreadCount: 0 })));
    });

    return () => {
      socket.off('receive_message');
      socket.off('all_notifications_read');
    };
  }, [socket, activeConversationId]);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const results = await usersService.searchUsers(query);
      setSearchResults(results.filter(u => u._id !== user?._id));
    } catch (err) {
      console.error('Failed to search users', err);
    }
  };

  const startConversation = async (targetUserId: string) => {
    try {
      const conv = await chatService.createConversation(targetUserId);
      setIsSearching(false);
      setSearchQuery('');
      setSearchResults([]);
      await loadConversations();
      navigate(`/chat/${conv._id}`);
    } catch (err) {
      console.error('Failed to start conversation', err);
    }
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex h-full w-full bg-background overflow-hidden selection:bg-primary/30">
      {/* Left Sidebar */}
      <aside className={`w-full md:w-80 flex-shrink-0 border-r border-glass-border bg-surface flex flex-col z-20 transition-all relative ${activeConversationId ? 'hidden md:flex' : 'flex'}`}>
        <div className="h-16 px-4 flex items-center justify-between border-b border-glass-border shadow-sm">
          <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent flex gap-2 items-center">
            <MessageSquare size={20} className="text-primary"/> HB-Chat
          </h2>
          <div className="flex gap-2">
            <button 
              onClick={() => setIsSearching(!isSearching)}
              className={`p-2 rounded-lg transition-colors ${isSearching ? 'bg-primary/20 text-primary' : 'text-text-muted hover:text-text-main hover:bg-surface-light'}`}
            >
              <UserPlus size={18} />
            </button>
          </div>
        </div>

        {isSearching && (
          <div className="p-4 border-b border-glass-border bg-surface-light/30">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                type="text" 
                placeholder="Search users..." 
                value={searchQuery}
                onChange={handleSearch}
                className="w-full bg-background border border-glass-border rounded-xl pl-10 pr-4 py-2 text-sm text-text-main focus:outline-none focus:border-primary/50"
              />
            </div>
            {searchResults.length > 0 && (
              <div className="mt-3 space-y-1 max-h-40 overflow-y-auto">
                {searchResults.map(u => (
                  <button 
                    key={u._id}
                    onClick={() => startConversation(u._id)}
                    className="w-full text-left p-2 rounded-lg hover:bg-surface-light flex items-center gap-2"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold uppercase overflow-hidden">
                      {u.avatar ? (
                        <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${u.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        u.username.substring(0, 2)
                      )}
                    </div>
                    <span className="text-sm font-medium text-text-main">{u.username}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          {conversations.length === 0 ? (
            <div className="text-center mt-10 text-text-muted text-sm px-4">
              <MessageSquare className="mx-auto mb-2 opacity-50" size={32} />
              <p>No conversations yet.</p>
              <p className="text-xs mt-1">Search for a user to start chatting.</p>
            </div>
          ) : (
            <AnimatePresence>
              {conversations.map((conv) => {
                const otherUser = conv.participants.find(p => p._id !== user?._id);
                const displayName = (conv.isGroup ? conv.name : otherUser?.username) || 'Unknown User';
                const isUserOnline = otherUser ? onlineUsers.has(otherUser._id) : false;
                const isActive = activeConversationId === conv._id;
                const myUnreadCount = conv.unreadCounts?.[user?._id || ''] || 0;
                const hasUnread = myUnreadCount > 0;

                return (
                  <motion.div
                    key={conv._id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ 
                      opacity: 1, 
                      x: 0,
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <Link 
                      to={`/chat/${conv._id}`}
                      className={`flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer group relative overflow-hidden ${
                        isActive 
                          ? 'bg-primary/10 border border-primary/20 shadow-sm' 
                          : hasUnread
                            ? 'bg-accent/5 border border-accent/20'
                            : 'hover:bg-surface-light border border-transparent'
                      }`}
                    >
                      {/* Highlight Indicator */}
                      {hasUnread && !isActive && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-accent rounded-r-full shadow-[0_0_10px_rgba(var(--accent-rgb),0.5)]" />
                      )}
                      
                      <div className="relative">
                        <div className={`w-12 h-12 rounded-full bg-surface border flex items-center justify-center text-text-main font-bold uppercase overflow-hidden ${hasUnread ? 'border-accent/50 shadow-[0_0_8px_rgba(var(--accent-rgb),0.3)]' : 'border-glass-border'}`}>
                          {otherUser?.avatar ? (
                            <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${otherUser.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            displayName.substring(0, 2)
                          )}
                        </div>
                        {isUserOnline && (
                          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-surface rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 overflow-hidden min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <h3 className={`text-sm truncate ${isActive ? 'text-primary font-bold' : hasUnread ? 'text-text-main font-bold' : 'text-text-main font-semibold'}`}>
                            {displayName}
                          </h3>
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] text-text-muted flex-shrink-0">
                              {formatTime(conv.lastMessage?.createdAt || conv.updatedAt)}
                            </span>
                            {hasUnread && !isActive && (
                              <motion.span 
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-lg shadow-accent/20"
                              >
                                {myUnreadCount}
                              </motion.span>
                            )}
                          </div>
                        </div>
                        <p className={`text-xs truncate transition-colors ${isActive ? 'text-text-main' : hasUnread ? 'text-text-main font-medium' : 'text-text-muted group-hover:text-text-main/80'}`}>
                          {conv.lastMessage?.content || 'Started a conversation'}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

      </aside>

      {/* Main Chat Canvas */}
      <main className="flex-1 flex flex-col relative min-w-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-surface-light/20 via-background to-background">
        <Outlet />
      </main>
    </div>
  );
}
