import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { extractErrorMessage } from '../../api/axiosClient';
import { jobApi } from '../../api/jobApi';
import { BlurText } from '../../components/motion/BlurText';
import { SpotlightCard } from '../../components/motion/SpotlightCard';
import { SkillTags } from '../../components/SkillTags';
import type { JobStatus } from '../../types/job.types';

const inputCls =
  'w-full border-2 border-[#111111] bg-[#F6F3EC] px-3.5 py-2.5 text-sm font-medium text-[#111111] placeholder-neutral-400 focus:bg-[#FFFDF8] focus:outline-none';

export function CreateEditJobPage() {
  const { jobId } = useParams();
  const isEdit = Boolean(jobId);
  const numericJobId = Number(jobId);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('0-2_YEARS');
  const [minExperienceMonths, setMinExperienceMonths] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [salaryCurrency, setSalaryCurrency] = useState('INR');
  const [maxNoticePeriodDays, setMaxNoticePeriodDays] = useState('');
  const [jobStatus, setJobStatus] = useState<JobStatus>('ACTIVE');

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !numericJobId) return;
    setLoading(true);
    jobApi
      .getById(numericJobId)
      .then((job) => {
        setTitle(job.title);
        setDescription(job.description);
        setSkillsText(job.requiredSkills.join(', '));
        setExperienceLevel(job.experienceLevel || '');
        setMinExperienceMonths(job.minExperienceMonths != null ? String(job.minExperienceMonths) : '');
        setLocation(job.location || '');
        setEmploymentType(job.employmentType || 'FULL_TIME');
        setSalaryMin(job.salaryMin != null ? String(job.salaryMin) : '');
        setSalaryMax(job.salaryMax != null ? String(job.salaryMax) : '');
        setSalaryCurrency(job.salaryCurrency || 'INR');
        setMaxNoticePeriodDays(job.maxNoticePeriodDays != null ? String(job.maxNoticePeriodDays) : '');
        setJobStatus(job.jobStatus);
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load job')))
      .finally(() => setLoading(false));
  }, [isEdit, numericJobId]);

  const parsedSkills = skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (parsedSkills.length === 0) {
      setError('Enter at least one required skill separated by commas.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      requiredSkills: parsedSkills,
      experienceLevel: experienceLevel.trim() || null,
      minExperienceMonths: minExperienceMonths ? Number(minExperienceMonths) : null,
      location: location.trim() || null,
      employmentType: employmentType.trim() || null,
      salaryMin: salaryMin ? Number(salaryMin) : null,
      salaryMax: salaryMax ? Number(salaryMax) : null,
      salaryCurrency: salaryCurrency.trim() || 'INR',
      maxNoticePeriodDays: maxNoticePeriodDays !== '' ? Number(maxNoticePeriodDays) : null,
      jobStatus,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await jobApi.update(numericJobId, payload);
      } else {
        await jobApi.create(payload);
      }
      navigate('/hr/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save job posting'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-10">
        <div className="h-64 animate-pulse border-2 border-[#111111] bg-[#EDE8DC]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#FF4D2E]">
            REQUISITION BUILDER
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase text-[#111111]">
            <BlurText text={isEdit ? 'EDIT JOB SPEC' : 'CREATE JOB SPEC'} />
          </h1>
        </div>
        <Link
          to="/hr/dashboard"
          className="swiss-btn inline-flex items-center gap-1.5 bg-[#FFFDF8] px-3.5 py-2 font-mono-tech text-xs font-bold uppercase text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          BACK TO STUDIO
        </Link>
      </div>

      <SpotlightCard className="p-6 sm:p-8">
        {error && (
          <div className="mb-5 border-2 border-[#111111] bg-[#FFE4DF] px-4 py-3 font-mono-tech text-xs font-bold text-[#B91C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-title">
              Job Title *
            </label>
            <input
              id="job-title"
              className={inputCls}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Java Full Stack Developer"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-skills">
              Required Skills (comma-separated) *
            </label>
            <input
              id="job-skills"
              className={inputCls}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Java, Spring Boot, MySQL, React, Docker"
              required
            />
            {parsedSkills.length > 0 && (
              <div className="mt-2.5">
                <SkillTags skills={parsedSkills} />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-desc">
              Job Description *
            </label>
            <textarea
              id="job-desc"
              rows={5}
              className={inputCls}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Responsibilities, tech stack, and qualifications..."
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-exp-level">
                Experience Level
              </label>
              <input
                id="job-exp-level"
                className={inputCls}
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                placeholder="FRESHER / 0-2_YEARS / 3-5_YEARS"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-exp-months">
                Min Experience (months)
              </label>
              <input
                id="job-exp-months"
                type="number"
                min={0}
                className={inputCls}
                value={minExperienceMonths}
                onChange={(e) => setMinExperienceMonths(e.target.value)}
                placeholder="12"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-location">
                Location
              </label>
              <input
                id="job-location"
                className={inputCls}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru / Hybrid"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-type">
                Employment Type
              </label>
              <select
                id="job-type"
                className={inputCls}
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
              >
                <option value="FULL_TIME">FULL_TIME</option>
                <option value="INTERNSHIP">INTERNSHIP</option>
                <option value="CONTRACT">CONTRACT</option>
                <option value="PART_TIME">PART_TIME</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-sal-min">
                Min Salary
              </label>
              <input
                id="job-sal-min"
                type="number"
                min={0}
                className={inputCls}
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                placeholder="600000"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-sal-max">
                Max Salary
              </label>
              <input
                id="job-sal-max"
                type="number"
                min={0}
                className={inputCls}
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                placeholder="1000000"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-currency">
                Currency
              </label>
              <input
                id="job-currency"
                className={inputCls}
                maxLength={10}
                value={salaryCurrency}
                onChange={(e) => setSalaryCurrency(e.target.value)}
                placeholder="INR"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-notice">
                Max Notice Period (days)
              </label>
              <input
                id="job-notice"
                type="number"
                min={0}
                max={365}
                className={inputCls}
                value={maxNoticePeriodDays}
                onChange={(e) => setMaxNoticePeriodDays(e.target.value)}
                placeholder="30"
              />
            </div>
          </div>

          <div className="max-w-xs">
            <label className="mb-1.5 block font-mono-tech text-xs font-bold uppercase text-[#111111]" htmlFor="job-status">
              Publication Status
            </label>
            <select
              id="job-status"
              className={inputCls}
              value={jobStatus}
              onChange={(e) => setJobStatus(e.target.value as JobStatus)}
            >
              <option value="DRAFT">DRAFT (Hidden from candidates)</option>
              <option value="ACTIVE">ACTIVE (Open for applications)</option>
              <option value="PAUSED">PAUSED</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="swiss-btn inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 font-mono-tech text-xs font-bold uppercase text-[#D4FF38] disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'SAVING...' : isEdit ? 'UPDATE JOB SPEC' : 'PUBLISH JOB SPEC'}
            </button>
            <Link
              to="/hr/dashboard"
              className="swiss-btn bg-[#FFFDF8] px-4 py-2.5 font-mono-tech text-xs font-bold uppercase text-[#111111]"
            >
              CANCEL
            </Link>
          </div>
        </form>
      </SpotlightCard>
    </div>
  );
}
