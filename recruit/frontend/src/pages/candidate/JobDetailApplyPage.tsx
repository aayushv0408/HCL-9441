import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Banknote, Briefcase, Clock, MapPin } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { ResumeUploadBox } from '../../components/ResumeUploadBox';
import { SkillTags } from '../../components/SkillTags';
import { ApplicationStatusBadge, JobStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
import { AnimatedCheckPulse, AnimatedSparkIcon } from '../../components/ui21/AnimatedIcons';
import { GlowButton } from '../../components/ui21/GlowButton';
import { LiquidMetalButton } from '../../components/ui21/LiquidMetalButton';
import { useAuth } from '../../context/AuthContext';
import type { Job } from '../../types/job.types';
import type { ScreeningResultDto } from '../../types/screening.types';
import { formatDate, formatNoticePeriod, formatSalary } from '../../utils/formatters';

export function JobDetailApplyPage() {
  const { jobId } = useParams();
  const numericJobId = Number(jobId);
  const { user } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applyResult, setApplyResult] = useState<ScreeningResultDto | null>(null);

  useEffect(() => {
    if (!numericJobId) return;
    setLoading(true);
    setError(null);
    jobApi
      .getById(numericJobId)
      .then(setJob)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load job details')))
      .finally(() => setLoading(false));
  }, [numericJobId]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) {
      setApplyError('Please select a PDF or DOCX resume first.');
      return;
    }
    setApplyError(null);
    setApplying(true);
    try {
      const result = await screeningApi.applyToJob(numericJobId, files[0]);
      setApplyResult(result);
    } catch (err) {
      setApplyError(extractErrorMessage(err, 'Application failed'));
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-10 space-y-4">
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-4 font-mono-tech text-xs text-rose-200">
          {error || 'Job not found'}
        </div>
        <Link to="/">
          <GlowButton variant="cyan">
            <ArrowLeft className="h-4 w-4" /> Back to Jobs
          </GlowButton>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-zinc-400 transition hover:text-cyan-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> BACK TO ACTIVE SPECS
      </Link>

      <SpotlightCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-6 py-3">
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
            JOB SPEC // #{String(job.id).padStart(3, '0')}
          </span>
          <JobStatusBadge status={job.jobStatus} />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              <BlurText text={job.title} />
            </h1>
            <p className="mt-1.5 font-mono-tech text-xs text-zinc-400">
              RECRUITER: {job.recruiterName.toUpperCase()} • PUBLISHED {formatDate(job.createdAt)}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono-tech">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" /> LOCATION
              </div>
              <div className="mt-1.5 text-xs font-semibold text-white">{job.location || 'Remote'}</div>
            </div>
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-emerald-300">
                <Banknote className="h-3.5 w-3.5" /> COMPENSATION
              </div>
              <div className="mt-1.5 text-xs font-semibold text-white">
                {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
              </div>
            </div>
            <div className="rounded-xl border border-violet-400/25 bg-violet-400/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-violet-300">
                <Clock className="h-3.5 w-3.5" /> NOTICE PERIOD
              </div>
              <div className="mt-1.5 text-xs font-semibold text-white">{formatNoticePeriod(job.maxNoticePeriodDays)}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-zinc-400">
                <Briefcase className="h-3.5 w-3.5 text-amber-400" /> EXPERIENCE
              </div>
              <div className="mt-1.5 text-xs font-semibold text-white">
                {job.experienceLevel || 'Flexible'}
                {job.minExperienceMonths != null ? ` (${job.minExperienceMonths}m+)` : ''}
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              REQUIRED SKILLS
            </h3>
            <SkillTags skills={job.requiredSkills} />
          </div>

          <div className="border-t border-white/10 pt-5">
            <h3 className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              ROLE DESCRIPTION
            </h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">{job.description}</p>
          </div>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-2">
            <AnimatedSparkIcon className="h-4 w-4 text-cyan-300" />
          </div>
          <h2 className="font-display text-xl font-bold text-white">
            SUBMIT APPLICATION &amp; GET AI MATCH
          </h2>
        </div>

        {!user && (
          <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4 font-mono-tech text-xs text-zinc-300">
            PLEASE{' '}
            <Link to="/login" className="font-semibold text-cyan-300 underline decoration-cyan-400/50 underline-offset-4">
              SIGN IN AS CANDIDATE
            </Link>{' '}
            TO UPLOAD YOUR RESUME.
          </div>
        )}

        {user?.role === 'HR' && (
          <div className="rounded-xl border border-violet-400/30 bg-violet-500/10 p-4 font-mono-tech text-xs text-violet-200">
            SIGNED IN AS HR.{' '}
            <Link to={`/hr/jobs/${job.id}/applicants`} className="font-semibold text-cyan-300 underline underline-offset-4">
              OPEN APPLICANT LEADERBOARD →
            </Link>
          </div>
        )}

        {user?.role === 'CANDIDATE' && job.jobStatus !== 'ACTIVE' && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-4 font-mono-tech text-xs text-rose-200">
            THIS ROLE IS CURRENTLY {job.jobStatus} AND NOT ACCEPTING APPLICATIONS.
          </div>
        )}

        {user?.role === 'CANDIDATE' && job.jobStatus === 'ACTIVE' && !applyResult && (
          <form onSubmit={handleApply} className="space-y-4">
            {applyError && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 font-mono-tech text-xs text-rose-200">
                {applyError}
              </div>
            )}
            <ResumeUploadBox files={files} onFilesSelected={setFiles} />
            <LiquidMetalButton
              type="submit"
              disabled={applying || files.length === 0}
              label={applying ? 'Parsing & Evaluating...' : 'Submit Application'}
              icon={<ArrowRight className="h-4 w-4" />}
            />
          </form>
        )}

        {applyResult && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 font-mono-tech text-xs font-semibold text-emerald-200">
              <span className="inline-flex items-center gap-2.5">
                <AnimatedCheckPulse className="h-4 w-4 text-emerald-300" />
                APPLICATION RECORDED // STATUS: {applyResult.applicationStatus}
              </span>
              <span className="rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] text-cyan-200">
                CONFIRMATION EMAIL QUEUED{applyResult.applicantEmail ? ` → ${applyResult.applicantEmail}` : ''}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <MatchScoreBadge score={applyResult.matchScore} screeningStatus={applyResult.screeningStatus} />
              <ApplicationStatusBadge status={applyResult.applicationStatus} />
              <ScreeningStatusBadge status={applyResult.screeningStatus} />
            </div>

            {applyResult.screeningStatus === 'COMPLETED' ? (
              <div className="space-y-4">
                {applyResult.explanation && (
                  <p className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-zinc-200">
                    {applyResult.explanation}
                  </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4">
                    <div className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase text-emerald-300">
                      MATCHED EVIDENCE
                    </div>
                    <SkillTags skills={applyResult.matchedSkills} variant="match" />
                  </div>
                  <div className="rounded-xl border border-rose-400/20 bg-rose-500/5 p-4">
                    <div className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase text-rose-300">
                      MISSING / GAP SKILLS
                    </div>
                    <SkillTags skills={applyResult.missingSkills} variant="miss" />
                  </div>
                </div>
                {applyResult.improvementTips.length > 0 && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="mb-2 font-mono-tech text-[11px] font-semibold uppercase text-cyan-300">
                      IMPROVEMENT TIPS
                    </div>
                    <ul className="list-disc space-y-1.5 pl-5 text-sm text-zinc-300">
                      {applyResult.improvementTips.map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="font-mono-tech text-xs text-zinc-400">
                QUEUED FOR HR AI ANALYSIS. TRACK PROGRESS IN{' '}
                <Link to="/candidate/applications" className="font-semibold text-cyan-300 underline underline-offset-4">
                  MY APPLICATIONS
                </Link>.
              </p>
            )}
          </div>
        )}
      </SpotlightCard>
    </div>
  );
}
