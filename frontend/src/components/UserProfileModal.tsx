import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, ShieldCheck, Mail, Info } from 'lucide-react';
import { profileService } from '../services/profile.service';
import type { User } from '../types/auth.types';
import { Button } from './ui/Button';

interface UserProfileModalProps {
  userId: string | null;
  onClose: () => void;
  onStartChat?: (userId: string) => void;
}

export function UserProfileModal({ userId, onClose, onStartChat }: UserProfileModalProps) {
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      loadProfile(userId);
    }
  }, [userId]);

  const loadProfile = async (id: string) => {
    setLoading(true);
    try {
      const data = await profileService.getPublicProfile(id);
      setProfile(data);
    } catch (err) {
      console.error('Failed to load public profile', err);
    } finally {
      setLoading(false);
    }
  };

  if (!userId) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-surface border border-glass-border rounded-[2.5rem] shadow-2xl shadow-black/50 overflow-hidden"
        >
          {/* Header/Cover aspect */}
          <div className="h-28 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
          >
            <X size={20} />
          </button>

          <div className="px-8 pb-8 -mt-14">
            <div className="flex flex-col items-center text-center">
              <div className="w-28 h-28 rounded-full bg-surface border-4 border-surface shadow-xl flex items-center justify-center text-text-main text-4xl font-bold uppercase overflow-hidden mb-4">
                {profile?.avatar ? (
                  <img 
                    src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${profile.avatar}`} 
                    alt={profile.username} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profile?.username.substring(0, 2)
                )}
              </div>

              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold text-text-main">{profile?.username || 'Loading...'}</h2>
                <ShieldCheck size={20} className="text-primary" />
              </div>
              
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-primary text-xs font-bold uppercase tracking-wider mb-6">
                <span className={`w-2 h-2 rounded-full ${profile?.status === 'online' ? 'bg-green-500' : 'bg-text-muted'}`} />
                {profile?.status || 'Searching...'}
              </div>

              {loading ? (
                <div className="py-10 flex justify-center w-full">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  <div className="w-full space-y-4 text-left border-t border-glass-border pt-6 mb-8">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-text-muted tracking-widest flex items-center gap-1.5">
                        <Info size={12} /> About Me
                      </label>
                      <p className="text-text-main text-sm leading-relaxed">
                        {profile?.bio || 'This user describes themselves through their silence.'}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-text-muted tracking-widest flex items-center gap-1.5">
                        <Mail size={12} /> Contact
                      </label>
                      <p className="text-text-main text-sm italic opacity-50">
                        Email hidden for privacy
                      </p>
                    </div>
                  </div>

                  <div className="w-full grid grid-cols-2 gap-3">
                    <Button variant="ghost" onClick={onClose} className="rounded-2xl">Close</Button>
                    <Button 
                      onClick={() => {
                        if (profile && onStartChat) onStartChat(profile._id);
                      }}
                      className="rounded-2xl gap-2 shadow-lg shadow-primary/20"
                    >
                      <MessageSquare size={18} /> Chat
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
