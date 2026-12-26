import { motion, useReducedMotion } from 'framer-motion';

interface BlurTextProps {
  text: string;
  className?: string;
  delayStep?: number;
}

export function BlurText({ text, className = '', delayStep = 0.045 }: BlurTextProps) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden pb-1">
          <motion.span
            initial={{ y: 14, opacity: 0, filter: 'blur(8px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            transition={{
              duration: 0.45,
              delay: idx * delayStep,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
