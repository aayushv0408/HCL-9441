import { axiosClient } from './axiosClient';
import type { Job, JobPayload, JobStatus, PageResponse } from '../types/job.types';

export const jobApi = {
  listActive: async (keyword = '', page = 0, size = 10): Promise<PageResponse<Job>> => {
    const params: Record<string, string | number> = { page, size };
    if (keyword.trim()) params.keyword = keyword.trim();
    const { data } = await axiosClient.get<PageResponse<Job>>('/jobs', { params });
    return data;
  },

  listMyJobs: async (page = 0, size = 20): Promise<PageResponse<Job>> => {
    const { data } = await axiosClient.get<PageResponse<Job>>('/jobs/my', { params: { page, size } });
    return data;
  },

  getById: async (jobId: number): Promise<Job> => {
    const { data } = await axiosClient.get<Job>(`/jobs/${jobId}`);
    return data;
  },

  create: async (payload: JobPayload): Promise<Job> => {
    const { data } = await axiosClient.post<Job>('/jobs', payload);
    return data;
  },

  update: async (jobId: number, payload: JobPayload): Promise<Job> => {
    const { data } = await axiosClient.put<Job>(`/jobs/${jobId}`, payload);
    return data;
  },

  updateStatus: async (jobId: number, jobStatus: JobStatus): Promise<Job> => {
    const { data } = await axiosClient.patch<Job>(`/jobs/${jobId}/status`, { jobStatus });
    return data;
  },
};
