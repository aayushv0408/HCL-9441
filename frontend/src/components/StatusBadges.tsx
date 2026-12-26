import type { JobStatus } from '../types/job.types';
import type { ApplicationStatus, ScreeningStatus } from '../types/screening.types';

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, string> = {
    ACTIVE: 'bg-[#D4FF38] text-[#111111]',
    DRAFT: 'bg-[#EDE8DC] text-[#111111]',
    PAUSED: 'bg-[#FBBF24] text-[#111111]',
    CLOSED: 'bg-[#111111] text-white',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 border-2 border-[#111111] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>
      {status === 'ACTIVE' && <span className="h-1.5 w-1.5 bg-[#111111] animate-pulse" />}
      {status}
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    APPLIED: 'bg-[#FFFDF8] text-[#111111]',
    SHORTLISTED: 'bg-[#D4FF38] text-[#111111]',
    ON_HOLD: 'bg-[#FBBF24] text-[#111111]',
    REJECTED: 'bg-[#FF4D2E] text-white',
  };
  return (
    <span className={`inline-flex items-center border-2 border-[#111111] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>
      {status}
    </span>
  );
}

export function ScreeningStatusBadge({ status }: { status: ScreeningStatus }) {
  const styles: Record<ScreeningStatus, string> = {
    COMPLETED: 'bg-[#111111] text-[#D4FF38]',
    PENDING: 'bg-[#FBBF24] text-[#111111]',
    PROCESSING: 'bg-[#1E40AF] text-white',
    FAILED: 'bg-[#FF4D2E] text-white',
  };
  return (
    <span className={`inline-flex items-center border-2 border-[#111111] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${styles[status]}`}>
      AI:{status}
    </span>
  );
}
