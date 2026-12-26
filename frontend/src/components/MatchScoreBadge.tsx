import type { ScreeningStatus } from '../types/screening.types';
import { ScoreRing } from './motion/ScoreRing';

interface MatchScoreBadgeProps {
  score: number | null;
  screeningStatus: ScreeningStatus;
  compact?: boolean;
}

export function MatchScoreBadge({ score, screeningStatus, compact = false }: MatchScoreBadgeProps) {
  if (screeningStatus !== 'COMPLETED' || score == null) {
    return (
      <span className="inline-flex items-center border-2 border-[#111111] bg-[#EDE8DC] px-2.5 py-1 font-mono-tech text-[11px] font-bold text-neutral-700">
        [ -- % ]
      </span>
    );
  }

  return <ScoreRing score={score} size={compact ? 48 : 60} />;
}
