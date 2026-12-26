import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  interactive?: boolean;
}

export function SpotlightCard({
  children,
  className = '',
  interactive = false,
}: SpotlightCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`swiss-card ${interactive ? 'swiss-card-hover' : ''} rounded-none ${className}`}
    >
      {children}
    </motion.div>
  );
}
