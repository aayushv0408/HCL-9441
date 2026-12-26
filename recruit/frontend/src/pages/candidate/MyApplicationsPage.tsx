import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Briefcase, CheckCircle2, FileText } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { screeningApi } from '../../api/screeningApi';
import { MatchScoreBadge } from '../../components/MatchScoreBadge';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { ApplicationStatusBadge, ScreeningStatusBadge } from '../../components/StatusBadges';
import { AnimatedSparkIcon } from '../../components/ui21/AnimatedIcons';
import { GlowButton } from '../../components/ui21/GlowButton';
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
          <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            CANDIDATE LEDGER
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            <BlurText text="MY APPLICATIONS" />
          </h1>
        </div>
        <Link to="/">
          <GlowButton variant="cyan">Browse More Roles →</GlowButton>
        </Link>
      </div>

      {/* Telemetry KPI Bento */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between font-mono-tech text-xs font-semibold text-zinc-400">
            <span>TOTAL APPLIED</span>
            <Briefcase className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{items.length}</div>
        </SpotlightCard>
        <SpotlightCard
          className="border-emerald-400/25 p-5"
          spotlightColor="rgba(16, 185, 129, 0.2)"
        >
          <div className="flex items-center justify-between font-mono-tech text-xs font-semibold text-emerald-300">
            <span>SHORTLISTED</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{shortlistedCount}</div>
        </SpotlightCard>
        <SpotlightCard
          className="border-violet-400/25 p-5"
          spotlightColor="rgba(139, 92, 246, 0.2)"
        >
          <div className="flex items-center justify-between font-mono-tech text-xs font-semibold text-violet-300">
            <span>AVG AI FIT</span>
            <Award className="h-4 w-4 text-violet-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">
            {avgScore === '—' ? '—' : `${avgScore}%`}
          </div>
        </SpotlightCard>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 font-mono-tech text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
      ) : items.length === 0 ? (
        <SpotlightCard className="p-10 text-center space-y-4">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-zinc-400">
            NO APPLICATIONS SUBMITTED YET.
          </p>
          <Link to="/" className="inline-block">
            <GlowButton variant="cyan">Explore Active Openings →</GlowButton>
          </Link>
        </SpotlightCard>
      ) : (
        <div className="space-y-4">
          {items.map((app) => (
            <SpotlightCard key={app.id} className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-5 py-3.5">
                <div>
                  <h2 className="font-display text-lg font-bold text-white hover:text-cyan-300 transition">
                    <Link to={`/jobs/${app.jobId}`}>{app.jobTitle}</Link>
                  </h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3 w-3 text-cyan-400" />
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
                    {app.explanation && <p className="text-sm leading-relaxed text-zinc-300">{app.explanation}</p>}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3.5">
                        <div className="mb-2 font-mono-tech text-[10px] font-semibold uppercase text-emerald-300">
                          MATCHED SKILLS
                        </div>
                        <SkillTags skills={app.matchedSkills} variant="match" />
                      </div>
                      <div className="rounded-xl border border-rose-400/20 bg-rose-500/5 p-3.5">
                        <div className="mb-2 font-mono-tech text-[10px] font-semibold uppercase text-rose-300">
                          SKILL GAPS
                        </div>
                        <SkillTags skills={app.missingSkills} variant="miss" />
                      </div>
                    </div>
                    {app.improvementTips.length > 0 && (
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                        <div className="mb-2 flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold uppercase text-cyan-300">
                          <AnimatedSparkIcon className="h-3.5 w-3.5 text-cyan-400" />
                          IMPROVEMENT TIPS
                        </div>
                        <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-300">
                          {app.improvementTips.map((tip) => (
                            <li key={tip}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="font-mono-tech text-xs text-zinc-400">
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
