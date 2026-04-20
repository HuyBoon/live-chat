import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Send, Loader2, ChevronLeft, Image as ImageIcon, Paperclip, X, Download, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { chatService } from '../services/chat.service';
import { useNavigate } from 'react-router-dom';
import type { Message } from '../types/chat.types';
import { motion, AnimatePresence } from 'framer-motion';

export function ChatRoom() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { socket, joinRoom, leaveRoom, sendMessage, sendTyping, markSeen } = useSocket();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && selectedFiles.length === 0) || !id || isUploading) return;

    try {
      let attachments: any[] = [];
      
      if (selectedFiles.length > 0) {
        setIsUploading(true);
        attachments = await chatService.uploadAttachments(id, selectedFiles);
      }

      sendMessage(id, inputText.trim(), attachments);
      
      setInputText('');
      setSelectedFiles([]);
      setIsUploading(false);
      sendTyping(id, false);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    } catch (err) {
      console.error('Failed to send message with attachments', err);
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...newFiles].slice(0, 5)); // Limit to 5
    }
    // Reset input so the same file can be picked again
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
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
              <div key={m._id || index} className={`flex flex-col max-w-[75%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                {!isMe && (
                  <span className="text-xs text-text-muted mb-1 ml-1">{senderName}</span>
                )}
                
                <div className={`flex flex-col gap-2 ${isMe ? 'items-end' : 'items-start'}`}>
                  {/* Text Content */}
                  {m.content && (
                    <div className={`px-4 py-2.5 rounded-2xl shadow-sm relative ${isMe ? 'bg-primary text-white rounded-br-sm' : 'bg-surface border border-glass-border text-text-main rounded-bl-sm'}`}>
                      <p className="whitespace-pre-wrap text-sm">{m.content}</p>
                    </div>
                  )}

                  {/* Attachments */}
                  {m.attachments && m.attachments.length > 0 && (
                    <div className={`flex flex-col gap-2 w-full ${isMe ? 'items-end' : 'items-start'}`}>
                      {/* Images Grid */}
                      {m.attachments.some(a => a.fileType === 'image') && (
                        <div className={`grid gap-1 rounded-2xl overflow-hidden ${
                          m.attachments.filter(a => a.fileType === 'image').length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                        }`}>
                          {m.attachments.filter(a => a.fileType === 'image').map((img, i) => (
                            <motion.div 
                              key={i} 
                              whileHover={{ opacity: 0.9 }}
                              className="cursor-pointer bg-surface border border-glass-border"
                              onClick={() => setLightboxImage(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${img.url}`)}
                            >
                              <img 
                                src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${img.url}`} 
                                alt={img.name} 
                                className="max-h-[300px] w-full object-cover"
                              />
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {/* Other Files */}
                      {m.attachments.filter(a => a.fileType === 'file').map((file, i) => (
                        <a 
                          key={i}
                          href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${file.url}`}
                          download={file.name}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 bg-surface border border-glass-border rounded-xl hover:bg-surface-light transition-all group"
                        >
                          <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                            <Download size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-main truncate">{file.name}</p>
                            <p className="text-[10px] text-text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  )}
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

      {/* Media Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
            onClick={() => setLightboxImage(null)}
          >
            <motion.button
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-6 right-6 p-3 text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              onClick={() => setLightboxImage(null)}
            >
              <X size={24} />
            </motion.button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={lightboxImage}
              alt="Full size"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Message Input Bottom */}
      <div className="p-4 bg-surface/80 backdrop-blur border-t border-glass-border">
        {/* Selected Files Preview */}
        <AnimatePresence>
          {selectedFiles.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 10, height: 0 }}
              className="flex flex-wrap gap-2 mb-3 px-2 overflow-hidden"
            >
              {selectedFiles.map((file, i) => (
                <div key={i} className="flex items-center gap-2 bg-background/50 border border-glass-border px-3 py-1.5 rounded-xl text-xs text-text-muted relative group">
                  {file.type.startsWith('image/') ? <ImageIcon size={14} /> : <FileText size={14} />}
                  <span className="max-w-[120px] truncate">{file.name}</span>
                  <button 
                    onClick={() => removeFile(i)}
                    className="p-1 hover:bg-surface rounded-full transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSend} className="relative flex items-center gap-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange}
            multiple 
            className="hidden" 
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-text-muted hover:text-primary hover:bg-surface-light rounded-xl transition-all"
          >
            <Paperclip size={20} />
          </button>

          <div className="flex-1 relative flex items-center">
            <input
              type="text"
              className="w-full bg-background border border-glass-border rounded-xl pl-4 pr-12 py-3 text-sm text-text-main focus:outline-none focus:border-primary/50 transition-colors"
              placeholder={isUploading ? "Uploading..." : "Write your message..."}
              value={inputText}
              onChange={handleInputChange}
              disabled={isUploading}
            />
            {isUploading && (
              <div className="absolute right-12">
                <Loader2 className="animate-spin text-primary" size={16} />
              </div>
            )}
            <button
              type="submit"
              disabled={(!inputText.trim() && selectedFiles.length === 0) || isUploading}
              className="absolute right-2 p-2 bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:bg-primary/50 transition-all cursor-pointer"
            >
              <Send size={16} className={inputText.trim() || selectedFiles.length > 0 ? "translate-x-0.5" : ""} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
