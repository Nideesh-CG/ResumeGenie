import api from '../lib/axios';
import { ATSAnalysisRequest, ATSAnalysisResponse, ATSReport, PagedResponse } from '../types';

export const atsService = {
  analyzeResume: async (request: ATSAnalysisRequest): Promise<ATSAnalysisResponse> => {
    const response = await api.post('/ats/analyze', request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'ATS analysis failed');
  },

  getUserReports: async (page = 0, size = 10): Promise<PagedResponse<ATSReport>> => {
    const response = await api.get('/ats/reports', { params: { page, size } });
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve ATS reports');
  },

  getReport: async (id: number): Promise<ATSReport> => {
    const response = await api.get(`/ats/reports/${id}`);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve ATS report');
  },

  parseFile: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/ats/parse-file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to parse file');
  },
};
