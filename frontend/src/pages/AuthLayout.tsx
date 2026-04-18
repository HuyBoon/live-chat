import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex bg-background relative overflow-hidden">
      {/* Background Animated blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-primary rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob" />
      <div className="absolute top-0 -right-4 w-72 h-72 bg-accent rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20 animate-blob animation-delay-4000" />
      
      {/* Left side Graphic abstract */}
      <div className="hidden lg:flex flex-1 flex-col justify-center px-12 lg:px-24 z-10">
        <h1 className="text-5xl font-bold text-text-main mb-6 leading-tight">
          Connect in <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Real-Time.</span>
        </h1>
        <p className="text-lg text-text-muted max-w-md">
          A premium real-time chat architecture built for scale, performance, and beautiful user experience.
        </p>
      </div>

      {/* Right side Form Shell */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 z-10 w-full max-w-md mx-auto lg:mx-0">
        <div className="w-full bg-surface-light/40 backdrop-blur-xl border border-glass-border p-8 rounded-3xl shadow-2xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
