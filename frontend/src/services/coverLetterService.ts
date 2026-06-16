import api from '../lib/axios';
import { CoverLetterRequest, CoverLetter, PagedResponse } from '../types';

export const coverLetterService = {
  generateCoverLetter: async (request: CoverLetterRequest): Promise<CoverLetter> => {
    const response = await api.post('/cover-letters/generate', request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to generate cover letter');
  },

  updateCoverLetter: async (id: number, content: string): Promise<CoverLetter> => {
    const response = await api.put(`/cover-letters/${id}`, { content });
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to update cover letter');
  },

  getUserCoverLetters: async (page = 0, size = 10): Promise<PagedResponse<CoverLetter>> => {
    const response = await api.get('/cover-letters', { params: { page, size } });
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve cover letters');
  },

  getCoverLetter: async (id: number): Promise<CoverLetter> => {
    const response = await api.get(`/cover-letters/${id}`);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve cover letter');
  },

  deleteCoverLetter: async (id: number): Promise<void> => {
    const response = await api.delete(`/cover-letters/${id}`);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete cover letter');
    }
  },
};
