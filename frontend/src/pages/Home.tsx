import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { MessageSquare, Globe, Zap, Shield, ArrowRight, Code } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/ui/Avatar';

export function Home() {
  const containerRef = useRef(null);
  const { user, isAuthenticated } = useAuth();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div ref={containerRef} className="min-h-screen bg-mesh text-text-main overflow-x-hidden selection:bg-primary/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-glass-border bg-background/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-primary to-accent rounded-xl flex items-center justify-center shadow-lg transform -rotate-3 hover:rotate-0 transition-transform cursor-pointer">
              <MessageSquare size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">HB-Chat</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-text-muted hover:text-text-main transition-colors">Features</a>
            <NavLink to="/forum" className="text-sm font-medium text-text-muted hover:text-text-main transition-colors">Community</NavLink>
            <div className="h-4 w-[1px] bg-glass-border" />
            
            {isAuthenticated ? (
              <>
                <NavLink to="/settings">
                  <Avatar 
                    src={user?.avatar} 
                    fallback={user?.username || 'U'} 
                    size="sm" 
                    className="hover:ring-2 ring-primary/50 transition-all cursor-pointer"
                  />
                </NavLink>
                <NavLink to="/chat">
                  <Button className="text-sm rounded-full px-6 shadow-lg shadow-primary/20">Go to Chat</Button>
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/login">
                  <Button variant="ghost" className="text-sm">Sign In</Button>
                </NavLink>
                <NavLink to="/login">
                  <Button className="text-sm rounded-full px-6 shadow-lg shadow-primary/20">Get Started</Button>
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <motion.div style={{ y: y1, opacity }} className="absolute -z-10 top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary rounded-full filter blur-[120px] opacity-20 animate-pulse" />
          <div className="absolute top-40 right-10 w-96 h-96 bg-accent rounded-full filter blur-[120px] opacity-10 animate-pulse" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 px-4 py-2 border border-glass-border rounded-full bg-surface-light/30 backdrop-blur-md text-xs font-bold text-primary mb-8 tracking-wider uppercase"
        >
          <span className="flex h-2 w-2 rounded-full bg-primary animate-ping" />
          Now with Community Forums
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-5xl md:text-8xl font-black mb-8 leading-[1.1] tracking-tight text-white"
        >
          Connect Beyond <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary bg-300% animate-mesh">
            Every Horizon.
          </span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-lg md:text-xl text-text-muted max-w-2xl mb-12 leading-relaxed"
        >
          Experience the next generation of real-time communication. Seamless chat, 
          thread-based boards, and a stunning interface designed for modern communities.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 items-center"
        >
          <NavLink to={isAuthenticated ? "/chat" : "/login"}>
            <Button className="h-14 px-10 rounded-2xl text-lg gap-2 shadow-2xl shadow-primary/30 group">
              {isAuthenticated ? "Go to Chat" : "Get Started for Free"} <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Button>
          </NavLink>
          <Button variant="outline" className="h-14 px-10 rounded-2xl text-lg gap-2">
            <Code size={20} /> View on GitHub
          </Button>
        </motion.div>
      </section>

      {/* Feature Bento Grid */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-full md:h-[600px]">
          {/* Main Chat Card */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="md:col-span-8 bg-surface-light/10 border border-glass-border rounded-3xl p-10 flex flex-col justify-between overflow-hidden relative group"
          >
             <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 transition-transform group-hover:rotate-0">
               <MessageSquare size={300} />
             </div>
             <div>
               <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary mb-6">
                 <Zap size={24} />
               </div>
               <h3 className="text-3xl font-bold mb-4">Ultra-Fast Messaging</h3>
               <p className="text-text-muted max-w-md leading-relaxed text-lg">
                 Real-time sync powered by Socket.io and Redis. Experience zero-latency 
                 conversations across any device.
               </p>
             </div>
             <div className="flex gap-2">
                <div className="px-4 py-2 bg-glass-border rounded-full text-xs font-bold">SOCKET.IO</div>
                <div className="px-4 py-2 bg-glass-border rounded-full text-xs font-bold">REDIS</div>
                <div className="px-4 py-2 bg-glass-border rounded-full text-xs font-bold">NESTJS</div>
             </div>
          </motion.div>

          {/* Communities Card */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="md:col-span-4 bg-gradient-to-br from-accent/20 to-primary/5 border border-glass-border rounded-3xl p-10 flex flex-col justify-between"
          >
             <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent mb-6">
               <Globe size={24} />
             </div>
             <div>
               <h3 className="text-2xl font-bold mb-4">Board Systems</h3>
               <p className="text-text-muted leading-relaxed">
                 Public discussion boards for feature requests, ideas, and general talk.
               </p>
             </div>
             <NavLink to="/forum" className="text-accent flex items-center gap-2 font-bold group">
               Explore Boards <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
             </NavLink>
          </motion.div>

          {/* Security Card */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="md:col-span-4 bg-surface-light/10 border border-glass-border rounded-3xl p-10 flex flex-col justify-between"
          >
             <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center text-green-500 mb-6">
               <Shield size={24} />
             </div>
             <div>
               <h3 className="text-2xl font-bold mb-4">JWT Encrypted</h3>
               <p className="text-text-muted leading-relaxed">
                 Modern security standards using JSON Web Tokens and salted password hashing.
               </p>
             </div>
          </motion.div>

          {/* User Experience Card */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="md:col-span-8 bg-surface-dark/40 border border-glass-border rounded-3xl p-10 flex flex-col justify-center text-center"
          >
             <h3 className="text-4xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-text-main to-text-muted">
               Built for Communities. <br /> Designed for Humans.
             </h3>
             <p className="text-text-muted max-w-xl mx-auto leading-relaxed">
               Our glassmorphism design system ensures that every interaction feels premium and intuitive.
             </p>
          </motion.div>
        </div>
      </section>

      {/* Testimonials or Stats */}
      <section className="py-20 border-t border-glass-border relative">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          <div>
            <div className="text-4xl font-black text-white mb-2">99.9%</div>
            <div className="text-xs font-bold text-primary tracking-widest uppercase">Uptime</div>
          </div>
          <div>
            <div className="text-4xl font-black text-white mb-2">0ms</div>
            <div className="text-xs font-bold text-accent tracking-widest uppercase">Latency</div>
          </div>
          <div>
            <div className="text-4xl font-black text-white mb-2">24/7</div>
            <div className="text-xs font-bold text-green-500 tracking-widest uppercase">Availability</div>
          </div>
          <div>
            <div className="text-4xl font-black text-white mb-2">∞</div>
            <div className="text-xs font-bold text-purple-500 tracking-widest uppercase">Potential</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-glass-border text-center text-text-muted text-sm px-6">
        <p>© 2026 HB-Chat Architecture. Designed by NTT. All rights reserved.</p>
      </footer>
    </div>
  );
}
