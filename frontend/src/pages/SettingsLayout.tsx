import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, User, Info, CheckCircle, Loader2, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { profileService } from '../services/profile.service';
import { Button } from '../components/ui/Button';

export function SettingsLayout() {
  const { user, updateUser } = useAuth(); // We don't have a dedicated "refresh user" in context yet, but can update state
  const { pushPermission, requestPushPermission } = useNotifications();
  const [bio, setBio] = useState(user?.bio || '');
  const [status, setStatus] = useState(user?.status || 'online');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setSuccessMsg('');
    try {
      const updatedUser = await profileService.updateProfile({ bio, status });
      updateUser(updatedUser);
      setSuccessMsg('Profile updated successfully!');
    } catch (err) {
      console.error('Failed to update profile', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setSuccessMsg('');
    try {
      const updatedUser = await profileService.uploadAvatar(file);
      updateUser(updatedUser);
      setSuccessMsg('Avatar uploaded successfully!');
    } catch (err) {
      console.error('Failed to upload avatar', err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex-1 w-full h-full flex flex-col items-center overflow-y-auto p-8">
      <div className="max-w-2xl w-full">
        <header className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-text-main mb-2">My Profile Settings</h1>
          <p className="text-text-muted">Customize how others see you in the community</p>
        </header>

        <div className="space-y-8">
          {/* Avatar Section */}
          <section className="bg-surface border border-glass-border rounded-3xl p-8 relative overflow-hidden shadow-xl">
             <div className="flex flex-col md:flex-row items-center gap-8">
               <div className="relative group">
                 <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-tr from-primary to-accent border-4 border-surface shadow-2xl flex items-center justify-center text-white text-4xl font-bold uppercase">
                   {user?.avatar ? (
                     <img 
                       src={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${user.avatar}`} 
                       alt="Avatar" 
                       className="w-full h-full object-cover"
                     />
                   ) : (
                     user?.username.substring(0, 2)
                   )}
                 </div>
                 <label className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full cursor-pointer shadow-lg hover:bg-primary-hover transition-all">
                   {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Camera size={20} />}
                   <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} disabled={isUploading} />
                 </label>
               </div>
               
               <div className="flex-1 text-center md:text-left">
                 <h2 className="text-xl font-bold text-text-main mb-1">{user?.username}</h2>
                 <p className="text-sm text-text-muted mb-4">{user?.email}</p>
                 <p className="text-xs text-text-muted/60 leading-relaxed max-w-sm">
                   Images should be square, at least 256x256px, and under 5MB.
                 </p>
               </div>
             </div>
          </section>

          {/* Form Section */}
          <section className="bg-surface border border-glass-border rounded-3xl p-8 shadow-xl">
            <form onSubmit={handleProfileUpdate} className="space-y-6">
              {successMsg && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-500 text-sm flex items-center gap-3"
                >
                  <CheckCircle size={18} />
                  {successMsg}
                </motion.div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-text-muted flex items-center gap-2">
                  <User size={16} /> Status Message
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {['online', 'busy', 'away', 'offline'].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`py-2 px-3 rounded-xl border transition-all text-xs font-bold uppercase tracking-wider ${status === s ? 'bg-primary/20 border-primary text-primary' : 'bg-surface-light border-glass-border text-text-muted hover:border-text-muted'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-text-muted flex items-center gap-2">
                  <Info size={16} /> Bio
                </label>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-background border border-glass-border rounded-2xl px-4 py-3 text-text-main focus:outline-none focus:border-primary min-h-[120px] transition-colors"
                  placeholder="Tell the community about yourself..."
                />
              </div>

              <div className="pt-4">
                <Button 
                  type="submit" 
                  className="w-full" 
                  isLoading={isUpdating}
                  disabled={isUpdating || isUploading}
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </section>

          {/* Notifications Section */}
          <section className="bg-surface border border-glass-border rounded-3xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-text-main mb-2 flex items-center gap-2">
              <span className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center text-primary">
                <Settings size={18} />
              </span>
              System Notifications
            </h2>
            <p className="text-sm text-text-muted mb-6">
              Get notified when someone upvotes your thread or replies to your messages, even when you're in another tab.
            </p>

            <div className="flex items-center justify-between p-4 bg-background border border-glass-border rounded-2xl">
              <div>
                <p className="text-sm font-semibold text-text-main">Browser Push Notifications</p>
                <p className="text-xs text-text-muted mt-0.5">
                  {pushPermission === 'granted' ? 'Enabled for this device' : 
                   pushPermission === 'denied' ? 'Blocked by browser settings' : 'Enable for real-time alerts'}
                </p>
              </div>
              
              {pushPermission === 'default' ? (
                <Button variant="outline" size="sm" onClick={requestPushPermission}>
                  Enable Desktop
                </Button>
              ) : pushPermission === 'granted' ? (
                <div className="flex items-center gap-2 text-green-500 font-bold text-xs">
                  <CheckCircle size={16} /> ACTIVE
                </div>
              ) : (
                <div className="text-xs text-red-400 font-medium">DISABLED</div>
              )}
            </div>
          </section>
        </div>

      </div>
    </div>
  );
}
