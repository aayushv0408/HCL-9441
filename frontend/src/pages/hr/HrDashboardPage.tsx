import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, Edit3, Lock, Plus, Users } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { JobStatusBadge } from '../../components/StatusBadges';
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
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#FF4D2E]">
            RECRUITER COMMAND CENTER
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
            <BlurText text="HR STUDIO" />
          </h1>
        </div>
        <Link
          to="/hr/jobs/new"
          className="swiss-btn inline-flex items-center gap-1.5 bg-[#D4FF38] px-4 py-2.5 font-mono-tech text-xs font-bold uppercase text-[#111111]"
        >
          <Plus className="h-4 w-4" />
          CREATE JOB POSTING
        </Link>
      </div>

      {/* Telemetry KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SpotlightCard className="p-4">
          <div className="flex items-center justify-between font-mono-tech text-xs font-bold text-neutral-500">
            <span>TOTAL OPENINGS</span>
            <Briefcase className="h-4 w-4 text-[#111111]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[#111111]">{jobs.length}</div>
        </SpotlightCard>
        <SpotlightCard className="bg-[#D4FF38] p-4">
          <div className="flex items-center justify-between font-mono-tech text-xs font-bold text-[#111111]">
            <span>ACTIVE ROLES</span>
            <CheckCircle2 className="h-4 w-4 text-[#111111]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[#111111]">{activeCount}</div>
        </SpotlightCard>
        <SpotlightCard className="bg-[#111111] p-4 text-white">
          <div className="flex items-center justify-between font-mono-tech text-xs font-bold text-[#D4FF38]">
            <span>CLOSED ROLES</span>
            <Lock className="h-4 w-4 text-[#D4FF38]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white">{closedCount}</div>
        </SpotlightCard>
      </div>

      {error && (
        <div className="border-2 border-[#111111] bg-[#FFE4DF] px-4 py-3 font-mono-tech text-xs font-bold text-[#B91C1C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse border-2 border-[#111111] bg-[#EDE8DC]" />
      ) : jobs.length === 0 ? (
        <SpotlightCard className="p-8 text-center space-y-4">
          <p className="font-mono-tech text-xs font-bold uppercase text-neutral-700">
            NO JOB POSTINGS CREATED YET.
          </p>
          <Link
            to="/hr/jobs/new"
            className="swiss-btn inline-flex bg-[#D4FF38] px-4 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
          >
            CREATE FIRST JOB →
          </Link>
        </SpotlightCard>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <SpotlightCard key={job.id} interactive className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] bg-[#111111] px-5 py-2.5 text-white">
                <span className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#D4FF38]">
                  REQ #{String(job.id).padStart(3, '0')} • {job.location || 'REMOTE'} •{' '}
                  {job.employmentType || 'FULL_TIME'}
                </span>
                <JobStatusBadge status={job.jobStatus} />
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#111111]">{job.title}</h2>
                  <p className="mt-1 font-mono-tech text-xs text-neutral-600">
                    {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)} •{' '}
                    {formatNoticePeriod(job.maxNoticePeriodDays)} • CREATED {formatDate(job.createdAt)}
                  </p>
                </div>

                <SkillTags skills={job.requiredSkills} />

                <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#111111]/40 pt-4">
                  <div className="flex items-center gap-2">
                    <label className="font-mono-tech text-xs font-bold uppercase text-neutral-600" htmlFor={`status-${job.id}`}>
                      STATUS:
                    </label>
                    <select
                      id={`status-${job.id}`}
                      value={job.jobStatus}
                      disabled={busyJobId === job.id}
                      onChange={(e) => handleStatusChange(job.id, e.target.value as JobStatus)}
                      className="border-2 border-[#111111] bg-[#F6F3EC] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#111111] focus:outline-none"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="PAUSED">PAUSED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/hr/jobs/${job.id}/edit`}
                      className="swiss-btn inline-flex items-center gap-1.5 bg-[#FFFDF8] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      EDIT
                    </Link>
                    <Link
                      to={`/hr/jobs/${job.id}/applicants`}
                      className="swiss-btn inline-flex items-center gap-1.5 bg-[#D4FF38] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
                    >
                      <Users className="h-3.5 w-3.5" />
                      APPLICANTS &amp; AI SCREEN →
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
