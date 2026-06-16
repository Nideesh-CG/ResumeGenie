import api from '../lib/axios';
import { CareerChatRequest, ChatHistory } from '../types';

export const careerCoachService = {
  chat: async (request: CareerChatRequest): Promise<ChatHistory> => {
    const response = await api.post('/career-coach/chat', request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Chatbot request failed');
  },

  getUserSessions: async (): Promise<string[]> => {
    const response = await api.get('/career-coach/history');
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve chatbot sessions');
  },

  getSessionHistory: async (sessionId: string): Promise<ChatHistory[]> => {
    const response = await api.get(`/career-coach/history/${sessionId}`);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve chat history');
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    const response = await api.delete(`/career-coach/history/${sessionId}`);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete chat session');
    }
  },
};
