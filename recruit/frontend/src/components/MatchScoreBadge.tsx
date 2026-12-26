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
      <span className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono-tech text-[11px] font-semibold text-zinc-400">
        [ -- % ]
      </span>
    );
  }

  return <ScoreRing score={score} size={compact ? 48 : 60} />;
}
