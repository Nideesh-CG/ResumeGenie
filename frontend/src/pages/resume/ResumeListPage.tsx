import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { resumeService } from '../../services/resumeService';
import { pdfService } from '../../services/pdfService';
import {
  FileText,
  Plus,
  Download,
  Trash2,
  Edit,
  Clock,
  ExternalLink,
  Sparkles,
  AlertCircle,
  Award
} from 'lucide-react';

const ResumeListPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['resumes', page, size, statusFilter],
    queryFn: () => resumeService.getUserResumes(page, size, statusFilter),
  });

  const deleteMutation = useMutation({
    mutationFn: resumeService.deleteResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleDownloadPdf = async (id: number, template: string, title: string) => {
    try {
      await pdfService.downloadPdf(id, template, title);
    } catch (err: any) {
      alert(err.message || 'Failed to generate and download PDF. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Loading your resumes...</p>
      </div>
    );
  }

  const resumes = data?.content || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">
            My Resumes
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Create, edit, manage, and download your professional ATS resumes.
          </p>
        </div>
        <Link
          to="/resumes/new"
          className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Create New Draft
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 py-2">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            statusFilter === ''
              ? 'bg-brand-500/15 border-brand-500/30 text-brand-500'
              : 'border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200'
          }`}
        >
          All Resumes
        </button>
        <button
          onClick={() => setStatusFilter('DRAFT')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            statusFilter === 'DRAFT'
              ? 'bg-brand-500/15 border-brand-500/30 text-brand-500'
              : 'border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200'
          }`}
        >
          Drafts
        </button>
        <button
          onClick={() => setStatusFilter('COMPLETE')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            statusFilter === 'COMPLETE'
              ? 'bg-brand-500/15 border-brand-500/30 text-brand-500'
              : 'border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200'
          }`}
        >
          Completed
        </button>
      </div>

      {/* Grid */}
      {resumes.length === 0 ? (
        <div className="text-center py-16 rounded-2xl glass border border-white/5 space-y-4">
          <FileText className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="font-display font-bold text-lg text-slate-300">No resumes found</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Get started by creating your very first resume draft. Our editor supports AI suggestions inline.
          </p>
          <Link
            to="/resumes/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-lg transition-colors shadow-md"
          >
            <Plus className="w-4 h-4" />
            Build First Resume
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="rounded-2xl glass border border-white/5 hover:border-white/10 p-6 flex flex-col justify-between hover:shadow-xl transition-all duration-200"
            >
              <div className="space-y-4">
                {/* Title and Badge */}
                <div className="flex justify-between items-start gap-2">
                  <div className="overflow-hidden">
                    <h3 className="font-display font-bold text-lg text-slate-200 truncate">{resume.title}</h3>
                    <p className="text-xs text-slate-400 truncate">{resume.targetRole}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider ${
                      resume.status === 'COMPLETE'
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                    }`}
                  >
                    {resume.status}
                  </span>
                </div>

                {/* Info Metadata */}
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-2 border-t border-white/5">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(resume.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-brand-500" />
                    <span className="truncate">{resume.templateType.replace('_', ' ')}</span>
                  </div>
                </div>

                {/* ATS Score Placeholder */}
                <div className="flex items-center justify-between text-xs pt-2 border-t border-white/5">
                  <span className="text-slate-400">ATS Score:</span>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 font-semibold text-[10px] tracking-wider flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    --
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 mt-6 pt-4 border-t border-white/5">
                <Link
                  to={`/resumes/${resume.id}`}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-xs font-semibold text-slate-200 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                  Edit
                </Link>
                <button
                  onClick={() => handleDownloadPdf(resume.id, resume.templateType, resume.title)}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-brand-600/10 hover:bg-brand-600/20 border border-brand-500/20 rounded-xl text-xs font-semibold text-brand-400 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  PDF
                </button>
                <Link
                  to={`/ats?resumeId=${resume.id}`}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/20 rounded-xl text-xs font-semibold text-brand-400 transition-colors"
                >
                  <Award className="w-3.5 h-3.5" />
                  ATS Scan
                </Link>
                <button
                  onClick={() => handleDelete(resume.id)}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/20 rounded-xl text-xs font-semibold text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination (If applicable) */}
      {data && data.totalPages > 1 && (
        <div className="flex justify-end gap-2 pt-4">
          <button
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1.5 rounded-lg glass text-xs font-semibold disabled:opacity-50 transition-all"
          >
            Prev
          </button>
          <span className="text-xs text-slate-400 flex items-center px-2">
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            disabled={data.last}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1.5 rounded-lg glass text-xs font-semibold disabled:opacity-50 transition-all"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ResumeListPage;
