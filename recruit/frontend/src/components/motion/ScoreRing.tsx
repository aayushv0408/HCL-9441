import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ScoreRingProps {
  score: number;
  size?: number;
}

export function ScoreRing({ score, size = 64 }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeWidth = size >= 60 ? 6 : 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 24;
    const timer = setInterval(() => {
      frame++;
      setDisplayValue((clamped * frame) / totalFrames);
      if (frame >= totalFrames) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [clamped]);

  const strokeColor =
    clamped >= 75 ? '#34d399' : clamped >= 50 ? '#fbbf24' : '#fb7185';
  const textColor =
    clamped >= 75 ? 'text-emerald-300' : clamped >= 50 ? 'text-amber-300' : 'text-rose-300';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{ filter: `drop-shadow(0 0 8px ${strokeColor}88)` }}
        />
      </svg>
      <span className={`font-mono-tech absolute text-xs font-bold tabular-nums ${textColor}`}>
        {Math.round(displayValue)}%
      </span>
    </div>
  );
}
