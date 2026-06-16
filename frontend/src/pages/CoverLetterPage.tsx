import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { coverLetterService } from '../services/coverLetterService';
import { resumeService } from '../services/resumeService';
import {
  Mail,
  FileText,
  Plus,
  Trash2,
  Save,
  Building,
  Sparkles,
  Briefcase,
  History,
  Copy,
  Check
} from 'lucide-react';
import { CoverLetter } from '../types';

const CoverLetterPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [activeLetter, setActiveLetter] = useState<CoverLetter | null>(null);
  const [copied, setCopied] = useState(false);

  // Queries
  const { data: resumesData } = useQuery({
    queryKey: ['resumesDropdown'],
    queryFn: () => resumeService.getUserResumes(0, 100),
  });

  const { data: lettersData, isLoading: loadingLetters } = useQuery({
    queryKey: ['coverLetters'],
    queryFn: () => coverLetterService.getUserCoverLetters(0, 10),
  });

  // Mutations
  const generateMutation = useMutation({
    mutationFn: coverLetterService.generateCoverLetter,
    onSuccess: (data) => {
      setActiveLetter(data);
      queryClient.invalidateQueries({ queryKey: ['coverLetters'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      alert('Cover letter generated!');
    },
    onError: (err: any) => {
      alert(err.message || 'Generation failed');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, content }: { id: number; content: string }) =>
      coverLetterService.updateCoverLetter(id, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coverLetters'] });
      alert('Changes saved!');
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to save letter');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: coverLetterService.deleteCoverLetter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coverLetters'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      if (activeLetter) setActiveLetter(null);
    },
  });

  const handleGenerate = () => {
    if (!companyName.trim() || !jobTitle.trim() || !jobDescription.trim()) {
      alert('Company Name, Job Title, and Job Description are required');
      return;
    }

    generateMutation.mutate({
      resumeId: selectedResumeId ? Number(selectedResumeId) : undefined,
      companyName,
      jobTitle,
      jobDescription,
    });
  };

  const handleSave = () => {
    if (!activeLetter) return;
    updateMutation.mutate({
      id: activeLetter.id,
      content: activeLetter.content,
    });
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this cover letter?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCopy = () => {
    if (!activeLetter) return;
    navigator.clipboard.writeText(activeLetter.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resumes = resumesData?.content || [];
  const letters = lettersData?.content || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">
          Cover Letter Generator
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Draft highly personalized, tailored cover letters instantly using extracted details from your selected resume.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-5">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-brand-500" />
              Generator Options
            </h3>

            {/* Resume Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Extract Details From
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">-- No Resume (General AI Draft) --</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Job Title & Company */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Target Company
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Building className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="e.g. Stripe"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Target Job Title
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Briefcase className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="e.g. Lead React Developer"
                />
              </div>
            </div>

            {/* Job Description Text */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Job Description / Details
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={8}
                className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="Paste the target job description requirements here to guide the AI..."
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-bold text-sm text-white shadow-lg shadow-violet-500/25 transition-all duration-200"
            >
              {generateMutation.isPending ? 'Drafting Cover Letter...' : 'Generate Cover Letter'}
            </button>
          </div>

          {/* Past History */}
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
            <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              History
            </h3>
            {loadingLetters ? (
              <p className="text-xs text-slate-500">Loading...</p>
            ) : letters.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No past letters.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {letters.map((letter) => (
                  <button
                    key={letter.id}
                    onClick={() => setActiveLetter(letter)}
                    className="w-full text-left p-3 rounded-xl bg-white/3 hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="overflow-hidden">
                      <h4 className="font-semibold text-slate-300 truncate">{letter.companyName}</h4>
                      <p className="text-[10px] text-slate-500 truncate">{letter.jobTitle}</p>
                    </div>
                    <button
                      onClick={(e) => handleDelete(letter.id, e)}
                      className="p-1.5 hover:bg-red-500/10 text-slate-500 hover:text-red-400 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Editor Column */}
        <div className="lg:col-span-2">
          {activeLetter ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white/3 p-4 rounded-xl border border-white/5">
                <div className="overflow-hidden">
                  <h4 className="font-display font-bold text-base text-slate-200 truncate">{activeLetter.companyName}</h4>
                  <p className="text-xs text-slate-400 truncate">{activeLetter.jobTitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="p-2.5 glass hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all flex items-center gap-1.5 text-xs font-semibold"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={updateMutation.isPending}
                    className="p-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <Save className="w-4 h-4" />
                    {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>

              {/* Editor Textarea */}
              <div className="relative rounded-2xl border border-white/5 bg-slate-900/50 p-6">
                <textarea
                  value={activeLetter.content}
                  onChange={(e) => setActiveLetter({ ...activeLetter, content: e.target.value })}
                  rows={22}
                  className="w-full bg-transparent border-0 resize-none text-slate-300 text-sm font-sans leading-relaxed focus:outline-none focus:ring-0"
                />
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[50vh] rounded-2xl border border-dashed border-white/5 bg-white/2 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <Mail className="w-16 h-16 text-slate-600 animate-pulse-slow" />
              <h3 className="font-display font-bold text-lg text-slate-400">Ready to Generate</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Provide details on the target role and company requirements on the left, then click generate.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverLetterPage;
