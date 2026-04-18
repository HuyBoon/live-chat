import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useParams } from 'react-router-dom';
import { Search, UserPlus, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { chatService } from '../services/chat.service';
import { usersService } from '../services/users.service';
import type { Conversation } from '../types/chat.types';
import type { User } from '../types/auth.types';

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

  useEffect(() => {
    if (!socket) return;

    socket.on('receive_message', (message: any) => {
      setConversations(prev => {
        const index = prev.findIndex(c => c._id === message.conversationId);
        if (index !== -1) {
          // Update existing conversation
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            lastMessage: message,
            updatedAt: message.createdAt
          };
          // Move to top
          const conv = updated.splice(index, 1)[0];
          return [conv, ...updated];
        } else {
          // If it's a new conversation we don't have yet, reload all
          loadConversations();
          return prev;
        }
      });
    });

    return () => {
      socket.off('receive_message');
    };
  }, [socket]);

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
            conversations.map((conv) => {
              const otherUser = conv.participants.find(p => p._id !== user?._id);
              const displayName = (conv.isGroup ? conv.name : otherUser?.username) || 'Unknown User';
              const isUserOnline = otherUser ? onlineUsers.has(otherUser._id) : false;
              const isActive = activeConversationId === conv._id;

              return (
                <Link 
                  key={conv._id} 
                  to={`/chat/${conv._id}`}
                  className={`flex items-center gap-3 p-3 rounded-2xl transition-colors cursor-pointer group ${isActive ? 'bg-primary/10 border border-primary/20' : 'hover:bg-surface-light border border-transparent'}`}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-surface border border-glass-border flex items-center justify-center text-text-main font-bold uppercase overflow-hidden">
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
                      <h3 className={`text-sm font-semibold truncate ${isActive ? 'text-primary' : 'text-text-main'}`}>
                        {displayName}
                      </h3>
                      <span className="text-xs text-text-muted flex-shrink-0">
                        {formatTime(conv.lastMessage?.createdAt || conv.updatedAt)}
                      </span>
                    </div>
                    <p className={`text-xs truncate transition-colors ${isActive ? 'text-text-main' : 'text-text-muted group-hover:text-text-main/80'}`}>
                      {conv.lastMessage?.content || 'Started a conversation'}
                    </p>
                  </div>
                </Link>
              );
            })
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
