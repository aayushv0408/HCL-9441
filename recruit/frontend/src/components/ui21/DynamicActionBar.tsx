import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, MoreHorizontal, Pause, RotateCcw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ApplicationStatus } from '../../types/screening.types';

interface DynamicActionBarProps {
  resultId: number;
  currentStatus: ApplicationStatus;
  busy: boolean;
  onStatusChange: (status: ApplicationStatus) => void;
}

/**
 * Morphing Dynamic Island / Expanding Action bar for HR candidate decisions.
 * Inspired by 21st.dev Morphing Dynamic Island & Expanding Action components.
 */
export function DynamicActionBar({
  resultId,
  currentStatus,
  busy,
  onStatusChange,
}: DynamicActionBarProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      layout
      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-zinc-950/90 p-1 backdrop-blur-xl shadow-lg"
    >
      {currentStatus !== 'SHORTLISTED' ? (
        <motion.button
          layout
          type="button"
          disabled={busy}
          onClick={() => onStatusChange('SHORTLISTED')}
          whileTap={{ scale: 0.94 }}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30 disabled:opacity-45 cursor-pointer"
        >
          <Check className="h-3 w-3" />
          Shortlist
        </motion.button>
      ) : (
        <motion.button
          layout
          type="button"
          disabled={busy}
          onClick={() => onStatusChange('APPLIED')}
          whileTap={{ scale: 0.94 }}
          className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-bold text-zinc-200 hover:bg-white/15 disabled:opacity-45 cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Unshortlist
        </motion.button>
      )}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="flex items-center gap-1 overflow-hidden"
          >
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatusChange('ON_HOLD')}
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/35 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 disabled:opacity-45 cursor-pointer"
            >
              <Pause className="h-3 w-3" />
              Hold
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatusChange('REJECTED')}
              className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 border border-rose-400/35 px-2.5 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-500/30 disabled:opacity-45 cursor-pointer"
            >
              <X className="h-3 w-3" />
              Reject
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label="Toggle more actions"
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      <Link
        to={`/hr/results/${resultId}`}
        className="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 border border-cyan-400/35 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/30"
      >
        <Eye className="h-3 w-3" />
        Review
      </Link>
    </motion.div>
  );
}
