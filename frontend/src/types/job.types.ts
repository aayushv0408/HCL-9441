export type JobStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'CLOSED';

export interface Job {
  id: number;
  recruiterId: number;
  recruiterName: string;
  title: string;
  description: string;
  requiredSkills: string[];
  experienceLevel: string | null;
  minExperienceMonths: number | null;
  location: string | null;
  employmentType: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  maxNoticePeriodDays: number | null;
  jobStatus: JobStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JobPayload {
  title: string;
  description: string;
  requiredSkills: string[];
  experienceLevel?: string | null;
  minExperienceMonths?: number | null;
  location?: string | null;
  employmentType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency?: string | null;
  maxNoticePeriodDays?: number | null;
  jobStatus?: JobStatus;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
