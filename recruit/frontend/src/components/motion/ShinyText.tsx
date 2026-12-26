import type { ReactNode } from 'react';

export function ShinyText({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`animate-shiny bg-gradient-to-r from-cyan-300 via-white to-violet-300 bg-clip-text text-transparent ${className}`}
    >
      {children}
    </span>
  );
}
