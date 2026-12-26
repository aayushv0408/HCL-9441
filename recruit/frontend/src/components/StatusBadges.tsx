import type { JobStatus } from '../types/job.types';
import type { ApplicationStatus, ScreeningStatus } from '../types/screening.types';

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, string> = {
    ACTIVE: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    DRAFT: 'border-zinc-500/35 bg-zinc-500/15 text-zinc-300',
    PAUSED: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
    CLOSED: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'ACTIVE'
            ? 'bg-emerald-400 animate-pulse'
            : status === 'PAUSED'
            ? 'bg-amber-400'
            : status === 'CLOSED'
            ? 'bg-rose-400'
            : 'bg-zinc-400'
        }`}
      />
      {status}
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    APPLIED: 'border-cyan-400/35 bg-cyan-500/15 text-cyan-300',
    SHORTLISTED: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    ON_HOLD: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
    REJECTED: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>
      {status}
    </span>
  );
}

export function ScreeningStatusBadge({ status }: { status: ScreeningStatus }) {
  const styles: Record<ScreeningStatus, string> = {
    COMPLETED: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    PENDING: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
    PROCESSING: 'border-violet-400/35 bg-violet-500/15 text-violet-300',
    FAILED: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>
      AI:{status}
    </span>
  );
}
