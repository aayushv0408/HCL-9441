import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ScoreRingProps {
  score: number;
  size?: number;
}

export function ScoreRing({ score, size = 60 }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const segments = 10;
  const activeSegments = Math.round((clamped / 100) * segments);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 20;
    const timer = setInterval(() => {
      frame++;
      setDisplayValue((clamped * frame) / totalFrames);
      if (frame >= totalFrames) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [clamped]);

  const fillBg =
    clamped >= 75 ? 'bg-[#D4FF38]' : clamped >= 50 ? 'bg-[#FBBF24]' : 'bg-[#FF4D2E]';
  const compact = size < 55;

  return (
    <div className="inline-flex flex-col gap-1 border-2 border-[#111111] bg-[#FFFDF8] px-2.5 py-1.5 shadow-[2px_2px_0px_#111111]">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-neutral-500">
          FIT
        </span>
        <span className={`font-mono-tech font-bold tabular-nums text-[#111111] ${compact ? 'text-xs' : 'text-sm'}`}>
          {Math.round(displayValue)}%
        </span>
      </div>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: segments }).map((_, i) => {
          const filled = i < activeSegments;
          return (
            <motion.span
              key={i}
              initial={{ scaleY: 0.2, opacity: 0.3 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ delay: i * 0.035, duration: 0.2 }}
              className={`block border border-[#111111] ${compact ? 'h-2.5 w-1.5' : 'h-3 w-2'} ${
                filled ? fillBg : 'bg-[#EDE8DC]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
