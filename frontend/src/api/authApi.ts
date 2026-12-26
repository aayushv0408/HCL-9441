import { axiosClient } from './axiosClient';
import type { AuthResponse, LoginPayload, RegisterPayload, UserProfile } from '../types/auth.types';

export const authApi = {
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const { data } = await axiosClient.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await axiosClient.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  me: async (): Promise<UserProfile> => {
    const { data } = await axiosClient.get<UserProfile>('/auth/me');
    return data;
  },
};
