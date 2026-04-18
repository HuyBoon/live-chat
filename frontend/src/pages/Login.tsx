import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, ArrowRight, AlertCircle, Mail, User, Lock, RotateCcw } from 'lucide-react';
import axios from 'axios';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username || !password || (!isLogin && !email)) {
      setError('Please fill in all required fields');
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    
    try {
      if (isLogin) {
        await login({ username, password });
      } else {
        await register({ username, email, password });
      }
    } catch (err: unknown) {
      let msg = 'Authentication failed';
      if (axios.isAxiosError(err)) {
        msg = err.response?.data?.message || err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative">
      <motion.div 
        layout
        className="flex flex-col items-center mb-10"
      >
        <motion.div 
          layout
          className="w-16 h-16 bg-gradient-to-tr from-primary to-accent rounded-2xl flex items-center justify-center shadow-xl mb-6 relative group cursor-pointer"
        >
          <div className="absolute inset-0 bg-primary blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
          <MessageSquare size={32} className="text-white relative z-10" />
        </motion.div>
        
        <motion.h2 layout className="text-3xl font-black text-white tracking-tight text-center">
          {isLogin ? 'Sign in to HB-Chat' : 'Join the Community'}
        </motion.h2>
        <motion.p layout className="text-text-muted text-sm mt-2 text-center">
          {isLogin ? 'Welcome back! Please enter your details.' : 'Start your real-time journey with us today.'}
        </motion.p>
      </motion.div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-start gap-3"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p className="font-medium">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <motion.div layout>
          <Input 
            label="Username" 
            placeholder="Username" 
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            icon={<User size={18} />}
          />
        </motion.div>

        {!isLogin && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            layout
          >
            <Input 
              type="email" 
              label="Email" 
              placeholder="you@example.com" 
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail size={18} />}
            />
          </motion.div>
        )}

        <motion.div layout>
          <Input 
            type="password" 
            label="Password" 
            placeholder="••••••••" 
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock size={18} />}
          />
        </motion.div>

        {!isLogin && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            layout
          >
            <Input 
              type="password" 
              label="Confirm Password" 
              placeholder="••••••••" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<RotateCcw size={18} />}
            />
          </motion.div>
        )}


        <motion.div layout className="pt-4">
          <Button 
            type="submit" 
            isLoading={isSubmitting} 
            className="w-full h-14 rounded-2xl flex items-center justify-center gap-3 group text-lg font-bold shadow-lg shadow-primary/20"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
            {!isSubmitting && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
          </Button>
        </motion.div>
      </form>

      <motion.div layout className="mt-8 pt-8 border-t border-glass-border text-center">
        <button 
          onClick={() => { setIsLogin(!isLogin); setError(''); }} 
          disabled={isSubmitting}
          className="text-sm font-semibold text-text-muted hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
        >
          {isLogin ? "Don't have an account? Sign up for free" : 'Already part of the community? Sign in'}
        </button>
      </motion.div>
    </div>
  );
}
