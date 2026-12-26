import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Cpu, Eye, Lock, Sparkles, Trophy, UploadCloud } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { ResumeUploadBox } from '../../components/ResumeUploadBox';
import { ApplicationStatusBadge, JobStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
import type { Job } from '../../types/job.types';
import type {
  ApplicationStatus,
  BatchScreeningResponse,
  ScreeningResultDto,
} from '../../types/screening.types';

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

  const loadData = async () => {
    if (!numericJobId) return;
    setLoading(true);
    setError(null);
    try {
      const jobData = await jobApi.getById(numericJobId);
      setJob(jobData);
      const candPage = await screeningApi.getJobCandidates(numericJobId, 0, 100);
      setCandidates(candPage.content);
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

  const pendingCount = candidates.filter(
    (c) => c.screeningStatus === 'PENDING' || c.screeningStatus === 'FAILED'
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#FF4D2E]">
            APPLICANT TIMING TOWER // AI SCREENING
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
            <BlurText text={job ? job.title : 'JOB APPLICANTS'} />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {job && <JobStatusBadge status={job.jobStatus} />}
          {job && job.jobStatus !== 'CLOSED' && (
            <button
              type="button"
              onClick={handleCloseJob}
              className="swiss-btn inline-flex items-center gap-1.5 bg-[#FF4D2E] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-white cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              CLOSE REGISTRATION
            </button>
          )}
          <Link
            to="/hr/dashboard"
            className="swiss-btn inline-flex items-center gap-1.5 bg-[#FFFDF8] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO STUDIO
          </Link>
        </div>
      </div>

      {error && (
        <div className="border-2 border-[#111111] bg-[#FFE4DF] px-4 py-3 font-mono-tech text-xs font-bold text-[#B91C1C]">
          {error}
        </div>
      )}
      {infoMsg && (
        <div className="border-2 border-[#111111] bg-[#D4FF38] px-4 py-3 font-mono-tech text-xs font-bold text-[#111111]">
          {infoMsg}
        </div>
      )}

      {/* 2-Column AI Screening Control Center */}
      <div className="grid gap-5 md:grid-cols-2">
        <SpotlightCard className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <div className="border-2 border-[#111111] bg-[#D4FF38] p-1.5">
              <UploadCloud className="h-4 w-4 text-[#111111]" />
            </div>
            <h3 className="font-display text-base font-extrabold uppercase text-[#111111]">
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
            <button
              type="submit"
              disabled={uploadingBatch || batchFiles.length === 0}
              className="swiss-btn inline-flex items-center gap-2 bg-[#111111] px-4 py-2.5 font-mono-tech text-xs font-bold uppercase text-[#D4FF38] disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              {uploadingBatch ? 'UPLOADING & SCREENING...' : `UPLOAD & SCREEN (${batchFiles.length})`}
            </button>
          </form>
        </SpotlightCard>

        <SpotlightCard className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <div className="border-2 border-[#111111] bg-[#111111] p-1.5">
              <Cpu className="h-4 w-4 text-[#D4FF38]" />
            </div>
            <h3 className="font-display text-base font-extrabold uppercase text-[#111111]">
              Hybrid AI Queue
            </h3>
          </div>
          <p className="font-mono-tech text-xs font-bold text-neutral-700">
            PENDING OR FAILED RESUMES WAITING FOR GEMINI:{' '}
            <span className="border border-[#111111] bg-[#D4FF38] px-2 py-0.5 text-[#111111]">
              {pendingCount}
            </span>
          </p>
          <div>
            <button
              type="button"
              disabled={analyzingPending || pendingCount === 0}
              onClick={handleAnalyzePending}
              className="swiss-btn inline-flex items-center gap-2 bg-[#D4FF38] px-4 py-2.5 font-mono-tech text-xs font-bold uppercase text-[#111111] disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              {analyzingPending ? 'ANALYZING WITH GEMINI...' : `ANALYZE PENDING RESUMES (${pendingCount})`}
            </button>
          </div>

          {batchReport && (
            <div
              className={`border-2 border-[#111111] p-3.5 font-mono-tech text-xs ${
                batchReport.failed > 0 ? 'bg-[#FFE4DF] text-[#B91C1C]' : 'bg-[#F6F3EC] text-[#111111]'
              }`}
            >
              <div className="font-bold">
                BATCH SUMMARY: {batchReport.succeeded} SUCCEEDED / {batchReport.failed} FAILED (TOTAL {batchReport.totalFiles})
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

      {/* Motorsport Timing Tower Leaderboard */}
      <SpotlightCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#111111] px-5 py-3 text-white">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#D4FF38]" />
            <h2 className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#D4FF38]">
              RANKED APPLICANT LEADERBOARD // {candidates.length} ENTRIES
            </h2>
          </div>
          <span className="font-mono-tech text-[10px] text-neutral-400">SORT: MATCH_SCORE DESC</span>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="h-32 animate-pulse bg-[#EDE8DC]" />
          ) : candidates.length === 0 ? (
            <p className="font-mono-tech text-xs font-bold uppercase text-neutral-600">
              NO APPLICANTS YET. CANDIDATES CAN APPLY ONLINE OR BATCH-UPLOAD RESUMES ABOVE.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-[#111111] font-mono-tech text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    <th className="py-3 pr-3">POS</th>
                    <th className="py-3 px-3">APPLICANT</th>
                    <th className="py-3 px-3">FILE</th>
                    <th className="py-3 px-3">FIT METER</th>
                    <th className="py-3 px-3">AI STATUS</th>
                    <th className="py-3 px-3">HIRING STATUS</th>
                    <th className="py-3 pl-3">DECISION</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#111111]/15">
                  {candidates.map((c, idx) => (
                    <tr key={c.id} className="transition hover:bg-[#F6F3EC]">
                      <td className="py-4 pr-3">
                        <span
                          className={`inline-flex h-7 w-9 items-center justify-center border-2 border-[#111111] font-mono-tech text-xs font-extrabold ${
                            idx === 0
                              ? 'bg-[#D4FF38] text-[#111111]'
                              : idx === 1
                              ? 'bg-[#111111] text-white'
                              : 'bg-[#EDE8DC] text-[#111111]'
                          }`}
                        >
                          P{idx + 1}
                        </span>
                      </td>
                      <td className="py-4 px-3">
                        <div className="font-bold text-[#111111]">{c.applicantName || 'Unnamed Applicant'}</div>
                        <div className="font-mono-tech text-[11px] text-neutral-600">
                          {c.applicantEmail || (c.candidateUserId ? 'Registered user' : 'HR imported')}
                        </div>
                      </td>
                      <td className="py-4 px-3 font-mono-tech text-xs text-neutral-700">{c.originalFileName}</td>
                      <td className="py-4 px-3">
                        <MatchScoreBadge score={c.matchScore} screeningStatus={c.screeningStatus} compact />
                      </td>
                      <td className="py-4 px-3">
                        <ScreeningStatusBadge status={c.screeningStatus} />
                        {c.screeningStatus === 'FAILED' && c.errorMessage && (
                          <div className="mt-1.5 max-w-xs font-mono-tech text-[11px] font-bold text-[#B91C1C]">
                            {c.errorMessage}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-3">
                        <ApplicationStatusBadge status={c.applicationStatus} />
                      </td>
                      <td className="py-4 pl-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {c.applicationStatus !== 'SHORTLISTED' ? (
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => handleQuickStatus(c.id, 'SHORTLISTED')}
                              className="swiss-btn bg-[#D4FF38] px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#111111] disabled:opacity-50 cursor-pointer"
                            >
                              SHORTLIST
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={() => handleQuickStatus(c.id, 'APPLIED')}
                              className="swiss-btn bg-[#FFFDF8] px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#111111] disabled:opacity-50 cursor-pointer"
                            >
                              UNSHORTLIST
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === c.id}
                            onClick={() => handleQuickStatus(c.id, 'ON_HOLD')}
                            className="swiss-btn bg-[#FBBF24] px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#111111] disabled:opacity-50 cursor-pointer"
                          >
                            HOLD
                          </button>
                          <button
                            type="button"
                            disabled={busyId === c.id}
                            onClick={() => handleQuickStatus(c.id, 'REJECTED')}
                            className="swiss-btn bg-[#FF4D2E] px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-white disabled:opacity-50 cursor-pointer"
                          >
                            REJECT
                          </button>
                          <Link
                            to={`/hr/results/${c.id}`}
                            className="swiss-btn inline-flex items-center gap-1 bg-[#111111] px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase text-[#D4FF38]"
                          >
                            <Eye className="h-3 w-3" />
                            DOSSIER
                          </Link>
                        </div>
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
