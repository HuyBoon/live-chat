import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Send, Heart, Loader2 } from 'lucide-react';
import { forumService } from '../services/forum.service';
import { chatService } from '../services/chat.service';
import { UserProfileModal } from '../components/UserProfileModal';
import type { Thread, Comment } from '../types/forum.types';
import { Button } from '../components/ui/Button';

export function ForumThreadView() {
  const { id } = useParams<{ id: string }>();
  const [thread, setThread] = useState<Thread | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      loadData(id);
    }
  }, [id]);

  const loadData = async (threadId: string) => {
    setIsLoading(true);
    try {
      const [threadData, commentsData] = await Promise.all([
        forumService.getThreadById(threadId),
        forumService.getComments(threadId)
      ]);
      setThread(threadData);
      setComments(commentsData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !id) return;
    try {
      const posted = await forumService.createComment(id, newComment);
      setComments(prev => [...prev, posted]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpvote = async () => {
    if (!id || !thread) return;
    try {
      await forumService.upvoteThread(id);
      setThread({ ...thread, upvotes: thread.upvotes + 1 });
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
    return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return <div className="flex-1 w-full h-full flex items-center justify-center"><Loader2 className="animate-spin text-primary" size={32} /></div>;
  }

  if (!thread) {
    return <div className="flex-1 w-full h-full flex items-center justify-center text-text-muted">Thread not found.</div>;
  }

  return (
    <div className="flex-1 w-full h-full flex flex-col items-center overflow-y-auto p-8 relative">
      <div className="max-w-3xl w-full">
        <Link to="/forum" className="inline-flex items-center gap-2 text-text-muted hover:text-primary transition-colors mb-6 text-sm font-semibold">
          <ArrowLeft size={16} /> Back to Boards
        </Link>
        
        {/* Thread Core Post */}
        <div className="p-8 bg-surface border border-glass-border rounded-3xl mb-8 relative overflow-hidden shadow-lg shadow-black/10">
          <div className="absolute top-0 right-0 p-8 text-surface-light pointer-events-none">
            <Heart size={120} className="opacity-10 transform translate-x-4 -translate-y-4" />
          </div>
          <div className="flex items-center gap-4 mb-6">
             <div 
               className="flex items-center gap-3 bg-surface-dark border border-glass-border px-4 py-2 rounded-full text-sm font-semibold cursor-pointer hover:border-primary transition-all"
               onClick={() => thread.author?._id && setSelectedUserId(thread.author._id)}
             >
               <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white text-xs overflow-hidden">
                 {thread.author?.avatar ? (
                   <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${thread.author.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                 ) : (
                   thread.author?.username?.substring(0, 2).toUpperCase() || '??'
                 )}
               </div>
               <span className="text-text-main">{thread.author?.username || 'Unknown'}</span>
             </div>
             <span className="text-text-muted text-sm">{formatDate(thread.createdAt)}</span>
          </div>
          
          <h1 className="text-3xl font-bold text-text-main mb-6 leading-tight">{thread.title}</h1>
          <p className="text-text-muted whitespace-pre-wrap leading-relaxed mb-8 text-lg">{thread.content}</p>
          
          <div className="flex items-center gap-4 pt-4 border-t border-glass-border mt-auto">
            <Button variant="outline" onClick={handleUpvote} className="flex gap-2">
              <Heart size={16} /> Upvote ({thread.upvotes})
            </Button>
          </div>
        </div>

        {/* Comments Section */}
        <div className="mb-6">
          <h3 className="font-bold text-xl text-text-main mb-4">{comments.length} Comments</h3>
          <div className="flex flex-col gap-4">
            {comments.map((comment) => (
              <div key={comment._id} className="p-5 bg-surface-dark border border-glass-border rounded-2xl">
                 <div className="flex items-center justify-between mb-3">
                    <div 
                      className="flex items-center gap-2 text-sm font-semibold text-text-main cursor-pointer hover:text-primary transition-all"
                      onClick={() => comment.author?._id && setSelectedUserId(comment.author._id)}
                    >
                      <div className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] overflow-hidden">
                        {comment.author?.avatar ? (
                          <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${comment.author.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          comment.author?.username?.substring(0, 2).toUpperCase() || '??'
                        )}
                      </div>
                      {comment.author?.username || 'Unknown'}
                   </div>
                   <span className="text-xs text-text-muted">{formatDate(comment.createdAt)}</span>
                 </div>
                 <p className="text-sm text-text-muted whitespace-pre-wrap">{comment.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Comment Input */}
        <div className="sticky bottom-4 z-10 bg-surface/80 backdrop-blur p-2 border border-glass-border rounded-2xl shadow-xl">
           <form onSubmit={handlePostComment} className="flex items-end gap-3">
             <textarea 
               value={newComment}
               onChange={(e) => setNewComment(e.target.value)}
               placeholder="Write a meaningful comment..."
               className="flex-1 bg-background border border-glass-border rounded-xl px-4 py-3 text-sm text-text-main focus:outline-none focus:border-primary resize-none h-[60px]"
             />
             <Button type="submit" disabled={!newComment.trim()} className="h-[60px] flex items-center justify-center gap-2">
               <Send size={16} /> Reply
             </Button>
           </form>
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
