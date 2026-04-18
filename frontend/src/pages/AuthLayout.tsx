import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-mesh relative overflow-hidden p-6">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full mix-blend-screen filter blur-[128px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full mix-blend-screen filter blur-[128px] animate-pulse animation-delay-2000" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-[440px] z-10"
      >
        <div className="bg-surface/40 backdrop-blur-2xl border border-glass-border p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
          {/* Subtle top light effect */}
          <div className="absolute top-0 inset-x-10 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          <Outlet />
        </div>
        
        <p className="text-center mt-8 text-text-muted text-xs font-medium tracking-wide">
          SECURE 256-BIT ENCRYPTED CONNECTION
        </p>
      </motion.div>
    </div>
  );
}
