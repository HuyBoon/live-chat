import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Send, Loader2, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { chatService } from '../services/chat.service';
import { useNavigate } from 'react-router-dom';
import type { Message } from '../types/chat.types';

export function ChatRoom() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { socket, joinRoom, leaveRoom, sendMessage, sendTyping, markSeen } = useSocket();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load old messages and bind room connection
  useEffect(() => {
    if (!id) return;

    let isMounted = true;
    setIsLoading(true);

    chatService.getMessages(id).then((history) => {
      if (isMounted) {
        setMessages(history);
        setIsLoading(false);
      }
    }).catch(err => {
      console.error('Failed to fetch messages', err);
      if (isMounted) setIsLoading(false);
    });

    joinRoom(id);

    return () => {
      isMounted = false;
      leaveRoom(id);
    };
  }, [id, joinRoom, leaveRoom]);

  // Bind Socket live events
  useEffect(() => {
    if (!socket || !id) return;

    const handleReceiveMessage = (message: Message) => {
      if (message.conversationId === id) {
        setMessages((prev) => {
          // Prevent duplicates if already there
          if (prev.find(m => m._id === message._id)) return prev;
          return [...prev, message];
        });
        markSeen(id, message._id);
      }
    };

    const handleTyping = (data: { userId: string; conversationId: string; isTyping: boolean }) => {
      if (data.conversationId === id && data.userId !== user?._id) {
        setTypingUsers(prev => {
          const next = new Set(prev);
          if (data.isTyping) next.add(data.userId);
          else next.delete(data.userId);
          return next;
        });
      }
    };

    const handleMessageSeenUpdate = (data: { messageId: string; userId: string; conversationId: string }) => {
      if (data.conversationId === id) {
        setMessages(prev => prev.map(m => {
          if (m._id === data.messageId && !m.seenBy.includes(data.userId)) {
            return { ...m, seenBy: [...m.seenBy, data.userId] };
          }
          return m;
        }));
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('typing', handleTyping);
    socket.on('message_seen_update', handleMessageSeenUpdate);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('typing', handleTyping);
      socket.off('message_seen_update', handleMessageSeenUpdate);
    };
  }, [socket, id, user?._id, markSeen]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);

    if (id) {
      sendTyping(id, true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        sendTyping(id, false);
      }, 2000);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !id) return;

    sendMessage(id, inputText.trim());
    setInputText('');
    sendTyping(id, false);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col w-full h-full">
      {/* Header Info */}
      <div className="h-16 border-b border-glass-border bg-surface/50 backdrop-blur px-4 md:px-6 flex items-center gap-2">
        <button 
          onClick={() => navigate('/chat')}
          className="md:hidden p-2 text-text-muted hover:text-text-main hover:bg-surface-light rounded-lg transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <h3 className="font-semibold text-text-main">Room Chat</h3>
      </div>

      {/* Messages Canvas */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-text-muted mt-10 opacity-70">
            <p>No messages yet. Send a 'hello!' to start chatting.</p>
          </div>
        ) : (
          messages.map((m, index) => {
            const senderIdStr = typeof m.senderId === 'string' ? m.senderId : m.senderId._id;
            const isMe = senderIdStr === user?._id;
            // Provide a fallback name if object isn't expanded, alternatively rely on context.
            const senderName = typeof m.senderId === 'object' && 'username' in m.senderId 
              ? m.senderId.username 
              : 'Unknown';

            // Show time if it's the first message or more than 5 minutes since last message
            const d = new Date(m.createdAt);
            const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div key={m._id || index} className={`flex flex-col max-w-[70%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                {!isMe && (
                  <span className="text-xs text-text-muted mb-1 ml-1">{senderName}</span>
                )}
                <div className={`px-4 py-2.5 rounded-2xl shadow-sm relative ${isMe ? 'bg-primary text-white rounded-br-sm' : 'bg-surface border border-glass-border text-text-main rounded-bl-sm'}`}>
                  <p className="whitespace-pre-wrap text-sm">{m.content}</p>
                </div>
                <div className={`flex items-center mt-1 gap-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <span className="text-[10px] text-text-muted">{timeStr}</span>
                </div>
              </div>
            );
          })
        )}
        
        {typingUsers.size > 0 && (
          <div className="flex items-center gap-2 text-text-muted text-xs p-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
            <span>User is typing...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Bottom */}
      <div className="p-4 bg-surface/80 backdrop-blur border-t border-glass-border">
        <form onSubmit={handleSend} className="relative flex items-center">
          <input
            type="text"
            className="w-full bg-background border border-glass-border rounded-xl pl-4 pr-12 py-3 text-sm text-text-main focus:outline-none focus:border-primary/50 transition-colors"
            placeholder="Write your message..."
            value={inputText}
            onChange={handleInputChange}
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="absolute right-2 p-2 bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:bg-primary/50 transition-all cursor-pointer"
          >
            <Send size={16} className={inputText.trim() ? "translate-x-0.5 -translate-y-0.5" : ""} />
          </button>
        </form>
      </div>
    </div>
  );
}
