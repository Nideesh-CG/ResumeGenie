import api from '../lib/axios';
import { InterviewPrepRequest, InterviewSession, PagedResponse } from '../types';

export const interviewService = {
  startSession: async (request: InterviewPrepRequest): Promise<InterviewSession> => {
    const response = await api.post('/interviews/sessions', request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to start interview session');
  },

  getUserSessions: async (page = 0, size = 10): Promise<PagedResponse<InterviewSession>> => {
    const response = await api.get('/interviews/sessions', { params: { page, size } });
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve interview sessions');
  },

  getSession: async (id: number): Promise<InterviewSession> => {
    const response = await api.get(`/interviews/sessions/${id}`);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve interview session');
  },
};
