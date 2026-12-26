import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlowButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  variant?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';
  className?: string;
}

const GLOW_COLORS = {
  cyan: { edge: 'rgba(56, 189, 248, 0.75)', border: 'border-cyan-400/40', text: 'text-cyan-100' },
  emerald: { edge: 'rgba(52, 211, 153, 0.75)', border: 'border-emerald-400/40', text: 'text-emerald-100' },
  amber: { edge: 'rgba(251, 191, 36, 0.75)', border: 'border-amber-400/40', text: 'text-amber-100' },
  rose: { edge: 'rgba(251, 113, 133, 0.75)', border: 'border-rose-400/40', text: 'text-rose-100' },
  violet: { edge: 'rgba(167, 139, 250, 0.75)', border: 'border-violet-400/40', text: 'text-violet-100' },
};

/**
 * Inspired by 21st.dev Glow Button & Cursor Edge Glow Button.
 */
export function GlowButton({
  children,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'cyan',
  className = '',
}: GlowButtonProps) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);
  const theme = GLOW_COLORS[variant];

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border ${theme.border} bg-zinc-950/90 px-4 py-2 text-xs font-semibold ${theme.text} shadow-[0_0_20px_rgba(0,0,0,0.5)] transition disabled:opacity-45 cursor-pointer ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-200"
        style={{
          opacity: hovered && !disabled ? 1 : 0,
          background: `radial-gradient(120px circle at ${pos.x}px ${pos.y}px, ${theme.edge}, transparent 70%)`,
          mixBlendMode: 'screen',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </motion.button>
  );
}
