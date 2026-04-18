import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { Send, LogOut, MessageSquare, Check, CheckCheck, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = 'http://localhost:3000';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('user') || 'null'));
  const [socket, setSocket] = useState<Socket | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  // Chat State
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomId] = useState<string>('64a1b2c3d4e5f60000000001'); // Mock conversation ID for general
  const [isConnected, setIsConnected] = useState(false);
  
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const myTypingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (token && user) {
      const newSocket = io(API_URL, {
        auth: { token },
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
        newSocket.emit('authenticate');
        newSocket.emit('join_room', { conversationId: roomId });
      });

      newSocket.on('receive_message', (message) => {
        setMessages((prev) => [...prev, message]);
        // Auto-read messages from others in the active room
        if (message.senderId !== user._id && message.senderId?._id !== user._id) {
          newSocket.emit('message_seen', {
            messageId: message._id,
            conversationId: roomId
          });
        }
      });

      newSocket.on('message_seen_update', (data) => {
        setMessages((prev) =>
          prev.map((msg) => {
            if (msg._id === data.messageId) {
              const currentSeenBy = msg.seenBy || [];
              if (!currentSeenBy.includes(data.userId)) {
                return { ...msg, seenBy: [...currentSeenBy, data.userId] };
              }
            }
            return msg;
          })
        );
      });

      newSocket.on('typing', (data: { userId: string, conversationId: string, isTyping: boolean }) => {
        if (data.conversationId === roomId) {
          setTypingUsers(prev => {
            const next = new Set(prev);
            if (data.isTyping) next.add(data.userId);
            else next.delete(data.userId);
            return next;
          });
        }
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [token, user, roomId]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isLogin ? '/auth/login' : '/auth/register';
    try {
      const { data } = await axios.post(`${API_URL}${endpoint}`, { username, password, email: `${username}@test.com` });
      setToken(data.access_token);
      setUser(data.user);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
    } catch (err) {
      alert('Authentication failed. Check console for details.');
      console.error(err);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (socket) socket.disconnect();
  };

  const handleTyping = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewMessage(e.target.value);
    
    if (socket) {
      socket.emit('typing', { conversationId: roomId, isTyping: true });
      
      if (myTypingTimeoutRef.current) clearTimeout(myTypingTimeoutRef.current);
      myTypingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing', { conversationId: roomId, isTyping: false });
      }, 1000);
    }
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && socket) {
      socket.emit('send_message', { conversationId: roomId, content: newMessage });
      socket.emit('typing', { conversationId: roomId, isTyping: false });
      if (myTypingTimeoutRef.current) clearTimeout(myTypingTimeoutRef.current);
      setNewMessage('');
    }
  };

  if (!token) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 overflow-hidden relative">
        {/* Background decorative blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          className="w-full max-w-md bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-white/20 z-10"
        >
          <motion.div 
            initial={{ y: -20, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ delay: 0.2 }}
            className="flex justify-center mb-6"
          >
            <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
              <MessageSquare size={32} className="text-white transform -rotate-3" />
            </div>
          </motion.div>

          <h2 className="text-3xl font-bold text-center text-white mb-8 tracking-tight">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>

          <form onSubmit={handleAuth} className="space-y-5">
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
              <label className="block text-sm font-medium text-indigo-100 mb-1">Username</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} required className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all placeholder-white/30 outline-none" placeholder="Enter your username" />
            </motion.div>
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
              <label className="block text-sm font-medium text-indigo-100 mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all placeholder-white/30 outline-none" placeholder="Enter your password" />
            </motion.div>
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
              type="submit" 
              className="w-full py-3 px-4 text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 rounded-xl font-semibold shadow-lg shadow-indigo-500/30 transition-all cursor-pointer"
            >
              {isLogin ? 'Sign In' : 'Sign Up'}
            </motion.button>
          </form>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-8 text-center">
            <button onClick={() => setIsLogin(!isLogin)} className="text-sm text-indigo-200 hover:text-white hover:underline transition-colors cursor-pointer">
              {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
            </button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-800">
      {/* Sidebar */}
      <motion.div 
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 flex flex-col shadow-xl z-20"
      >
        <div className="h-20 border-b border-slate-200/60 flex items-center px-6">
          <div className="flex items-center gap-3 text-indigo-600 font-bold text-xl">
            <div className="p-2 bg-indigo-100 rounded-xl">
              <MessageSquare size={24} />
            </div>
            NexusChat
          </div>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">Channels</h3>
          <motion.button 
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="w-full text-left px-4 py-3 bg-indigo-50 text-indigo-700 rounded-xl font-semibold shadow-sm border border-indigo-100/50 cursor-pointer flex items-center gap-3"
          >
            <span className="text-indigo-400 font-normal text-lg">#</span> General
          </motion.button>
        </div>
        
        <div className="p-5 border-t border-slate-200/60 space-y-4 bg-slate-50/50">
          <div className="flex items-center justify-between bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-400 to-purple-500 text-white flex items-center justify-center font-bold uppercase shadow-inner">
                  {user?.username?.[0] || <UserIcon size={20} />}
                </div>
                <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${isConnected ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm leading-tight text-slate-700">{user?.username}</span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{isConnected ? 'Online' : 'Reconnecting'}</span>
              </div>
            </div>
          </div>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={logout} 
            className="cursor-pointer w-full flex items-center justify-center gap-2 px-4 py-2.5 text-rose-600 bg-rose-50 rounded-xl hover:bg-rose-100 transition-colors text-sm font-semibold border border-rose-100"
          >
            <LogOut size={16} /> Disconnect
          </motion.button>
        </div>
      </motion.div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50/50 relative">
        {/* Subtle patterned background */}
        <div className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center px-8 z-10 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl text-slate-300 font-light">#</span>
            <h2 className="text-xl font-bold tracking-tight text-slate-800">General</h2>
          </div>
        </motion.div>
        
        <div className="flex-1 overflow-y-auto p-8 space-y-6 z-10 relative scroll-smooth flex flex-col gap-2">
          <AnimatePresence mode="popLayout">
            {messages.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="m-auto flex flex-col items-center justify-center text-slate-400"
              >
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <MessageSquare size={40} className="text-slate-300" />
                </div>
                <p className="font-medium text-lg">It's quiet here...</p>
                <p className="text-sm mt-1">Send a message to start the conversation.</p>
              </motion.div>
            ) : (
              messages.map((msg, i) => {
                const isMine = msg.senderId === user._id || msg.senderId?._id === user._id;
                return (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    key={msg._id || i} 
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-md px-5 py-3 flex flex-col shadow-sm ${isMine ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white rounded-2xl rounded-br-sm shadow-indigo-500/20' : 'bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-bl-sm'}`}>
                      {!isMine && (
                        <div className="text-xs font-bold text-indigo-500 uppercase tracking-wide mb-1.5 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] text-indigo-700">
                             {msg.senderId?.username?.[0] || '?'}
                          </span>
                          {msg.senderId?.username || msg.senderId}
                        </div>
                      )}
                      
                      <div className="leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                      
                      {isMine && msg._id && (
                        <div className="flex justify-end mt-1.5 -mb-1 -mr-1">
                          {(msg.seenBy?.length > 1) ? (
                            <CheckCheck size={14} className="text-cyan-300" />
                          ) : (
                            <Check size={14} className="text-indigo-200/70" />
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}

            <AnimatePresence>
              {typingUsers.size > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="flex items-center gap-3 text-slate-500 text-xs italic pl-4 pt-1 mb-2"
                >
                  <div className="flex gap-1.5 p-2.5 bg-white/60 backdrop-blur border border-slate-200/50 shadow-sm rounded-2xl rounded-bl-sm">
                    <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></motion.div>
                    <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.15 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></motion.div>
                    <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.3 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></motion.div>
                  </div>
                  <span className="font-medium tracking-wide">
                    {typingUsers.size === 1 ? 'Someone is typing...' : `${typingUsers.size} people are typing...`}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="h-4 w-full flex-shrink-0"></div>
          </AnimatePresence>
        </div>

        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="p-6 bg-white/80 backdrop-blur-xl border-t border-slate-200/60 z-10 shadow-[0_-10px_40px_-20px_rgba(0,0,0,0.05)]"
        >
          <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex items-end gap-3 bg-slate-100 p-2 rounded-3xl border border-slate-200 focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-50 transition-all">
            <textarea
              value={newMessage}
              onChange={handleTyping}
              placeholder="Type your message..."
              rows={1}
              className="flex-1 px-4 py-2 bg-transparent border-transparent resize-none focus:ring-0 max-h-32 text-slate-700 outline-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
            />
            <motion.button
              whileHover={newMessage.trim() ? { scale: 1.05 } : {}}
              whileTap={newMessage.trim() ? { scale: 0.95 } : {}}
              type="submit"
              disabled={!newMessage.trim()}
              className="cursor-pointer p-3 rounded-2xl bg-indigo-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 mb-0.5 mr-0.5"
            >
              <Send size={20} className={newMessage.trim() ? "translate-x-0.5 -translate-y-0.5 transition-transform" : ""} />
            </motion.button>
          </form>
          <div className="text-center mt-2 text-[10px] text-slate-400 font-medium tracking-wide">
            <kbd className="px-1 py-0.5 bg-slate-200 rounded text-slate-500">Enter</kbd> to send, <kbd className="px-1 py-0.5 bg-slate-200 rounded text-slate-500">Shift</kbd> + <kbd className="px-1 py-0.5 bg-slate-200 rounded text-slate-500">Enter</kbd> for new line
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default App;
