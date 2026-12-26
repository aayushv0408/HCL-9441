import { axiosClient } from './axiosClient';
import type { PageResponse } from '../types/job.types';
import type {
  ApplicationStatus,
  BatchScreeningResponse,
  BulkEmailResponse,
  EmailLogItem,
  EmailTargetCategory,
  ScreeningResultDto,
  StatusHistoryItem,
} from '../types/screening.types';

export const screeningApi = {
  applyToJob: async (jobId: number, resumeFile: File): Promise<ScreeningResultDto> => {
    const formData = new FormData();
    formData.append('resume', resumeFile);
    const { data } = await axiosClient.post<ScreeningResultDto>(`/jobs/${jobId}/apply`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  myApplications: async (page = 0, size = 20): Promise<PageResponse<ScreeningResultDto>> => {
    const { data } = await axiosClient.get<PageResponse<ScreeningResultDto>>('/applications/my', {
      params: { page, size },
    });
    return data;
  },

  batchScreen: async (jobId: number, files: File[]): Promise<BatchScreeningResponse> => {
    const formData = new FormData();
    formData.append('jobId', String(jobId));
    files.forEach((file) => formData.append('resumes', file));
    const { data } = await axiosClient.post<BatchScreeningResponse>('/screen/batch', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  analyzePending: async (jobId: number): Promise<BatchScreeningResponse> => {
    const { data } = await axiosClient.post<BatchScreeningResponse>(`/jobs/${jobId}/analyze-pending`);
    return data;
  },

  getJobCandidates: async (jobId: number, page = 0, size = 50): Promise<PageResponse<ScreeningResultDto>> => {
    const { data } = await axiosClient.get<PageResponse<ScreeningResultDto>>(`/jobs/${jobId}/candidates`, {
      params: { page, size },
    });
    return data;
  },

  getResultById: async (resultId: number): Promise<ScreeningResultDto> => {
    const { data } = await axiosClient.get<ScreeningResultDto>(`/results/${resultId}`);
    return data;
  },

  getInterviewQuestions: async (resultId: number): Promise<string[]> => {
    const { data } = await axiosClient.get<string[]>(`/results/${resultId}/interview-questions`);
    return data;
  },

  updateStatus: async (
    resultId: number,
    applicationStatus: ApplicationStatus,
    note?: string
  ): Promise<ScreeningResultDto> => {
    const { data } = await axiosClient.patch<ScreeningResultDto>(`/results/${resultId}/status`, {
      applicationStatus,
      note: note?.trim() || null,
    });
    return data;
  },

  getStatusHistory: async (resultId: number): Promise<StatusHistoryItem[]> => {
    const { data } = await axiosClient.get<StatusHistoryItem[]>(`/results/${resultId}/history`);
    return data;
  },

  downloadResume: async (resultId: number, fallbackFilename: string): Promise<void> => {
    const response = await axiosClient.get<Blob>(`/results/${resultId}/resume`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = fallbackFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  sendJobNotifications: async (
    jobId: number,
    targetCategory: EmailTargetCategory,
    subject?: string,
    customMessage?: string
  ): Promise<BulkEmailResponse> => {
    const { data } = await axiosClient.post<BulkEmailResponse>(`/jobs/${jobId}/notify`, {
      targetCategory,
      subject: subject?.trim() || null,
      customMessage: customMessage?.trim() || null,
    });
    return data;
  },

  sendCandidateNotification: async (
    resultId: number,
    subject?: string,
    customMessage?: string
  ): Promise<EmailLogItem> => {
    const { data } = await axiosClient.post<EmailLogItem>(`/results/${resultId}/notify`, {
      subject: subject?.trim() || null,
      customMessage: customMessage?.trim() || null,
    });
    return data;
  },

  getJobEmailLogs: async (jobId: number): Promise<EmailLogItem[]> => {
    const { data } = await axiosClient.get<EmailLogItem[]>(`/jobs/${jobId}/email-logs`);
    return data;
  },

  getResultEmailLogs: async (resultId: number): Promise<EmailLogItem[]> => {
    const { data } = await axiosClient.get<EmailLogItem[]>(`/results/${resultId}/email-logs`);
    return data;
  },
};
