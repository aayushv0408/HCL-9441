import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Banknote, Clock, MapPin, Search, X } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { HeroShowcase } from '../../components/HeroShowcase';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import { JobStatusBadge } from '../../components/StatusBadges';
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
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#FF4D2E]">
            OPEN REQUISITIONS // LIVE FEED
          </span>
          <h2 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
            Active Job Specs
          </h2>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Title or location..."
              className="w-64 border-2 border-[#111111] bg-[#FFFDF8] py-2 pl-9 pr-3 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="swiss-btn bg-[#D4FF38] px-4 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111] cursor-pointer"
          >
            FILTER
          </button>
          {keyword && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setKeyword('');
                setPage(0);
              }}
              className="swiss-btn inline-flex items-center gap-1 bg-[#FFFDF8] px-3 py-2 font-mono-tech text-xs font-bold text-[#111111] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              RESET
            </button>
          )}
        </form>
      </div>

      {error && (
        <div className="mb-6 border-2 border-[#111111] bg-[#FFE4DF] px-4 py-3 font-mono-tech text-xs font-bold text-[#B91C1C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 animate-pulse border-2 border-[#111111] bg-[#EDE8DC]" />
          ))}
        </div>
      ) : !data || data.content.length === 0 ? (
        <SpotlightCard className="p-8 text-center">
          <p className="font-mono-tech text-xs font-bold uppercase text-neutral-700">
            NO ACTIVE JOB OPENINGS FOUND{keyword ? ` FOR "${keyword.toUpperCase()}"` : ''}.
          </p>
        </SpotlightCard>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            {data.content.map((job) => (
              <SpotlightCard key={job.id} interactive className="flex flex-col justify-between overflow-hidden">
                {/* Spec Ticket Header Strip */}
                <div>
                  <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#111111] px-4 py-2 text-white">
                    <span className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-[#D4FF38]">
                      REQ #{String(job.id).padStart(3, '0')} • {job.employmentType || 'FULL_TIME'}
                    </span>
                    <JobStatusBadge status={job.jobStatus} />
                  </div>

                  <div className="p-5">
                    <h3 className="font-display text-xl font-extrabold text-[#111111]">{job.title}</h3>
                    <p className="mt-0.5 font-mono-tech text-[11px] text-neutral-600">
                      BY {job.recruiterName.toUpperCase()} • {formatDate(job.createdAt)}
                    </p>

                    <div className="my-3.5 flex flex-wrap gap-2 font-mono-tech text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 border border-[#111111] bg-[#F6F3EC] px-2 py-1">
                        <MapPin className="h-3 w-3 text-[#FF4D2E]" />
                        {job.location || 'Remote'}
                      </span>
                      <span className="inline-flex items-center gap-1 border border-[#111111] bg-[#D4FF38] px-2 py-1">
                        <Banknote className="h-3 w-3" />
                        {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                      </span>
                      <span className="inline-flex items-center gap-1 border border-[#111111] bg-[#F6F3EC] px-2 py-1">
                        <Clock className="h-3 w-3 text-[#1E40AF]" />
                        {formatNoticePeriod(job.maxNoticePeriodDays)}
                      </span>
                    </div>

                    <p className="text-sm text-neutral-700">
                      {job.description.length > 155
                        ? `${job.description.slice(0, 155)}...`
                        : job.description}
                    </p>
                  </div>
                </div>

                {/* Perforated Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[#111111]/40 bg-[#F6F3EC] px-5 py-3.5">
                  <SkillTags skills={job.requiredSkills.slice(0, 4)} />
                  <Link
                    to={`/jobs/${job.id}`}
                    className="swiss-btn inline-flex items-center gap-1.5 bg-[#111111] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-[#D4FF38]"
                  >
                    INSPECT &amp; APPLY
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </SpotlightCard>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="swiss-card flex items-center justify-between px-5 py-3">
              <button
                type="button"
                disabled={data.first}
                onClick={() => setPage((p) => p - 1)}
                className="swiss-btn bg-[#FFFDF8] px-3.5 py-1.5 font-mono-tech text-xs font-bold uppercase disabled:opacity-40 cursor-pointer"
              >
                ← PREV
              </button>
              <span className="font-mono-tech text-xs font-bold">
                PAGE {data.number + 1} / {data.totalPages} ({data.totalElements} ROLES)
              </span>
              <button
                type="button"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
                className="swiss-btn bg-[#FFFDF8] px-3.5 py-1.5 font-mono-tech text-xs font-bold uppercase disabled:opacity-40 cursor-pointer"
              >
                NEXT →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
