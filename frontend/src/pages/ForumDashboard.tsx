import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, MessageCircle, Heart, ArrowRight } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { forumService } from '../services/forum.service';
import { UserProfileModal } from '../components/UserProfileModal';
import { chatService } from '../services/chat.service';
import type { Thread } from '../types/forum.types';
import { Button } from '../components/ui/Button';

export const CATEGORIES = ['All', 'General', 'Tech', 'Help', 'Showcase'];

export function ForumDashboard() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadThreads();
  }, [activeCategory]);

  const loadThreads = async () => {
    try {
      const data = await forumService.getThreads(activeCategory);
      setThreads(data);
    } catch (err) {
      console.error('Failed to load threads', err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    try {
      await forumService.createThread(newTitle, newContent, newCategory);
      setIsCreating(false);
      setNewTitle('');
      setNewContent('');
      setNewCategory('General');
      await loadThreads();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpvote = async (threadId: string, e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await forumService.upvoteThread(threadId);
      setThreads(prev => prev.map(t => t._id === threadId ? { ...t, upvotes: t.upvotes + 1 } : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartChat = async (userId: string) => {
    try {
      const conv = await chatService.createConversation(userId);
      setSelectedUserId(null);
      navigate(`/chat/${conv._id}`);
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="flex-1 w-full h-full flex flex-col items-center overflow-y-auto p-8 relative">
      <div className="max-w-4xl w-full">
        {/* Banner */}
        <div className="flex justify-between items-end mb-4 border-b border-glass-border pb-6">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent mb-2">Community Boards</h1>
            <p className="text-text-muted">Share your ideas, feature requests, and talk with the community!</p>
          </div>
          <Button onClick={() => setIsCreating(!isCreating)} className="flex gap-2 shadow-lg shadow-primary/20">
            <Plus size={18} /> New Idea
          </Button>
        </div>

        {/* Categories Tab Bar */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat 
                ? 'bg-primary text-white shadow-lg shadow-primary/30' 
                : 'bg-surface-light/30 text-text-muted hover:bg-surface-light hover:text-text-main'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Create Modal Drawer */}
        {isCreating && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }}
            className="mb-8 p-6 bg-surface-dark border border-glass-border rounded-2xl overflow-hidden shadow-xl"
            onSubmit={handleCreate}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input 
                className="w-full bg-background border border-glass-border rounded-xl px-4 py-3 text-text-main focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Title of your idea..."
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
              />
              <select 
                className="w-full bg-background border border-glass-border rounded-xl px-4 py-3 text-text-main focus:outline-none focus:ring-1 focus:ring-primary"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value)}
              >
                {CATEGORIES.filter(c => c !== 'All').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <textarea 
              className="w-full bg-background border border-glass-border rounded-xl px-4 py-3 mb-4 text-text-main focus:outline-none focus:ring-1 focus:ring-primary min-h-[120px]"
              placeholder="Elaborate on your concept..."
              value={newContent}
              onChange={e => setNewContent(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
              <Button type="submit">Post to Board</Button>
            </div>
          </motion.form>
        )}

        {/* Threads Grid */}
        <div className="flex flex-col gap-4 pb-20">
          {threads.length === 0 && !isCreating && (
            <div className="text-center py-20 text-text-muted">No ideas posted in <span className="text-primary font-bold">{activeCategory}</span> yet. Be the first!</div>
          )}
          {threads.map(thread => (
            <NavLink 
              key={thread._id} 
              to={`/forum/${thread._id}`}
              className="group p-6 bg-surface border border-glass-border rounded-2xl hover:bg-surface-light transition-all flex gap-4 items-start relative overflow-hidden"
            >
              {/* Upvote column */}
              <div className="flex flex-col items-center gap-1 min-w-[50px]">
                <button 
                  onClick={(e) => handleUpvote(thread._id, e)}
                  className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                >
                  <Heart size={20} />
                </button>
                <span className="font-semibold text-text-main text-sm">{thread.upvotes}</span>
              </div>
              
              {/* Content column */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md bg-primary/10 text-[10px] font-bold text-primary uppercase tracking-wider">
                    {thread.category}
                  </span>
                  <h2 className="text-xl font-bold text-text-main group-hover:text-primary transition-colors truncate">
                    {thread.title}
                  </h2>
                </div>
                <p className="text-text-muted text-sm line-clamp-2 mb-4 leading-relaxed">
                  {thread.content}
                </p>
                <div className="flex items-center gap-4 text-xs font-semibold text-text-muted">
                  <span 
                    className="flex items-center gap-2 hover:text-primary transition-all cursor-pointer z-10"
                    onClick={(e) => {
                      e.preventDefault();
                      if (thread.author?._id) setSelectedUserId(thread.author._id);
                    }}
                  >
                    <div className="w-5 h-5 bg-gradient-to-tr from-accent to-primary rounded-full text-white flex items-center justify-center text-[10px] overflow-hidden shadow-sm shadow-primary/20">
                      {thread.author?.avatar ? (
                        <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${thread.author.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        thread.author?.username?.substring(0, 2).toUpperCase() || '??'
                      )}
                    </div>
                    {thread.author?.username || 'Unknown'}
                  </span>
                  <span>{formatDate(thread.createdAt)}</span>
                  <span className="flex items-center gap-1">
                    <MessageCircle size={14} /> Discuss
                  </span>
                </div>
              </div>
              <ArrowRight className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-30 group-hover:translate-x-1 transition-all text-primary" size={24}/>
            </NavLink>
          ))}
        </div>
      </div>

      {selectedUserId && (
        <UserProfileModal 
          userId={selectedUserId} 
          onClose={() => setSelectedUserId(null)} 
          onStartChat={handleStartChat}
        />
      )}
    </div>
  );
}

