import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import {
  FileText,
  ShieldCheck,
  Mail,
  Video,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Sparkles,
  Map,
  Compass
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

// Mock chart data representing ATS optimization progress
const activityData = [
  { name: 'Week 1', score: 65 },
  { name: 'Week 2', score: 72 },
  { name: 'Week 3', score: 70 },
  { name: 'Week 4', score: 81 },
  { name: 'Week 5', score: 78 },
  { name: 'Week 6', score: 88 },
];

const DashboardPage: React.FC = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: dashboardService.getStats,
  });

  const quickActions = [
    { title: 'Build Resume', desc: 'Create a new ATS-ready resume', link: '/resumes/new', icon: Plus, color: 'from-violet-500 to-fuchsia-500' },
    { title: 'ATS Analysis', desc: 'Scan and match against job descriptions', link: '/ats', icon: ShieldCheck, color: 'from-blue-500 to-indigo-500' },
    { title: 'Cover Letter', desc: 'Generate target company introduction letters', link: '/cover-letters', icon: Mail, color: 'from-emerald-500 to-teal-500' },
    { title: 'Mock Interview', desc: 'Generate custom AI prep questions', link: '/interview-prep', icon: Video, color: 'from-orange-500 to-amber-500' },
  ];

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Loading career insights...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Greeting */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">
            Career Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Analyze your progress, build resume content, and optimize your application flow.
          </p>
        </div>
        <Link
          to="/resumes/new"
          className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          New Resume
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat 1 */}
        <div className="p-6 rounded-2xl glass border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Resumes</span>
            <h3 className="font-display font-bold text-3xl text-white">{stats?.totalResumes || 0}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-brand-500">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 2 */}
        <div className="p-6 rounded-2xl glass border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Average ATS Score</span>
            <h3 className="font-display font-bold text-3xl text-white">
              {stats?.averageAtsScore ? Math.round(stats.averageAtsScore) : 0}%
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 3 */}
        <div className="p-6 rounded-2xl glass border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Cover Letters</span>
            <h3 className="font-display font-bold text-3xl text-white">{stats?.coverLettersGenerated || 0}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Mail className="w-6 h-6" />
          </div>
        </div>

        {/* Stat 4 */}
        <div className="p-6 rounded-2xl glass border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Interview Sessions</span>
            <h3 className="font-display font-bold text-3xl text-white">{stats?.interviewSessions || 0}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Video className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Chart and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Card */}
        <div className="lg:col-span-2 p-6 rounded-2xl glass border border-white/5 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-500" />
              <h3 className="font-display font-bold text-lg text-white">ATS Optimization Trend</h3>
            </div>
            <span className="text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full font-medium">
              +23% score lift
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.03)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#scoreGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
          <h3 className="font-display font-bold text-lg text-white">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-3">
            {quickActions.map((action, idx) => {
              const Icon = action.icon;
              return (
                <Link
                  key={idx}
                  to={action.link}
                  className="flex items-center gap-3.5 p-3 rounded-xl bg-white/3 border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all duration-200 group"
                >
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-tr ${action.color} flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <h4 className="font-semibold text-sm text-slate-200 group-hover:text-white transition-colors">{action.title}</h4>
                    <p className="text-xs text-slate-400 truncate">{action.desc}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-brand-500 transition-colors" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mini Feature Showcase */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-violet-900/20 via-indigo-900/10 to-transparent border border-brand-500/15 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand-400 font-semibold text-sm">
            <Compass className="w-4 h-4 animate-spin-slow" />
            AI Career Roadmap Feature Released
          </div>
          <p className="text-xs text-slate-400 max-w-xl">
            Want to see how your skills compare against Senior or Lead positions? Get a complete 30-60-90 day skill gap alignment guide now.
          </p>
        </div>
        <Link
          to="/skill-gap"
          className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-lg shadow-md transition-all flex items-center gap-1 shrink-0"
        >
          Check Skill Gaps
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default DashboardPage;
