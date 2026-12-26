import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Cpu, Lock, Mail, Send, Trophy } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { ResumeUploadBox } from '../../components/ResumeUploadBox';
import { ApplicationStatusBadge, JobStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
import { AnimatedSparkIcon, AnimatedUploadIcon } from '../../components/ui21/AnimatedIcons';
import { DynamicActionBar } from '../../components/ui21/DynamicActionBar';
import { GlowButton } from '../../components/ui21/GlowButton';
import { LiquidMetalButton } from '../../components/ui21/LiquidMetalButton';
import type { Job } from '../../types/job.types';
import type {
  ApplicationStatus,
  BatchScreeningResponse,
  BulkEmailResponse,
  EmailDeliveryStatus,
  EmailLogItem,
  EmailTargetCategory,
  ScreeningResultDto,
} from '../../types/screening.types';
import { formatDate } from '../../utils/formatters';

const inputCls =
  'w-full rounded-xl border border-white/15 bg-[#0B0E15]/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-cyan-400/60 focus:bg-[#101521] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60';

const EMAIL_CATEGORIES: Array<{ key: EmailTargetCategory; label: string; hint: string }> = [
  { key: 'ALL', label: 'All Categories', hint: 'Sends tailored template matching each applicant status' },
  { key: 'SHORTLISTED', label: 'Shortlisted', hint: 'Interview / next-stage invitation email' },
  { key: 'APPLIED', label: 'Unshortlisted', hint: 'Active review status update for APPLIED candidates' },
  { key: 'ON_HOLD', label: 'On Hold', hint: 'Waitlist & status hold update' },
  { key: 'REJECTED', label: 'Rejected', hint: 'Respectful closure update' },
];

function deliveryBadgeClass(status: EmailDeliveryStatus): string {
  switch (status) {
    case 'SENT':
      return 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200';
    case 'SIMULATED':
      return 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200';
    case 'SKIPPED':
      return 'border-amber-400/40 bg-amber-500/15 text-amber-200';
    case 'FAILED':
      return 'border-rose-400/40 bg-rose-500/15 text-rose-200';
  }
}

export function JobApplicantsPage() {
  const { jobId } = useParams();
  const numericJobId = Number(jobId);

  const [job, setJob] = useState<Job | null>(null);
  const [candidates, setCandidates] = useState<ScreeningResultDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [batchReport, setBatchReport] = useState<BatchScreeningResponse | null>(null);
  const [analyzingPending, setAnalyzingPending] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [emailCategory, setEmailCategory] = useState<EmailTargetCategory>('ALL');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [sendingEmails, setSendingEmails] = useState(false);
  const [emailReport, setEmailReport] = useState<BulkEmailResponse | null>(null);
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [showLogs, setShowLogs] = useState(false);

  const loadData = async () => {
    if (!numericJobId) return;
    setLoading(true);
    setError(null);
    try {
      const jobData = await jobApi.getById(numericJobId);
      setJob(jobData);
      const candPage = await screeningApi.getJobCandidates(numericJobId, 0, 100);
      setCandidates(candPage.content);
      try {
        const logs = await screeningApi.getJobEmailLogs(numericJobId);
        setEmailLogs(logs);
      } catch {
        setEmailLogs([]);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load applicants'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [numericJobId]);

  const handleCloseJob = async () => {
    if (!job) return;
    try {
      const updated = await jobApi.updateStatus(job.id, 'CLOSED');
      setJob(updated);
      setInfoMsg('Job registration closed. You can now analyze any pending resumes.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to close job'));
    }
  };

  const handleBatchUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (batchFiles.length === 0) return;
    setUploadingBatch(true);
    setError(null);
    setBatchReport(null);
    try {
      const report = await screeningApi.batchScreen(numericJobId, batchFiles);
      setBatchReport(report);
      setBatchFiles([]);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Batch screening failed'));
    } finally {
      setUploadingBatch(false);
    }
  };

  const handleAnalyzePending = async () => {
    setAnalyzingPending(true);
    setError(null);
    setInfoMsg(null);
    try {
      const report = await screeningApi.analyzePending(numericJobId);
      setBatchReport(report);
      setInfoMsg(
        `Analyzed ${report.totalFiles} pending/failed resume(s): ${report.succeeded} succeeded, ${report.failed} failed.`
      );
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to analyze pending resumes'));
    } finally {
      setAnalyzingPending(false);
    }
  };

  const handleQuickStatus = async (resultId: number, status: ApplicationStatus) => {
    setBusyId(resultId);
    setError(null);
    try {
      const updated = await screeningApi.updateStatus(resultId, status);
      setCandidates((prev) => prev.map((c) => (c.id === resultId ? updated : c)));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update status'));
    } finally {
      setBusyId(null);
    }
  };

  const categoryCount = (key: EmailTargetCategory): number => {
    if (key === 'ALL') return candidates.length;
    return candidates.filter((c) => c.applicationStatus === key).length;
  };

  const handleSendCategoryEmails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingEmails(true);
    setError(null);
    setEmailReport(null);
    try {
      const report = await screeningApi.sendJobNotifications(
        numericJobId,
        emailCategory,
        emailSubject,
        emailMessage
      );
      setEmailReport(report);
      setEmailSubject('');
      setEmailMessage('');
      const logs = await screeningApi.getJobEmailLogs(numericJobId);
      setEmailLogs(logs);
      setShowLogs(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to dispatch notification emails'));
    } finally {
      setSendingEmails(false);
    }
  };

  const pendingCount = candidates.filter(
    (c) => c.screeningStatus === 'PENDING' || c.screeningStatus === 'FAILED'
  ).length;
  const targetCount = categoryCount(emailCategory);
  const selectedCategoryInfo = EMAIL_CATEGORIES.find((c) => c.key === emailCategory);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            APPLICANT TIMING TOWER // AI SCREENING
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            <BlurText text={job ? job.title : 'JOB APPLICANTS'} />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {job && <JobStatusBadge status={job.jobStatus} />}
          {job && job.jobStatus !== 'CLOSED' && (
            <GlowButton type="button" variant="rose" onClick={handleCloseJob}>
              <Lock className="h-3.5 w-3.5" />
              Close Registration
            </GlowButton>
          )}
          <Link to="/hr/dashboard">
            <GlowButton variant="violet" className="px-3.5 py-2 text-[11px]">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Studio
            </GlowButton>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 font-mono-tech text-xs text-rose-200">
          {error}
        </div>
      )}
      {infoMsg && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 font-mono-tech text-xs text-emerald-200">
          {infoMsg}
        </div>
      )}

      {/* 2-Column AI Screening Control Center */}
      <div className="grid gap-5 md:grid-cols-2">
        <SpotlightCard className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-2">
              <AnimatedUploadIcon className="h-4 w-4 text-cyan-300" />
            </div>
            <h3 className="font-display text-base font-bold uppercase text-white">
              Batch Upload Resumes (HR)
            </h3>
          </div>
          <form onSubmit={handleBatchUpload} className="space-y-4">
            <ResumeUploadBox
              multiple
              files={batchFiles}
              onFilesSelected={setBatchFiles}
              label="SELECT MULTIPLE PDF / DOCX RESUMES"
            />
            <GlowButton
              type="submit"
              variant="cyan"
              disabled={uploadingBatch || batchFiles.length === 0}
            >
              <AnimatedSparkIcon className="h-4 w-4" />
              {uploadingBatch ? 'Uploading & Screening...' : `Upload & Screen (${batchFiles.length})`}
            </GlowButton>
          </form>
        </SpotlightCard>

        <SpotlightCard className="p-6 space-y-4" spotlightColor="rgba(167, 139, 250, 0.22)">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-violet-400/30 bg-violet-400/10 p-2">
              <Cpu className="h-4 w-4 text-violet-300" />
            </div>
            <h3 className="font-display text-base font-bold uppercase text-white">
              Hybrid AI Queue
            </h3>
          </div>
          <p className="font-mono-tech text-xs text-zinc-300">
            PENDING OR FAILED RESUMES WAITING FOR GEMINI:{' '}
            <span className="ml-1 inline-flex items-center rounded-md border border-cyan-400/40 bg-cyan-400/15 px-2 py-0.5 font-bold text-cyan-200">
              {pendingCount}
            </span>
          </p>
          <div>
            <LiquidMetalButton
              type="button"
              disabled={analyzingPending || pendingCount === 0}
              onClick={handleAnalyzePending}
              label={
                analyzingPending
                  ? 'Analyzing with Gemini...'
                  : `Analyze Pending Resumes (${pendingCount})`
              }
              icon={<AnimatedSparkIcon className="h-4 w-4 text-cyan-300" />}
            />
          </div>

          {batchReport && (
            <div
              className={`rounded-xl border p-3.5 font-mono-tech text-xs ${
                batchReport.failed > 0
                  ? 'border-rose-400/40 bg-rose-500/10 text-rose-200'
                  : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
              }`}
            >
              <div className="font-semibold">
                BATCH SUMMARY: {batchReport.succeeded} SUCCEEDED / {batchReport.failed} FAILED (TOTAL{' '}
                {batchReport.totalFiles})
              </div>
              {batchReport.outcomes.filter((o) => !o.success && o.error).length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  {batchReport.outcomes
                    .filter((o) => !o.success && o.error)
                    .map((o, i) => (
                      <li key={`${o.fileName}-${i}`}>
                        <strong>{o.fileName}:</strong> {o.error}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* Category Email Notification Broadcast Center */}
      <SpotlightCard className="p-6 space-y-5" spotlightColor="rgba(34, 211, 238, 0.2)">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-2">
              <Mail className="h-4 w-4 text-cyan-300" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold uppercase text-white">
                Email Notification Broadcast
              </h3>
              <p className="text-xs text-zinc-400">
                Notify all applicants or target a specific hiring category (Shortlisted, Unshortlisted, On Hold, Rejected)
              </p>
            </div>
          </div>
          <GlowButton
            type="button"
            variant="violet"
            onClick={() => setShowLogs((v) => !v)}
            className="px-3 py-1.5 text-[11px]"
          >
            {showLogs ? 'Hide Dispatch Log' : `Dispatch Log (${emailLogs.length})`}
          </GlowButton>
        </div>

        <form onSubmit={handleSendCategoryEmails} className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {EMAIL_CATEGORIES.map((cat) => {
              const count = categoryCount(cat.key);
              const selected = emailCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setEmailCategory(cat.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono-tech text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${
                    selected
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.28)]'
                      : 'border-white/15 bg-white/[0.03] text-zinc-300 hover:border-white/30 hover:bg-white/[0.07]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] text-white">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedCategoryInfo && (
            <p className="font-mono-tech text-[11px] text-cyan-300/90">
              TEMPLATE MODE: {selectedCategoryInfo.hint}
            </p>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="bulk-email-subject"
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
              >
                Custom Subject (optional)
              </label>
              <input
                id="bulk-email-subject"
                className={inputCls}
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Leave blank to auto-use status-specific subject"
              />
            </div>

            <div>
              <label
                htmlFor="bulk-email-message"
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
              >
                Recruiter Note / Next Steps (optional)
              </label>
              <input
                id="bulk-email-message"
                className={inputCls}
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                placeholder="e.g. Technical interviews start Monday at 10 AM IST"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <GlowButton
              type="submit"
              variant="cyan"
              disabled={sendingEmails || targetCount === 0}
            >
              <Send className="h-3.5 w-3.5" />
              {sendingEmails
                ? 'Dispatching Emails...'
                : `Send Email to ${targetCount} Applicant${targetCount === 1 ? '' : 's'}`}
            </GlowButton>
          </div>
        </form>

        {emailReport && (
          <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-3.5 font-mono-tech text-xs text-cyan-100">
            DISPATCH SUMMARY ({emailReport.targetCategory}): {emailReport.sent} SENT •{' '}
            {emailReport.simulated} SIMULATED • {emailReport.skipped} SKIPPED (NO EMAIL) •{' '}
            {emailReport.failed} FAILED (TOTAL {emailReport.totalMatched})
          </div>
        )}

        {showLogs && (
          <div className="border-t border-white/10 pt-4">
            <h4 className="mb-3 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              RECENT EMAIL DISPATCH LOG ({emailLogs.length})
            </h4>
            {emailLogs.length === 0 ? (
              <p className="font-mono-tech text-xs text-zinc-500">NO EMAILS DISPATCHED YET FOR THIS JOB.</p>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {emailLogs.map((logItem) => (
                  <div
                    key={logItem.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        {logItem.recipientName || 'Applicant'}{' '}
                        <span className="font-mono-tech text-[11px] text-zinc-400">
                          ({logItem.recipientEmail || 'No email on file'})
                        </span>
                      </div>
                      <div className="font-mono-tech text-[11px] text-zinc-400">
                        {logItem.category} • {logItem.subject}
                      </div>
                      {logItem.errorMessage && (
                        <div className="font-mono-tech text-[11px] text-amber-300">{logItem.errorMessage}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${deliveryBadgeClass(
                          logItem.deliveryStatus
                        )}`}
                      >
                        {logItem.deliveryStatus}
                      </span>
                      <span className="font-mono-tech text-[10px] text-zinc-500">
                        {formatDate(logItem.sentAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </SpotlightCard>

      {/* Telemetry Leaderboard */}
      <SpotlightCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-5 py-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            <h2 className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              RANKED APPLICANT LEADERBOARD // {candidates.length} ENTRIES
            </h2>
          </div>
          <span className="font-mono-tech text-[10px] text-zinc-400">SORT: MATCH_SCORE DESC</span>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="h-32 animate-pulse rounded-xl bg-white/[0.04]" />
          ) : candidates.length === 0 ? (
            <p className="font-mono-tech text-xs uppercase text-zinc-400">
              NO APPLICANTS YET. CANDIDATES CAN APPLY ONLINE OR BATCH-UPLOAD RESUMES ABOVE.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3 pr-3">POS</th>
                    <th className="py-3 px-3">APPLICANT</th>
                    <th className="py-3 px-3">FILE</th>
                    <th className="py-3 px-3">FIT METER</th>
                    <th className="py-3 px-3">AI STATUS</th>
                    <th className="py-3 px-3">HIRING STATUS</th>
                    <th className="py-3 pl-3">DECISION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {candidates.map((c, idx) => (
                    <tr key={c.id} className="transition hover:bg-white/[0.03]">
                      <td className="py-4 pr-3">
                        <span
                          className={`inline-flex h-7 w-9 items-center justify-center rounded-lg border font-mono-tech text-xs font-bold ${
                            idx === 0
                              ? 'border-amber-400/50 bg-amber-400/20 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                              : idx === 1
                              ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-200'
                              : 'border-white/15 bg-white/5 text-zinc-300'
                          }`}
                        >
                          P{idx + 1}
                        </span>
                      </td>
                      <td className="py-4 px-3">
                        <div className="font-semibold text-white">{c.applicantName || 'Unnamed Applicant'}</div>
                        <div className="font-mono-tech text-[11px] text-zinc-400">
                          {c.applicantEmail || (c.candidateUserId ? 'Registered user' : 'HR imported')}
                        </div>
                      </td>
                      <td className="py-4 px-3 font-mono-tech text-xs text-zinc-300">{c.originalFileName}</td>
                      <td className="py-4 px-3">
                        <MatchScoreBadge score={c.matchScore} screeningStatus={c.screeningStatus} compact />
                      </td>
                      <td className="py-4 px-3">
                        <ScreeningStatusBadge status={c.screeningStatus} />
                        {c.screeningStatus === 'FAILED' && c.errorMessage && (
                          <div className="mt-1.5 max-w-xs font-mono-tech text-[11px] text-rose-300">
                            {c.errorMessage}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-3">
                        <ApplicationStatusBadge status={c.applicationStatus} />
                      </td>
                      <td className="py-4 pl-3">
                        <DynamicActionBar
                          resultId={c.id}
                          currentStatus={c.applicationStatus}
                          busy={busyId === c.id}
                          onStatusChange={(status) => handleQuickStatus(c.id, status)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SpotlightCard>
    </div>
  );
}
