import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, Edit3, Lock, Plus, Users } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { JobStatusBadge } from '../../components/StatusBadges';
import { GlowButton } from '../../components/ui21/GlowButton';
import { LiquidMetalButton } from '../../components/ui21/LiquidMetalButton';
import type { Job, JobStatus } from '../../types/job.types';
import { formatDate, formatNoticePeriod, formatSalary } from '../../utils/formatters';

export function HrDashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyJobId, setBusyJobId] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    jobApi
      .listMyJobs(0, 50)
      .then((res) => setJobs(res.content))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load your job postings')))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (jobId: number, status: JobStatus) => {
    setBusyJobId(jobId);
    try {
      const updated = await jobApi.updateStatus(jobId, status);
      setJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update job status'));
    } finally {
      setBusyJobId(null);
    }
  };

  const activeCount = jobs.filter((j) => j.jobStatus === 'ACTIVE').length;
  const closedCount = jobs.filter((j) => j.jobStatus === 'CLOSED').length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            RECRUITER COMMAND CENTER
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            <BlurText text="HR STUDIO" />
          </h1>
        </div>
        <Link to="/hr/jobs/new">
          <LiquidMetalButton label="Create Job Posting" icon={<Plus className="h-4 w-4" />} />
        </Link>
      </div>

      {/* Telemetry KPI Bento */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between font-mono-tech text-xs font-semibold text-zinc-400">
            <span>TOTAL OPENINGS</span>
            <Briefcase className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{jobs.length}</div>
        </SpotlightCard>
        <SpotlightCard
          className="border-emerald-400/25 p-5"
          spotlightColor="rgba(16, 185, 129, 0.2)"
        >
          <div className="flex items-center justify-between font-mono-tech text-xs font-semibold text-emerald-300">
            <span>ACTIVE ROLES</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{activeCount}</div>
        </SpotlightCard>
        <SpotlightCard
          className="border-amber-400/25 p-5"
          spotlightColor="rgba(245, 158, 11, 0.2)"
        >
          <div className="flex items-center justify-between font-mono-tech text-xs font-semibold text-amber-300">
            <span>CLOSED ROLES</span>
            <Lock className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{closedCount}</div>
        </SpotlightCard>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 font-mono-tech text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
      ) : jobs.length === 0 ? (
        <SpotlightCard className="p-10 text-center space-y-4">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-zinc-400">
            NO JOB POSTINGS CREATED YET.
          </p>
          <Link to="/hr/jobs/new" className="inline-block">
            <LiquidMetalButton label="Create First Job" icon={<Plus className="h-4 w-4" />} />
          </Link>
        </SpotlightCard>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <SpotlightCard key={job.id} interactive className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-5 py-3">
                <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
                  REQ #{String(job.id).padStart(3, '0')} • {job.location || 'REMOTE'} •{' '}
                  {job.employmentType || 'FULL_TIME'}
                </span>
                <JobStatusBadge status={job.jobStatus} />
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">{job.title}</h2>
                  <p className="mt-1 font-mono-tech text-xs text-zinc-400">
                    {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)} •{' '}
                    {formatNoticePeriod(job.maxNoticePeriodDays)} • CREATED {formatDate(job.createdAt)}
                  </p>
                </div>

                <SkillTags skills={job.requiredSkills} />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2.5">
                    <label
                      className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-400"
                      htmlFor={`status-${job.id}`}
                    >
                      STATUS:
                    </label>
                    <select
                      id={`status-${job.id}`}
                      value={job.jobStatus}
                      disabled={busyJobId === job.id}
                      onChange={(e) => handleStatusChange(job.id, e.target.value as JobStatus)}
                      className="rounded-lg border border-white/15 bg-[#0D1017] px-3 py-1.5 font-mono-tech text-xs font-semibold text-white transition focus:border-cyan-400/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="PAUSED">PAUSED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link to={`/hr/jobs/${job.id}/edit`}>
                      <GlowButton variant="violet" className="px-3.5 py-2 text-[11px]">
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </GlowButton>
                    </Link>
                    <Link to={`/hr/jobs/${job.id}/applicants`}>
                      <GlowButton variant="cyan" className="px-3.5 py-2 text-[11px]">
                        <Users className="h-3.5 w-3.5" />
                        Applicants &amp; AI Screen →
                      </GlowButton>
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
