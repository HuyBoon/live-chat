import React from 'react';
import { cn } from '../../lib/utils';

export interface AvatarProps {
  src?: string;
  fallback: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline' | 'busy' | 'away';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ src, fallback, size = 'md', status, className }) => {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
    xl: "h-16 w-16 text-lg",
  };

  const statusColors = {
    online: "bg-emerald-500",
    offline: "bg-gray-500",
    busy: "bg-red-500",
    away: "bg-yellow-500",
  };

  return (
    <div className={cn("relative inline-block", className)}>
      <div className={cn(
        "relative flex shrink-0 overflow-hidden rounded-full border border-glass-border bg-surface-light",
        sizes[size]
      )}>
        {src ? (
          <img src={src} alt="avatar" className="aspect-square h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-medium uppercase text-text-main">
            {fallback.substring(0, 2)}
          </div>
        )}
      </div>
      
      {status && (
        <span className={cn(
          "absolute bottom-0 right-0 block rounded-full ring-2 ring-background",
          size === 'sm' ? "h-2 w-2" : size === 'md' ? "h-2.5 w-2.5" : "h-3 w-3",
          statusColors[status]
        )} />
      )}
    </div>
  );
};
