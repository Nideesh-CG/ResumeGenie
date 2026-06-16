import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { atsService } from '../services/atsService';
import { resumeService } from '../services/resumeService';
import {
  ShieldCheck,
  FileText,
  Briefcase,
  Building,
  CheckCircle,
  XCircle,
  AlertTriangle,
  History,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { ATSAnalysisResponse, ATSReport } from '../types';

const ATSAnalyzerPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [activeReport, setActiveReport] = useState<ATSAnalysisResponse | null>(null);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [isParsingJd, setIsParsingJd] = useState(false);

  useEffect(() => {
    const resumeIdParam = searchParams.get('resumeId');
    if (resumeIdParam) {
      setSelectedResumeId(resumeIdParam);
    }
  }, [searchParams]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'resume' | 'jd') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (target === 'resume') {
      setIsParsingResume(true);
      try {
        const text = await atsService.parseFile(file);
        setResumeText(text);
      } catch (err: any) {
        alert(err.message || 'Failed to parse resume file');
      } finally {
        setIsParsingResume(false);
      }
    } else {
      setIsParsingJd(true);
      try {
        const text = await atsService.parseFile(file);
        setJobDescription(text);
      } catch (err: any) {
        alert(err.message || 'Failed to parse job description file');
      } finally {
        setIsParsingJd(false);
      }
    }
  };

  // Queries
  const { data: resumesData } = useQuery({
    queryKey: ['resumesDropdown'],
    queryFn: () => resumeService.getUserResumes(0, 100),
  });

  const { data: reportsData, isLoading: loadingReports } = useQuery({
    queryKey: ['atsReports'],
    queryFn: () => atsService.getUserReports(0, 10),
  });

  // Mutations
  const analyzeMutation = useMutation({
    mutationFn: atsService.analyzeResume,
    onSuccess: (data) => {
      setActiveReport(data);
      queryClient.invalidateQueries({ queryKey: ['atsReports'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      alert('ATS Analysis completed!');
    },
    onError: (err: any) => {
      alert(err.message || 'ATS scan failed');
    },
  });

  const handleAnalyze = () => {
    if (!jobDescription.trim()) {
      alert('Job Description is required');
      return;
    }
    if (!selectedResumeId && !resumeText.trim()) {
      alert('Please select an existing resume or paste your resume text');
      return;
    }

    analyzeMutation.mutate({
      resumeId: selectedResumeId ? Number(selectedResumeId) : undefined,
      resumeText: selectedResumeId ? undefined : resumeText,
      jobTitle: jobTitle || undefined,
      companyName: companyName || undefined,
      jobDescription,
    });
  };

  const handleSelectReport = (report: ATSReport) => {
    // Reconstruct response object from serialized fields
    setActiveReport({
      atsScore: report.atsScore,
      keywordMatchPercentage: report.keywordMatchPercentage,
      matchedKeywords: (report.matchedKeywords as any) || [],
      missingKeywords: (report.missingKeywords as any) || [],
      missingSkills: (report.missingSkills as any) || [],
      suggestions: (report.suggestions as any) || [],
      readabilityScore: report.readabilityScore,
    });
  };

  const resumes = resumesData?.content || [];
  const reports = reportsData?.content || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">
          ATS Resume Optimizer
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Match your resume against specific job listings. Discover missing keywords and raise your recruiter visibility.
        </p>
      </div>

      {/* Main Grid: Form and Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-5">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-500" />
              Configure Analysis
            </h3>

            {/* Resume Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Choose Resume Source
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => {
                  setSelectedResumeId(e.target.value);
                  if (e.target.value) setResumeText('');
                }}
                className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-white text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">-- Paste Raw Text Instead --</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.targetRole})
                  </option>
                ))}
              </select>
            </div>

            {/* Raw Resume Text (if no template selected) */}
            {!selectedResumeId && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    {isParsingResume ? 'Parsing Document...' : 'Or Upload Resume Document (PDF, DOCX, TXT)'}
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    disabled={isParsingResume}
                    onChange={(e) => handleFileUpload(e, 'resume')}
                    className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-600/10 file:text-brand-400 hover:file:bg-brand-600/20 file:transition-all cursor-pointer bg-slate-900/40 p-2 rounded-xl border border-white/10 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Paste Resume Content
                  </label>
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    rows={6}
                    className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    placeholder="Paste work history, summary, skills..."
                  />
                </div>
              </div>
            )}

            {/* Target Job Title & Company */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="e.g. Frontend Engineer"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Company
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="e.g. Google"
                />
              </div>
            </div>

            {/* Job Description Text */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  {isParsingJd ? 'Parsing Document...' : 'Or Upload Job Description (PDF, DOCX, TXT)'}
                </label>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  disabled={isParsingJd}
                  onChange={(e) => handleFileUpload(e, 'jd')}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-600/10 file:text-brand-400 hover:file:bg-brand-600/20 file:transition-all cursor-pointer bg-slate-900/40 p-2 rounded-xl border border-white/10 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Job Description
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  placeholder="Paste the full job posting requirements and description here..."
                />
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-bold text-sm text-white shadow-lg shadow-violet-500/25 transition-all duration-200"
            >
              {analyzeMutation.isPending ? 'Performing Deep AI Scan...' : 'Analyze Matching Score'}
            </button>
          </div>

          {/* Past History */}
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
            <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              Recent Scans
            </h3>
            {loadingReports ? (
              <p className="text-xs text-slate-500">Loading history...</p>
            ) : reports.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No past reports available.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {reports.map((report) => (
                  <button
                    key={report.id}
                    onClick={() => handleSelectReport(report)}
                    className="w-full text-left p-3 rounded-xl bg-white/3 hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="overflow-hidden">
                      <h4 className="font-semibold text-slate-300 truncate">{report.jobTitle || 'Job Scan'}</h4>
                      <p className="text-[10px] text-slate-500 truncate">{report.companyName || 'Unknown Corp'}</p>
                    </div>
                    <span className="font-bold text-brand-400 shrink-0 font-mono bg-brand-500/10 border border-brand-500/20 px-2 py-0.5 rounded">
                      {report.atsScore}%
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-2">
          {activeReport ? (
            <div className="space-y-6">
              {/* Score Header Card */}
              <div className="p-6 rounded-2xl glass border border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
                <div className="flex flex-col items-center justify-center p-4 bg-white/2 border border-white/5 rounded-2xl">
                  <span className="text-xs text-slate-400 uppercase font-semibold mb-2">ATS Score</span>
                  <div className="relative flex items-center justify-center">
                    {/* Ring score */}
                    <div className="w-24 h-24 rounded-full border-8 border-white/5 flex items-center justify-center font-display font-extrabold text-3xl text-brand-400 shadow-inner">
                      {activeReport.atsScore}%
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-3">
                  <h3 className="font-display font-bold text-xl text-white">Analysis Complete</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Based on our parser scan, your content matches {activeReport.keywordMatchPercentage}% of the job requirements. Readability is scored at {activeReport.readabilityScore}/100.
                  </p>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      {activeReport.matchedKeywords?.length || 0} Matches
                    </span>
                    <span className="text-red-400 bg-red-400/10 border border-red-400/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" />
                      {activeReport.missingKeywords?.length || 0} Missing
                    </span>
                  </div>
                </div>
              </div>

              {/* Suggestions list */}
              <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-500" />
                  AI Improvement Recommendations
                </h3>
                {activeReport.suggestions && activeReport.suggestions.length > 0 ? (
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    {activeReport.suggestions.map((s, idx) => (
                      <li key={idx} className="flex gap-2.5 items-start p-2 bg-white/2 border border-white/3 rounded-lg">
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500 italic">No recommendations. Your resume is exceptionally matching!</p>
                )}
              </div>

              {/* Keywords Split Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Missing */}
                <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
                  <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-red-500" />
                    Missing Critical Keywords
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeReport.missingKeywords && activeReport.missingKeywords.length > 0 ? (
                      activeReport.missingKeywords.map((kw, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg font-medium">
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500 italic">None</span>
                    )}
                  </div>
                </div>

                {/* Matched */}
                <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
                  <h4 className="font-display font-bold text-sm text-white flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    Matched Keywords
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeReport.matchedKeywords && activeReport.matchedKeywords.length > 0 ? (
                      activeReport.matchedKeywords.map((kw, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg font-medium">
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500 italic">None</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[50vh] rounded-2xl border border-dashed border-white/5 bg-white/2 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <ShieldCheck className="w-16 h-16 text-slate-600 animate-pulse-slow" />
              <h3 className="font-display font-bold text-lg text-slate-400">Ready for Scan</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Paste a target job posting, configure your resume source, and trigger the parser analysis above.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ATSAnalyzerPage;
