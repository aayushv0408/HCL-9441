import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Banknote, Briefcase, Clock, MapPin, Sparkles } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { ResumeUploadBox } from '../../components/ResumeUploadBox';
import { SkillTags } from '../../components/SkillTags';
import { ApplicationStatusBadge, JobStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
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
        <div className="h-64 animate-pulse border-2 border-[#111111] bg-[#EDE8DC]" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-10 space-y-4">
        <div className="border-2 border-[#111111] bg-[#FFE4DF] p-4 font-mono-tech text-xs font-bold text-[#B91C1C]">
          {error || 'Job not found'}
        </div>
        <Link to="/" className="swiss-btn inline-flex items-center gap-1.5 bg-[#FFFDF8] px-4 py-2 font-mono-tech text-xs font-bold uppercase">
          <ArrowLeft className="h-4 w-4" /> BACK TO JOBS
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold uppercase text-neutral-600 hover:text-[#111111]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> BACK TO ACTIVE SPECS
      </Link>

      <SpotlightCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#111111] px-6 py-3 text-white">
          <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#D4FF38]">
            JOB SPEC // #{String(job.id).padStart(3, '0')}
          </span>
          <JobStatusBadge status={job.jobStatus} />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
              <BlurText text={job.title} />
            </h1>
            <p className="mt-1 font-mono-tech text-xs text-neutral-600">
              RECRUITER: {job.recruiterName.toUpperCase()} • PUBLISHED {formatDate(job.createdAt)}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono-tech">
            <div className="border-2 border-[#111111] bg-[#F6F3EC] p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-neutral-500">
                <MapPin className="h-3.5 w-3.5 text-[#FF4D2E]" /> LOCATION
              </div>
              <div className="mt-1 text-xs font-bold text-[#111111]">{job.location || 'Remote'}</div>
            </div>
            <div className="border-2 border-[#111111] bg-[#D4FF38] p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-neutral-700">
                <Banknote className="h-3.5 w-3.5" /> COMPENSATION
              </div>
              <div className="mt-1 text-xs font-bold text-[#111111]">
                {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
              </div>
            </div>
            <div className="border-2 border-[#111111] bg-[#F6F3EC] p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-neutral-500">
                <Clock className="h-3.5 w-3.5 text-[#1E40AF]" /> NOTICE PERIOD
              </div>
              <div className="mt-1 text-xs font-bold text-[#111111]">{formatNoticePeriod(job.maxNoticePeriodDays)}</div>
            </div>
            <div className="border-2 border-[#111111] bg-[#F6F3EC] p-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-neutral-500">
                <Briefcase className="h-3.5 w-3.5" /> EXPERIENCE
              </div>
              <div className="mt-1 text-xs font-bold text-[#111111]">
                {job.experienceLevel || 'Flexible'}
                {job.minExperienceMonths != null ? ` (${job.minExperienceMonths}m+)` : ''}
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-neutral-500">
              REQUIRED SKILLS
            </h3>
            <SkillTags skills={job.requiredSkills} />
          </div>

          <div className="border-t-2 border-dashed border-[#111111]/40 pt-5">
            <h3 className="mb-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-neutral-500">
              ROLE DESCRIPTION
            </h3>
            <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-800">{job.description}</p>
          </div>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-6 sm:p-8">
        <div className="mb-4 flex items-center gap-2">
          <div className="border-2 border-[#111111] bg-[#D4FF38] p-1.5">
            <Sparkles className="h-4 w-4 text-[#111111]" />
          </div>
          <h2 className="font-display text-xl font-extrabold uppercase text-[#111111]">
            SUBMIT APPLICATION &amp; GET AI MATCH
          </h2>
        </div>

        {!user && (
          <div className="border-2 border-[#111111] bg-[#EDE8DC] p-4 font-mono-tech text-xs font-bold">
            PLEASE{' '}
            <Link to="/login" className="underline decoration-2 decoration-[#FF4D2E]">
              SIGN IN AS CANDIDATE
            </Link>{' '}
            TO UPLOAD YOUR RESUME.
          </div>
        )}

        {user?.role === 'HR' && (
          <div className="border-2 border-[#111111] bg-[#EDE8DC] p-4 font-mono-tech text-xs font-bold">
            SIGNED IN AS HR.{' '}
            <Link to={`/hr/jobs/${job.id}/applicants`} className="underline decoration-2 decoration-[#FF4D2E]">
              OPEN APPLICANT LEADERBOARD →
            </Link>
          </div>
        )}

        {user?.role === 'CANDIDATE' && job.jobStatus !== 'ACTIVE' && (
          <div className="border-2 border-[#111111] bg-[#FFE4DF] p-4 font-mono-tech text-xs font-bold text-[#B91C1C]">
            THIS ROLE IS CURRENTLY {job.jobStatus} AND NOT ACCEPTING APPLICATIONS.
          </div>
        )}

        {user?.role === 'CANDIDATE' && job.jobStatus === 'ACTIVE' && !applyResult && (
          <form onSubmit={handleApply} className="space-y-4">
            {applyError && (
              <div className="border-2 border-[#111111] bg-[#FFE4DF] px-4 py-3 font-mono-tech text-xs font-bold text-[#B91C1C]">
                {applyError}
              </div>
            )}
            <ResumeUploadBox files={files} onFilesSelected={setFiles} />
            <button
              type="submit"
              disabled={applying || files.length === 0}
              className="swiss-btn bg-[#111111] px-5 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#D4FF38] disabled:opacity-50 cursor-pointer"
            >
              {applying ? 'PARSING & EVALUATING...' : 'SUBMIT APPLICATION →'}
            </button>
          </form>
        )}

        {applyResult && (
          <div className="space-y-5">
            <div className="border-2 border-[#111111] bg-[#D4FF38] p-4 font-mono-tech text-xs font-bold text-[#111111]">
              APPLICATION RECORDED // STATUS: {applyResult.applicationStatus}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <MatchScoreBadge score={applyResult.matchScore} screeningStatus={applyResult.screeningStatus} />
              <ApplicationStatusBadge status={applyResult.applicationStatus} />
              <ScreeningStatusBadge status={applyResult.screeningStatus} />
            </div>

            {applyResult.screeningStatus === 'COMPLETED' ? (
              <div className="space-y-4">
                {applyResult.explanation && (
                  <p className="border-2 border-[#111111] bg-[#F6F3EC] p-4 text-sm text-neutral-800">
                    {applyResult.explanation}
                  </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="border-2 border-[#111111] bg-[#FFFDF8] p-4">
                    <div className="mb-2 font-mono-tech text-[11px] font-bold uppercase text-neutral-600">
                      MATCHED EVIDENCE
                    </div>
                    <SkillTags skills={applyResult.matchedSkills} variant="match" />
                  </div>
                  <div className="border-2 border-[#111111] bg-[#FFFDF8] p-4">
                    <div className="mb-2 font-mono-tech text-[11px] font-bold uppercase text-[#B91C1C]">
                      MISSING / GAP SKILLS
                    </div>
                    <SkillTags skills={applyResult.missingSkills} variant="miss" />
                  </div>
                </div>
                {applyResult.improvementTips.length > 0 && (
                  <div className="border-2 border-[#111111] bg-[#FFFDF8] p-4">
                    <div className="mb-2 font-mono-tech text-[11px] font-bold uppercase text-[#111111]">
                      IMPROVEMENT TIPS
                    </div>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-800">
                      {applyResult.improvementTips.map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="font-mono-tech text-xs text-neutral-700">
                QUEUED FOR HR AI ANALYSIS. TRACK PROGRESS IN{' '}
                <Link to="/candidate/applications" className="font-bold underline decoration-2 decoration-[#FF4D2E]">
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
