import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Banknote, Clock, MapPin, Search, X } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { HeroShowcase } from '../../components/HeroShowcase';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { JobStatusBadge } from '../../components/StatusBadges';
import { GlowButton } from '../../components/ui21/GlowButton';
import type { Job, PageResponse } from '../../types/job.types';
import { formatDate, formatNoticePeriod, formatSalary } from '../../utils/formatters';

export function JobBoardPage() {
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<Job> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    jobApi
      .listActive(keyword, page, 10)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Failed to load active jobs'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [keyword, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setKeyword(searchInput);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <HeroShowcase />

      <div id="active-jobs" className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
            OPEN REQUISITIONS // LIVE FEED
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
            Active Job Specs
          </h2>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Title or location..."
              className="w-64 rounded-xl border border-white/15 bg-white/[0.04] py-2 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 backdrop-blur-md transition focus:border-cyan-400/60 focus:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
            />
          </div>
          <GlowButton type="submit" variant="cyan">
            Filter
          </GlowButton>
          {keyword && (
            <GlowButton
              type="button"
              variant="rose"
              onClick={() => {
                setSearchInput('');
                setKeyword('');
                setPage(0);
              }}
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </GlowButton>
          )}
        </form>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 font-mono-tech text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-60 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03]" />
          ))}
        </div>
      ) : !data || data.content.length === 0 ? (
        <SpotlightCard className="p-10 text-center">
          <p className="font-mono-tech text-xs uppercase tracking-wider text-zinc-400">
            NO ACTIVE JOB OPENINGS FOUND{keyword ? ` FOR "${keyword.toUpperCase()}"` : ''}.
          </p>
        </SpotlightCard>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            {data.content.map((job) => (
              <SpotlightCard key={job.id} interactive className="flex flex-col justify-between overflow-hidden">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-5 py-2.5">
                    <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
                      REQ #{String(job.id).padStart(3, '0')} • {job.employmentType || 'FULL_TIME'}
                    </span>
                    <JobStatusBadge status={job.jobStatus} />
                  </div>

                  <div className="p-5">
                    <h3 className="font-display text-xl font-bold text-white">{job.title}</h3>
                    <p className="mt-1 font-mono-tech text-[11px] text-zinc-400">
                      BY {job.recruiterName.toUpperCase()} • {formatDate(job.createdAt)}
                    </p>

                    <div className="my-4 flex flex-wrap gap-2 font-mono-tech text-[11px] font-medium">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-zinc-200">
                        <MapPin className="h-3 w-3 text-cyan-400" />
                        {job.location || 'Remote'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-emerald-200">
                        <Banknote className="h-3 w-3 text-emerald-400" />
                        {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-400/10 px-2.5 py-1 text-violet-200">
                        <Clock className="h-3 w-3 text-violet-400" />
                        {formatNoticePeriod(job.maxNoticePeriodDays)}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-300">
                      {job.description.length > 155
                        ? `${job.description.slice(0, 155)}...`
                        : job.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-white/[0.02] px-5 py-3.5">
                  <SkillTags skills={job.requiredSkills.slice(0, 4)} />
                  <Link to={`/jobs/${job.id}`}>
                    <GlowButton variant="cyan" className="px-3.5 py-1.5 text-[11px]">
                      Inspect &amp; Apply
                      <ArrowRight className="h-3.5 w-3.5" />
                    </GlowButton>
                  </Link>
                </div>
              </SpotlightCard>
            ))}
          </div>

          {data.totalPages > 1 && (
            <SpotlightCard className="flex items-center justify-between px-5 py-3">
              <GlowButton
                type="button"
                variant="violet"
                disabled={data.first}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Prev
              </GlowButton>
              <span className="font-mono-tech text-xs text-zinc-300">
                PAGE {data.number + 1} / {data.totalPages} ({data.totalElements} ROLES)
              </span>
              <GlowButton
                type="button"
                variant="violet"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </GlowButton>
            </SpotlightCard>
          )}
        </div>
      )}
    </div>
  );
}
