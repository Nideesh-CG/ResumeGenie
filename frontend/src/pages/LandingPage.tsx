import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileSpreadsheet,
  Award,
  Bot,
  Video,
  FileCheck,
  TrendingUp,
  BrainCircuit,
  Mail
} from 'lucide-react';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 relative overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/10 rounded-full filter blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full filter blur-[120px] pointer-events-none"></div>

      {/* Top Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-brand-600/20 rounded-xl border border-brand-500/30">
            <Sparkles className="w-6 h-6 text-brand-500" />
          </div>
          <span className="font-display font-extrabold text-2xl tracking-tight bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            ResumeGenie
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-1.5"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-semibold text-brand-500 mb-8 animate-pulse">
          <BrainCircuit className="w-4 h-4" />
          The Ultimate Next-Gen Career Intelligence Platform
        </div>
        <h1 className="font-display font-extrabold text-5xl md:text-7xl tracking-tight leading-tight mb-8">
          Land Your Dream Job With{' '}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
            AI Career Copilot
          </span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
          Create ATS-optimized resumes, receive instant feedback, generate personalized cover letters, build career roadmaps, and practice mock interviews with our advanced AI suite.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-2xl font-bold text-lg text-white shadow-xl shadow-violet-500/20 transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            Optimize Your Resume
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-8 py-4 glass hover:bg-white/10 rounded-2xl font-semibold text-lg text-slate-200 hover:text-white transition-all duration-200 flex items-center justify-center"
          >
            Try Demo Login
          </Link>
        </div>

        {/* Floating Mockup Preview */}
        <div className="relative mx-auto max-w-4xl p-2 rounded-3xl border border-white/10 bg-slate-900/50 shadow-2xl backdrop-blur-md">
          <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/10 to-indigo-500/10 rounded-3xl filter blur-xl -z-10"></div>
          <div className="rounded-2xl overflow-hidden border border-white/5 bg-dark-900 aspect-video flex flex-col">
            {/* Mock Header */}
            <div className="h-10 border-b border-white/5 bg-white/5 px-4 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/60"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500/60"></span>
              <span className="w-3 h-3 rounded-full bg-green-500/60"></span>
              <span className="text-[10px] text-slate-500 ml-4 font-mono">https://resumegenie.ai/dashboard</span>
            </div>
            {/* Mock Layout Body */}
            <div className="flex-1 grid grid-cols-5 text-left text-xs text-slate-400">
              {/* Mock Sidebar */}
              <div className="col-span-1 border-r border-white/5 bg-white/2 p-3 space-y-3">
                <div className="h-4 w-16 bg-white/10 rounded-md"></div>
                <div className="space-y-1.5 pt-4">
                  <div className="h-6 bg-brand-500/15 border border-brand-500/20 rounded-md w-full"></div>
                  <div className="h-6 bg-white/5 rounded-md w-full"></div>
                  <div className="h-6 bg-white/5 rounded-md w-full"></div>
                  <div className="h-6 bg-white/5 rounded-md w-full"></div>
                </div>
              </div>
              {/* Mock Main Dashboard */}
              <div className="col-span-4 p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <div className="h-5 w-32 bg-white/15 rounded-md"></div>
                    <div className="h-3 w-48 bg-white/5 rounded-md"></div>
                  </div>
                  <div className="h-7 w-20 bg-brand-600/30 rounded-lg"></div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-2">
                    <div className="h-3 w-16 bg-slate-500 rounded-md"></div>
                    <div className="h-6 w-8 bg-white/20 rounded-md"></div>
                  </div>
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-2">
                    <div className="h-3 w-16 bg-slate-500 rounded-md"></div>
                    <div className="h-6 w-12 bg-white/20 rounded-md"></div>
                  </div>
                  <div className="p-3 bg-brand-500/10 border border-brand-500/20 rounded-xl space-y-2">
                    <div className="h-3 w-20 bg-brand-500/30 rounded-md"></div>
                    <div className="h-6 w-8 bg-brand-500 text-white rounded-md flex items-center justify-center font-bold">87</div>
                  </div>
                </div>
                {/* Chart Mock */}
                <div className="h-28 bg-white/5 border border-white/5 rounded-xl p-3 flex flex-col justify-between">
                  <div className="h-3 w-28 bg-white/10 rounded-md"></div>
                  <div className="flex items-end justify-between gap-1.5 h-16 px-4">
                    <div className="h-10 bg-white/10 rounded-sm w-full"></div>
                    <div className="h-12 bg-white/10 rounded-sm w-full"></div>
                    <div className="h-6 bg-white/10 rounded-sm w-full"></div>
                    <div className="h-14 bg-brand-500 rounded-sm w-full"></div>
                    <div className="h-9 bg-white/10 rounded-sm w-full"></div>
                    <div className="h-16 bg-brand-500 rounded-sm w-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24 border-t border-white/5">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display font-extrabold text-3xl md:text-4xl tracking-tight mb-4">
            Powerful AI-Driven Tools In One Platform
          </h2>
          <p className="text-slate-400">
            Automate the repetitive parts of job hunting. Standardize your resumes, build professional credentials, and fast-track career alignment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-2xl glass border border-white/5 hover:border-brand-500/25 transition-all duration-300 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/25 flex items-center justify-center text-brand-500 mb-6 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">ATS Score Analyzer</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Scan your resume against any job description to compute a matching score, highlight missing keywords, and get custom phrasing recommendations.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl glass border border-white/5 hover:border-brand-500/25 transition-all duration-300 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/25 flex items-center justify-center text-brand-500 mb-6 group-hover:scale-110 transition-transform">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">Smart Resume Builder</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Create structured resumes with drag-and-drop ordering, toggle templates (ATS Friendly, Professional, Modern) instantly, and download as clean PDF exports.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl glass border border-white/5 hover:border-brand-500/25 transition-all duration-300 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/25 flex items-center justify-center text-brand-500 mb-6 group-hover:scale-110 transition-transform">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">Cover Letter Generator</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Draft highly targeted cover letters tailored to your selected resume and target job details in seconds. Edit, save, and download directly.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-2xl glass border border-white/5 hover:border-brand-500/25 transition-all duration-300 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/25 flex items-center justify-center text-brand-500 mb-6 group-hover:scale-110 transition-transform">
              <Video className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">Mock Interview Coach</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Practice role-specific mock questions. Get immediate technical, behavioral, and HR questions with suggested perfect answers.
            </p>
          </div>

          {/* Card 5 */}
          <div className="p-6 rounded-2xl glass border border-white/5 hover:border-brand-500/25 transition-all duration-300 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/25 flex items-center justify-center text-brand-500 mb-6 group-hover:scale-110 transition-transform">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">24/7 AI Career Coach</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Have persistent conversations with an AI coach. Get feedback on career pivots, salary negotiations, resume bullet improvements, and more.
            </p>
          </div>

          {/* Card 6 */}
          <div className="p-6 rounded-2xl glass border border-white/5 hover:border-brand-500/25 transition-all duration-300 group hover:-translate-y-1">
            <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/25 flex items-center justify-center text-brand-500 mb-6 group-hover:scale-110 transition-transform">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg mb-2">30-60-90 Day Roadmaps</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Analyze your skill profile against any target role. Receive clear actionable steps, specific tutorials, and milestones to bridge your skill gap.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 bg-slate-900/40 py-12 text-slate-500 text-sm text-center">
        <p className="mb-2">© {new Date().getFullYear()} ResumeGenie. All rights reserved.</p>
        <p className="text-xs text-slate-600">Powered by advanced Deep Learning Models & NVIDIA NIM Fallback Architecture.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
