import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Send, Heart, Loader2, Trash2, Edit3, X, Check } from 'lucide-react';
import { forumService } from '../services/forum.service';
import { chatService } from '../services/chat.service';
import { UserProfileModal } from '../components/UserProfileModal';
import type { Thread, Comment } from '../types/forum.types';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function ForumThreadView() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [thread, setThread] = useState<Thread | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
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
      setEditContent(threadData.content);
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

  const handleUpdate = async () => {
    if (!id || !editContent.trim()) return;
    try {
      const updated = await forumService.updateThread(id, { content: editContent });
      setThread(updated);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteThread = async () => {
    if (!id || !window.confirm('Delete this entire thread and all comments?')) return;
    try {
      await forumService.deleteThread(id);
      navigate('/forum');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await forumService.deleteComment(commentId);
      setComments(prev => prev.filter(c => c._id !== commentId));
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

  const isAdmin = user?.role === 'admin';
  const isAuthor = user?._id === thread.author?._id;

  return (
    <div className="flex-1 w-full h-full flex flex-col items-center overflow-y-auto p-4 md:p-8 relative">
      <div className="max-w-3xl w-full">
        <Link to="/forum" className="inline-flex items-center gap-2 text-text-muted hover:text-primary transition-colors mb-6 text-sm font-semibold">
          <ArrowLeft size={16} /> Back to Boards
        </Link>
        
        {/* Thread Core Post */}
        <div className="p-6 md:p-8 bg-surface border border-glass-border rounded-3xl mb-8 relative overflow-hidden shadow-lg shadow-black/10">
          <div className="absolute top-0 right-0 p-8 text-surface-light pointer-events-none">
            <Heart size={120} className="opacity-10 transform translate-x-4 -translate-y-4" />
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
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
               <span className="text-text-muted text-[10px] md:text-sm">{formatDate(thread.createdAt)}</span>
            </div>

            {(isAuthor || isAdmin) && (
              <div className="flex gap-2 relative z-10">
                {!isEditing ? (
                  <>
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                    >
                      <Edit3 size={18} />
                    </button>
                    <button 
                      onClick={handleDeleteThread}
                      className="p-2 text-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={handleUpdate}
                      className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-all"
                    >
                      <Check size={18} />
                    </button>
                    <button 
                      onClick={() => { setIsEditing(false); setEditContent(thread.content); }}
                      className="p-2 text-text-muted hover:bg-surface-light rounded-lg transition-all"
                    >
                      <X size={18} />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          
          <h1 className="text-2xl md:text-3xl font-bold text-text-main mb-6 leading-tight">{thread.title}</h1>
          
          {isEditing ? (
            <textarea 
              autoFocus
              className="w-full bg-background border border-glass-border rounded-xl px-4 py-3 mb-6 text-text-main focus:outline-none focus:ring-1 focus:ring-primary min-h-[150px] relative z-10"
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
            />
          ) : (
            <p className="text-text-muted whitespace-pre-wrap leading-relaxed mb-8 text-base md:text-lg">{thread.content}</p>
          )}
          
          <div className="flex items-center gap-4 pt-4 border-t border-glass-border mt-auto">
            <Button variant="outline" onClick={handleUpvote} className="flex gap-2">
              <Heart size={16} /> Upvote ({thread.upvotes})
            </Button>
            <span className="px-2 py-1 rounded bg-surface-dark border border-glass-border text-[10px] uppercase font-bold text-text-muted">
              {thread.category}
            </span>
          </div>
        </div>

        {/* Comments Section */}
        <div className="mb-6">
          <h3 className="font-bold text-xl text-text-main mb-4">{comments.length} Comments</h3>
          <div className="flex flex-col gap-4">
            {comments.map((comment) => {
              const isCommentAuthor = user?._id === comment.author?._id;
              return (
                <div key={comment._id} className="p-5 bg-surface-dark border border-glass-border rounded-2xl group/comment">
                   <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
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
                        <span className="text-[10px] text-text-muted">{formatDate(comment.createdAt)}</span>
                     </div>
                     
                     {(isCommentAuthor || isAdmin) && (
                       <button 
                         onClick={() => handleDeleteComment(comment._id)}
                         className="p-1.5 text-text-muted hover:text-red-400 opacity-0 group-hover/comment:opacity-100 transition-all"
                       >
                         <Trash2 size={14} />
                       </button>
                     )}
                   </div>
                   <p className="text-sm text-text-muted whitespace-pre-wrap">{comment.content}</p>
                </div>
              );
            })}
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
             <Button type="submit" disabled={!newComment.trim()} className="h-[60px] flex items-center justify-center gap-2 px-6">
               <Send size={16} className="md:block hidden" /> Reply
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
