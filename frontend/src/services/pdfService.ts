import api from '../lib/axios';

export const pdfService = {
  getExportPdfUrl: (resumeId: number, template: string): string => {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
    const accessToken = localStorage.getItem('accessToken');
    return `${baseURL}/export/pdf/${resumeId}?template=${template}&access_token=${accessToken}`;
  },

  downloadPdf: async (resumeId: number, template: string, title = 'resume'): Promise<void> => {
    console.log('Download started for resumeId:', resumeId);
    try {
      const response = await api.get(`/export/pdf/${resumeId}`, {
        params: { template },
        responseType: 'blob',
      });

      // Create a URL and trigger the browser download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `resume_${resumeId}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      console.log('Download completed successfully for resumeId:', resumeId);
    } catch (error: any) {
      console.error('Failed to download PDF resume for resumeId:', resumeId, error);
      let errorMsg = 'Failed to generate and download PDF';
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const parsed = JSON.parse(text);
          if (parsed.message) {
            errorMsg = parsed.message;
          }
        } catch {
          // ignore parsing error, fallback to default
        }
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      } else if (error.message) {
        errorMsg = error.message;
      }
      throw new Error(errorMsg);
    }
  },
};
