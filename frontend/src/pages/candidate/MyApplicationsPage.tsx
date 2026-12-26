import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Briefcase, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { ApplicationStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
import type { ScreeningResultDto } from '../../types/screening.types';
import { formatDate } from '../../utils/formatters';

export function MyApplicationsPage() {
  const [items, setItems] = useState<ScreeningResultDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    screeningApi
      .myApplications(0, 50)
      .then((res) => setItems(res.content))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load your applications')))
      .finally(() => setLoading(false));
  }, []);

  const shortlistedCount = items.filter((i) => i.applicationStatus === 'SHORTLISTED').length;
  const completedScores = items
    .filter((i) => i.screeningStatus === 'COMPLETED' && i.matchScore != null)
    .map((i) => i.matchScore!);
  const avgScore =
    completedScores.length > 0
      ? (completedScores.reduce((a, b) => a + b, 0) / completedScores.length).toFixed(1)
      : '—';

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#FF4D2E]">
            CANDIDATE LEDGER
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
            <BlurText text="MY APPLICATIONS" />
          </h1>
        </div>
        <Link
          to="/"
          className="swiss-btn bg-[#FFFDF8] px-4 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
        >
          BROWSE MORE ROLES →
        </Link>
      </div>

      {/* Telemetry KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SpotlightCard className="p-4">
          <div className="flex items-center justify-between font-mono-tech text-xs font-bold text-neutral-500">
            <span>TOTAL APPLIED</span>
            <Briefcase className="h-4 w-4 text-[#111111]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[#111111]">{items.length}</div>
        </SpotlightCard>
        <SpotlightCard className="bg-[#D4FF38] p-4">
          <div className="flex items-center justify-between font-mono-tech text-xs font-bold text-[#111111]">
            <span>SHORTLISTED</span>
            <CheckCircle2 className="h-4 w-4 text-[#111111]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-[#111111]">{shortlistedCount}</div>
        </SpotlightCard>
        <SpotlightCard className="bg-[#111111] p-4 text-white">
          <div className="flex items-center justify-between font-mono-tech text-xs font-bold text-[#D4FF38]">
            <span>AVG AI FIT</span>
            <Award className="h-4 w-4 text-[#D4FF38]" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-white">
            {avgScore === '—' ? '—' : `${avgScore}%`}
          </div>
        </SpotlightCard>
      </div>

      {error && (
        <div className="border-2 border-[#111111] bg-[#FFE4DF] px-4 py-3 font-mono-tech text-xs font-bold text-[#B91C1C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse border-2 border-[#111111] bg-[#EDE8DC]" />
      ) : items.length === 0 ? (
        <SpotlightCard className="p-8 text-center space-y-4">
          <p className="font-mono-tech text-xs font-bold uppercase text-neutral-700">
            NO APPLICATIONS SUBMITTED YET.
          </p>
          <Link
            to="/"
            className="swiss-btn inline-flex bg-[#D4FF38] px-4 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
          >
            EXPLORE ACTIVE OPENINGS →
          </Link>
        </SpotlightCard>
      ) : (
        <div className="space-y-4">
          {items.map((app) => (
            <SpotlightCard key={app.id} className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] bg-[#F6F3EC] px-5 py-3">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#111111] hover:underline">
                    <Link to={`/jobs/${app.jobId}`}>{app.jobTitle}</Link>
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-neutral-600">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {app.originalFileName}
                    </span>
                    <span>•</span>
                    <span>{formatDate(app.createdAt)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <MatchScoreBadge score={app.matchScore} screeningStatus={app.screeningStatus} compact />
                  <ApplicationStatusBadge status={app.applicationStatus} />
                  <ScreeningStatusBadge status={app.screeningStatus} />
                </div>
              </div>

              <div className="p-5">
                {app.screeningStatus === 'COMPLETED' ? (
                  <div className="space-y-4">
                    {app.explanation && <p className="text-sm text-neutral-800">{app.explanation}</p>}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="border-2 border-[#111111] bg-[#F6F3EC] p-3.5">
                        <div className="mb-2 font-mono-tech text-[10px] font-bold uppercase text-neutral-600">
                          MATCHED SKILLS
                        </div>
                        <SkillTags skills={app.matchedSkills} variant="match" />
                      </div>
                      <div className="border-2 border-[#111111] bg-[#F6F3EC] p-3.5">
                        <div className="mb-2 font-mono-tech text-[10px] font-bold uppercase text-[#B91C1C]">
                          SKILL GAPS
                        </div>
                        <SkillTags skills={app.missingSkills} variant="miss" />
                      </div>
                    </div>
                    {app.improvementTips.length > 0 && (
                      <div className="border-2 border-[#111111] bg-[#FFFDF8] p-3.5">
                        <div className="mb-2 flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase text-[#111111]">
                          <Sparkles className="h-3.5 w-3.5" />
                          IMPROVEMENT TIPS
                        </div>
                        <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-800">
                          {app.improvementTips.map((tip) => (
                            <li key={tip}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="font-mono-tech text-xs font-bold text-neutral-600">
                    {app.screeningStatus === 'FAILED'
                      ? 'AI SCREENING FAILED — HR CAN RE-RUN ANALYSIS.'
                      : 'QUEUED FOR HR AI EVALUATION.'}
                  </p>
                )}
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
