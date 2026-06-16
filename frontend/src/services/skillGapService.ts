import api from '../lib/axios';
import { SkillGapRequest, CareerRoadmap, PagedResponse } from '../types';

export const skillGapService = {
  analyzeSkillGap: async (request: SkillGapRequest): Promise<CareerRoadmap> => {
    const response = await api.post('/skill-gap/analyze', request);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Skill gap analysis failed');
  },

  getUserRoadmaps: async (page = 0, size = 10): Promise<PagedResponse<CareerRoadmap>> => {
    const response = await api.get('/skill-gap/roadmaps', { params: { page, size } });
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve career roadmaps');
  },

  getRoadmap: async (id: number): Promise<CareerRoadmap> => {
    const response = await api.get(`/skill-gap/roadmaps/${id}`);
    if (response.data?.success) {
      return response.data.data;
    }
    throw new Error(response.data?.message || 'Failed to retrieve career roadmap');
  },
};
