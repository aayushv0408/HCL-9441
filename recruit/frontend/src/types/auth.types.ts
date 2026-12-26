export type Role = 'HR' | 'CANDIDATE';

export type AccountStatus = 'ACTIVE' | 'DISABLED' | 'PENDING';

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  phone: string | null;
  accountStatus: AccountStatus;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  validationErrors?: Record<string, string> | null;
}
