import api from '../lib/axios';
import { ResumeRequest, ResumeResponse, PagedResponse } from '../types';

export const resumeService = {
  createResume: async (request: ResumeRequest): Promise<ResumeResponse> => {
    const response = await api.post('/resumes', request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to create resume');
  },

  updateResume: async (id: number, request: ResumeRequest): Promise<ResumeResponse> => {
    const response = await api.put(`/resumes/${id}`, request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to update resume');
  },

  getResume: async (id: number): Promise<ResumeResponse> => {
    const response = await api.get(`/resumes/${id}`);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve resume');
  },

  getUserResumes: async (page = 0, size = 10, status?: string): Promise<PagedResponse<ResumeResponse>> => {
    const params: Record<string, any> = { page, size };
    if (status) {
      params.status = status;
    }
    const response = await api.get('/resumes', { params });
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve resumes');
  },

  deleteResume: async (id: number): Promise<void> => {
    const response = await api.delete(`/resumes/${id}`);
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete resume');
    }
  },
};
