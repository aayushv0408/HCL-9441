import type { ReactNode } from 'react';

export function ShinyText({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-block bg-[#D4FF38] px-1.5 py-0.5 text-[#111111] ${className}`}>
      {children}
    </span>
  );
}
