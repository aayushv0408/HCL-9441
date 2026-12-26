import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Download, History, Sparkles } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { ApplicationStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
import type { ApplicationStatus, ScreeningResultDto, StatusHistoryItem } from '../../types/screening.types';
import { formatDate } from '../../utils/formatters';

export function CandidateReviewPage() {
  const { resultId } = useParams();
  const numericResultId = Number(resultId);

  const [result, setResult] = useState<ScreeningResultDto | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [history, setHistory] = useState<StatusHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [genQuestions, setGenQuestions] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus>('APPLIED');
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

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10">
        <div className="h-64 animate-pulse border-2 border-[#111111] bg-[#EDE8DC]" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-10 space-y-4">
        <div className="border-2 border-[#111111] bg-[#FFE4DF] p-4 font-mono-tech text-xs font-bold text-[#B91C1C]">
          {error || 'Result not found'}
        </div>
        <Link to="/hr/dashboard" className="swiss-btn inline-flex bg-[#FFFDF8] px-4 py-2 font-mono-tech text-xs font-bold uppercase">
          BACK TO STUDIO
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#FF4D2E]">
            CANDIDATE DOSSIER // #{String(result.id).padStart(4, '0')}
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
            <BlurText text={result.applicantName || 'APPLICANT REVIEW'} />
          </h1>
          <p className="mt-1 font-mono-tech text-xs text-neutral-600">
            {result.jobTitle} • {result.originalFileName} • {result.applicantEmail || 'NO EMAIL'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadResume}
            className="swiss-btn inline-flex items-center gap-1.5 bg-[#D4FF38] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111] disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? 'DOWNLOADING...' : 'DOWNLOAD RESUME'}
          </button>
          <Link
            to={`/hr/jobs/${result.jobId}/applicants`}
            className="swiss-btn inline-flex items-center gap-1.5 bg-[#FFFDF8] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            LEADERBOARD
          </Link>
        </div>
      </div>

      {error && (
        <div className="border-2 border-[#111111] bg-[#FFE4DF] px-4 py-3 font-mono-tech text-xs font-bold text-[#B91C1C]">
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
          <div className="border-2 border-[#111111] bg-[#FFE4DF] p-3.5 font-mono-tech text-xs font-bold text-[#B91C1C]">
            AI SCREENING FAILED: {result.errorMessage}
          </div>
        )}

        {result.explanation && (
          <div className="border-2 border-[#111111] bg-[#F6F3EC] p-4">
            <h3 className="mb-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-neutral-600">
              AI EVALUATION SUMMARY
            </h3>
            <p className="text-sm leading-relaxed text-neutral-900">{result.explanation}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="border-2 border-[#111111] bg-[#FFFDF8] p-4">
            <h3 className="mb-2.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-neutral-700">
              MATCHED SKILLS
            </h3>
            <SkillTags skills={result.matchedSkills} variant="match" />
          </div>
          <div className="border-2 border-[#111111] bg-[#FFFDF8] p-4">
            <h3 className="mb-2.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#B91C1C]">
              MISSING SKILLS
            </h3>
            <SkillTags skills={result.missingSkills} variant="miss" />
          </div>
        </div>
      </SpotlightCard>

      {/* 5 Tailored Interview Questions */}
      <SpotlightCard className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] bg-[#111111] px-5 py-3 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#D4FF38]" />
            <h2 className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#D4FF38]">
              TAILORED INTERVIEW QUESTIONS (5)
            </h2>
          </div>
          <button
            type="button"
            disabled={genQuestions}
            onClick={handleGenerateQuestions}
            className="swiss-btn inline-flex items-center gap-1.5 bg-[#D4FF38] px-3 py-1.5 font-mono-tech text-[11px] font-bold uppercase text-[#111111] disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {genQuestions
              ? 'GENERATING...'
              : questions.length > 0
              ? 'REFRESH QUESTIONS'
              : 'GENERATE 5 QUESTIONS'}
          </button>
        </div>

        <div className="p-5">
          {questions.length === 0 ? (
            <p className="font-mono-tech text-xs font-bold uppercase text-neutral-600">
              CLICK GENERATE TO CREATE 5 ROLE-SPECIFIC QUESTIONS GROUNDED IN THIS RESUME.
            </p>
          ) : (
            <div className="space-y-2.5">
              {questions.map((q, idx) => (
                <div
                  key={q}
                  className="flex items-start justify-between gap-3 border-2 border-[#111111] bg-[#F6F3EC] p-3.5"
                >
                  <div className="flex gap-3 text-sm font-medium text-[#111111]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-[#111111] bg-[#D4FF38] font-mono-tech text-xs font-bold">
                      {idx + 1}
                    </span>
                    <span>{q}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyQuestion(q, idx)}
                    className="shrink-0 border border-[#111111] bg-[#FFFDF8] p-1.5 text-[#111111] hover:bg-[#D4FF38] cursor-pointer"
                    title="Copy question"
                  >
                    {copiedIdx === idx ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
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
          <h3 className="mb-4 font-display text-lg font-extrabold uppercase text-[#111111]">
            Update Hiring Status
          </h3>
          <form onSubmit={handleStatusSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="app-status">
                Status
              </label>
              <select
                id="app-status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as ApplicationStatus)}
                className="w-full border-2 border-[#111111] bg-[#F6F3EC] px-3.5 py-2.5 font-mono-tech text-xs font-bold text-[#111111] focus:outline-none"
              >
                <option value="APPLIED">APPLIED (UNSHORTLISTED)</option>
                <option value="SHORTLISTED">SHORTLISTED</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="status-note">
                Recruiter Note (optional)
              </label>
              <input
                id="status-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Strong Spring Boot fundamentals; schedule technical round"
                className="w-full border-2 border-[#111111] bg-[#F6F3EC] px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:bg-[#FFFDF8] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingStatus}
              className="swiss-btn bg-[#111111] px-4 py-2.5 font-mono-tech text-xs font-bold uppercase text-[#D4FF38] disabled:opacity-50 cursor-pointer"
            >
              {savingStatus ? 'UPDATING...' : 'SAVE HIRING STATUS →'}
            </button>
          </form>
        </SpotlightCard>

        <SpotlightCard className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-[#111111]" />
            <h3 className="font-display text-lg font-extrabold uppercase text-[#111111]">
              Status Audit Timeline
            </h3>
          </div>
          {history.length === 0 ? (
            <p className="font-mono-tech text-xs font-bold uppercase text-neutral-500">
              NO STATUS TRANSITIONS RECORDED YET.
            </p>
          ) : (
            <div className="space-y-4 border-l-2 border-[#111111] pl-4">
              {history.map((h) => (
                <div key={h.id} className="relative">
                  <span className="absolute -left-[22px] top-1 h-2.5 w-2.5 border border-[#111111] bg-[#D4FF38]" />
                  <div className="font-mono-tech text-xs font-bold text-[#111111]">
                    {h.oldStatus} → {h.newStatus}
                  </div>
                  <div className="font-mono-tech text-[11px] text-neutral-600">
                    BY {h.changedByName.toUpperCase()} • {formatDate(h.changedAt)}
                  </div>
                  {h.note && <div className="mt-1 text-xs font-medium text-neutral-800">{h.note}</div>}
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
