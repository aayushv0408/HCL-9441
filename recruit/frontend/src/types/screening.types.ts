export type ApplicationStatus = 'APPLIED' | 'SHORTLISTED' | 'ON_HOLD' | 'REJECTED';

export type ScreeningStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type EmailTargetCategory = 'ALL' | 'SHORTLISTED' | 'APPLIED' | 'ON_HOLD' | 'REJECTED';

export type EmailCategory =
  | 'APPLICATION_RECEIVED'
  | 'SHORTLISTED'
  | 'ON_HOLD'
  | 'REJECTED'
  | 'UNDER_REVIEW';

export type EmailDeliveryStatus = 'SENT' | 'SIMULATED' | 'SKIPPED' | 'FAILED';

export interface ScreeningResultDto {
  id: number;
  jobId: number;
  jobTitle: string;
  candidateUserId: number | null;
  applicantName: string | null;
  applicantEmail: string | null;
  originalFileName: string;
  matchScore: number | null;
  matchedSkills: string[];
  missingSkills: string[];
  explanation: string | null;
  improvementTips: string[];
  interviewQuestions?: string[] | null;
  applicationStatus: ApplicationStatus;
  screeningStatus: ScreeningStatus;
  errorMessage: string | null;
  screenedAt: string | null;
  createdAt: string;
}

export interface BatchFileOutcome {
  fileName: string;
  success: boolean;
  resultId?: number | null;
  screeningStatus?: ScreeningStatus;
  matchScore?: number | null;
  error?: string | null;
}

export interface BatchScreeningResponse {
  jobId: number;
  totalFiles: number;
  succeeded: number;
  failed: number;
  outcomes: BatchFileOutcome[];
}

export interface StatusHistoryItem {
  id: number;
  oldStatus: ApplicationStatus;
  newStatus: ApplicationStatus;
  changedByName: string;
  note: string | null;
  changedAt: string;
}

export interface EmailLogItem {
  id: number;
  screeningResultId: number;
  jobId: number;
  recipientName: string | null;
  recipientEmail: string | null;
  category: EmailCategory;
  subject: string;
  customMessage: string | null;
  deliveryStatus: EmailDeliveryStatus;
  errorMessage: string | null;
  sentByName: string;
  sentAt: string;
}

export interface BulkEmailResponse {
  jobId: number;
  targetCategory: EmailTargetCategory;
  totalMatched: number;
  sent: number;
  simulated: number;
  skipped: number;
  failed: number;
  outcomes: EmailLogItem[];
}
