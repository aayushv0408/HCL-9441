import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, History, Mail, Send } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { ApplicationStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
import {
  AnimatedCheckPulse,
  AnimatedCopyIcon,
  AnimatedSparkIcon,
} from '../../components/ui21/AnimatedIcons';
import { GlowButton } from '../../components/ui21/GlowButton';
import { LiquidMetalButton } from '../../components/ui21/LiquidMetalButton';
import type {
  ApplicationStatus,
  EmailDeliveryStatus,
  EmailLogItem,
  ScreeningResultDto,
  StatusHistoryItem,
} from '../../types/screening.types';
import { formatDate } from '../../utils/formatters';

const inputCls =
  'w-full rounded-xl border border-white/15 bg-[#0B0E15]/80 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition focus:border-cyan-400/60 focus:bg-[#101521] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60';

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

export function CandidateReviewPage() {
  const { resultId } = useParams();
  const numericResultId = Number(resultId);

  const [result, setResult] = useState<ScreeningResultDto | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [history, setHistory] = useState<StatusHistoryItem[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [genQuestions, setGenQuestions] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>('APPLIED');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailNote, setEmailNote] = useState('');
  const [emailBanner, setEmailBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    if (!numericResultId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await screeningApi.getResultById(numericResultId);
      setResult(data);
      setSelectedStatus(data.applicationStatus);
      setQuestions(data.interviewQuestions || []);
      try {
        const hist = await screeningApi.getStatusHistory(numericResultId);
        setHistory(hist);
      } catch {
        setHistory([]);
      }
      try {
        const logs = await screeningApi.getResultEmailLogs(numericResultId);
        setEmailLogs(logs);
      } catch {
        setEmailLogs([]);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load screening result'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [numericResultId]);

  const handleGenerateQuestions = async () => {
    setGenQuestions(true);
    setError(null);
    try {
      const qs = await screeningApi.getInterviewQuestions(numericResultId);
      setQuestions(qs);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to generate interview questions'));
    } finally {
      setGenQuestions(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!result) return;
    setDownloading(true);
    setError(null);
    try {
      await screeningApi.downloadResume(result.id, result.originalFileName);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to download resume'));
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyQuestion = (q: string, idx: number) => {
    navigator.clipboard?.writeText(q);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStatus(true);
    setError(null);
    try {
      const updated = await screeningApi.updateStatus(numericResultId, selectedStatus, note);
      setResult(updated);
      setNote('');
      const hist = await screeningApi.getStatusHistory(numericResultId);
      setHistory(hist);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update status'));
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSendSingleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingEmail(true);
    setError(null);
    setEmailBanner(null);
    try {
      const logEntry = await screeningApi.sendCandidateNotification(
        numericResultId,
        emailSubject,
        emailNote
      );
      setEmailBanner(
        `Notification ${logEntry.deliveryStatus}: ${logEntry.category} → ${
          logEntry.recipientEmail || 'No email on file'
        }`
      );
      setEmailSubject('');
      setEmailNote('');
      const logs = await screeningApi.getResultEmailLogs(numericResultId);
      setEmailLogs(logs);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to send email notification'));
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10 space-y-4">
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-4 font-mono-tech text-xs text-rose-200">
          {error || 'Result not found'}
        </div>
        <Link to="/hr/dashboard">
          <GlowButton variant="violet">Back to Studio</GlowButton>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            CANDIDATE DOSSIER // #{String(result.id).padStart(4, '0')}
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            <BlurText text={result.applicantName || 'APPLICANT REVIEW'} />
          </h1>
          <p className="mt-1 font-mono-tech text-xs text-zinc-400">
            {result.jobTitle} • {result.originalFileName} • {result.applicantEmail || 'NO EMAIL'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <LiquidMetalButton
            type="button"
            disabled={downloading}
            onClick={handleDownloadResume}
            label={downloading ? 'Downloading...' : 'Download Resume'}
            icon={<Download className="h-4 w-4" />}
          />
          <Link to={`/hr/jobs/${result.jobId}/applicants`}>
            <GlowButton variant="violet" className="px-3.5 py-2 text-[11px]">
              <ArrowLeft className="h-3.5 w-3.5" />
              Leaderboard
            </GlowButton>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 font-mono-tech text-xs text-rose-200">
          {error}
        </div>
      )}

      <SpotlightCard className="p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <MatchScoreBadge score={result.matchScore} screeningStatus={result.screeningStatus} />
          <ApplicationStatusBadge status={result.applicationStatus} />
          <ScreeningStatusBadge status={result.screeningStatus} />
        </div>

        {result.screeningStatus === 'FAILED' && result.errorMessage && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-3.5 font-mono-tech text-xs text-rose-200">
            AI SCREENING FAILED: {result.errorMessage}
          </div>
        )}

        {result.explanation && (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="mb-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
              AI EVALUATION SUMMARY
            </h3>
            <p className="text-sm leading-relaxed text-zinc-200">{result.explanation}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4">
            <h3 className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              MATCHED SKILLS
            </h3>
            <SkillTags skills={result.matchedSkills} variant="match" />
          </div>
          <div className="rounded-xl border border-rose-400/20 bg-rose-500/5 p-4">
            <h3 className="mb-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-rose-300">
              MISSING SKILLS
            </h3>
            <SkillTags skills={result.missingSkills} variant="miss" />
          </div>
        </div>
      </SpotlightCard>

      {/* 5 Tailored Interview Questions */}
      <SpotlightCard className="overflow-hidden" spotlightColor="rgba(167, 139, 250, 0.22)">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-5 py-3">
          <div className="flex items-center gap-2">
            <AnimatedSparkIcon className="h-4 w-4 text-cyan-300" />
            <h2 className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              TAILORED INTERVIEW QUESTIONS (5)
            </h2>
          </div>
          <GlowButton
            type="button"
            variant="cyan"
            disabled={genQuestions}
            onClick={handleGenerateQuestions}
            className="px-3 py-1.5 text-[11px]"
          >
            <AnimatedSparkIcon className="h-3.5 w-3.5" />
            {genQuestions
              ? 'Generating...'
              : questions.length > 0
              ? 'Refresh Questions'
              : 'Generate 5 Questions'}
          </GlowButton>
        </div>

        <div className="p-5">
          {questions.length === 0 ? (
            <p className="font-mono-tech text-xs uppercase text-zinc-400">
              CLICK GENERATE TO CREATE 5 ROLE-SPECIFIC QUESTIONS GROUNDED IN THIS RESUME.
            </p>
          ) : (
            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={q}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-cyan-400/30"
                >
                  <div className="flex gap-3 text-sm text-zinc-200">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-400/15 font-mono-tech text-xs font-bold text-cyan-200">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{q}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyQuestion(q, idx)}
                    className="shrink-0 rounded-lg border border-white/15 bg-white/5 p-1.5 text-zinc-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/15 hover:text-cyan-200 cursor-pointer"
                    title="Copy question"
                  >
                    <AnimatedCopyIcon copied={copiedIdx === idx} className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* Hiring Decision & Vertical Audit Timeline */}
      <div className="grid gap-5 md:grid-cols-2">
        <SpotlightCard className="p-6">
          <h3 className="mb-4 font-display text-lg font-bold uppercase text-white">
            Update Hiring Status
          </h3>
          <form onSubmit={handleStatusSubmit} className="space-y-4">
            <div>
              <label
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                htmlFor="app-status"
              >
                Status
              </label>
              <select
                id="app-status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as ApplicationStatus)}
                className={inputCls}
              >
                <option value="APPLIED">APPLIED (UNSHORTLISTED)</option>
                <option value="SHORTLISTED">SHORTLISTED</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            <div>
              <label
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
                htmlFor="status-note"
              >
                Recruiter Note (optional)
              </label>
              <input
                id="status-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Strong Spring Boot fundamentals; schedule technical round"
                className={inputCls}
              />
            </div>

            <GlowButton type="submit" variant="emerald" disabled={savingStatus}>
              {savingStatus ? 'Updating...' : 'Save Hiring Status →'}
            </GlowButton>
          </form>
        </SpotlightCard>

        <SpotlightCard className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-lg font-bold uppercase text-white">
              Status Audit Timeline
            </h3>
          </div>
          {history.length === 0 ? (
            <p className="font-mono-tech text-xs uppercase text-zinc-400">
              NO STATUS TRANSITIONS RECORDED YET.
            </p>
          ) : (
            <div className="space-y-4 border-l border-cyan-400/30 pl-4">
              {history.map((h) => (
                <div key={h.id} className="relative">
                  <span className="absolute -left-[25px] top-0.5 inline-flex items-center justify-center rounded-full bg-[#06070B] p-0.5">
                    <AnimatedCheckPulse className="h-3.5 w-3.5 text-cyan-400" />
                  </span>
                  <div className="font-mono-tech text-xs font-semibold text-white">
                    {h.oldStatus} → {h.newStatus}
                  </div>
                  <div className="font-mono-tech text-[11px] text-zinc-400">
                    BY {h.changedByName.toUpperCase()} • {formatDate(h.changedAt)}
                  </div>
                  {h.note && <div className="mt-1 text-xs text-zinc-300">{h.note}</div>}
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* Individual Email Notification & Audit History */}
      <div className="grid gap-5 md:grid-cols-2">
        <SpotlightCard className="p-6" spotlightColor="rgba(34, 211, 238, 0.2)">
          <div className="mb-4 flex items-center gap-2">
            <Mail className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-lg font-bold uppercase text-white">
              Notify Applicant
            </h3>
          </div>
          <p className="mb-4 font-mono-tech text-[11px] text-zinc-400">
            TO: {result.applicantEmail || 'NO EMAIL ON FILE'} • TEMPLATE MATCHES CURRENT STATUS ({result.applicationStatus})
          </p>

          {emailBanner && (
            <div className="mb-4 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-3.5 py-2.5 font-mono-tech text-xs text-cyan-100">
              {emailBanner}
            </div>
          )}

          <form onSubmit={handleSendSingleEmail} className="space-y-4">
            <div>
              <label
                htmlFor="single-email-subject"
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
              >
                Subject (optional)
              </label>
              <input
                id="single-email-subject"
                className={inputCls}
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Auto-generated from hiring status if blank"
              />
            </div>

            <div>
              <label
                htmlFor="single-email-note"
                className="mb-1.5 block font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-300"
              >
                Custom Message (optional)
              </label>
              <input
                id="single-email-note"
                className={inputCls}
                value={emailNote}
                onChange={(e) => setEmailNote(e.target.value)}
                placeholder="e.g. Please reply with your availability for Round 1"
              />
            </div>

            <GlowButton type="submit" variant="cyan" disabled={sendingEmail}>
              <Send className="h-3.5 w-3.5" />
              {sendingEmail ? 'Sending...' : 'Send Status Email'}
            </GlowButton>
          </form>
        </SpotlightCard>

        <SpotlightCard className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Mail className="h-4 w-4 text-violet-400" />
            <h3 className="font-display text-lg font-bold uppercase text-white">
              Email Notification History
            </h3>
          </div>
          {emailLogs.length === 0 ? (
            <p className="font-mono-tech text-xs uppercase text-zinc-400">
              NO EMAILS RECORDED FOR THIS CANDIDATE YET.
            </p>
          ) : (
            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {emailLogs.map((logItem) => (
                <div
                  key={logItem.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech font-semibold text-white">{logItem.category}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono-tech text-[10px] font-bold ${deliveryBadgeClass(
                        logItem.deliveryStatus
                      )}`}
                    >
                      {logItem.deliveryStatus}
                    </span>
                  </div>
                  <div className="mt-1 text-zinc-300">{logItem.subject}</div>
                  <div className="mt-1 font-mono-tech text-[10px] text-zinc-500">
                    BY {logItem.sentByName.toUpperCase()} • {formatDate(logItem.sentAt)}
                  </div>
                  {logItem.errorMessage && (
                    <div className="mt-1 font-mono-tech text-[10px] text-amber-300">
                      {logItem.errorMessage}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
