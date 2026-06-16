import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { skillGapService } from '../services/skillGapService';
import {
  Award,
  BookOpen,
  History,
  TrendingUp,
  Map,
  Plus,
  X,
  Target,
  Compass,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import { CareerRoadmap } from '../types';

const SkillGapPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [skillInput, setSkillInput] = useState('');
  const [currentSkills, setCurrentSkills] = useState<string[]>(['HTML', 'CSS', 'JavaScript']);
  const [targetRole, setTargetRole] = useState('');
  const [activeRoadmap, setActiveRoadmap] = useState<CareerRoadmap | null>(null);
  
  // Roadmap visual tabs
  const [roadmapTab, setRoadmapTab] = useState<'30' | '60' | '90'>('30');

  // Queries
  const { data: roadmapsData, isLoading: loadingRoadmaps } = useQuery({
    queryKey: ['roadmaps'],
    queryFn: () => skillGapService.getUserRoadmaps(0, 10),
  });

  // Mutations
  const analyzeMutation = useMutation({
    mutationFn: skillGapService.analyzeSkillGap,
    onSuccess: (data) => {
      setActiveRoadmap(data);
      queryClient.invalidateQueries({ queryKey: ['roadmaps'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      alert('Skill Gap Analysis completed!');
    },
    onError: (err: any) => {
      alert(err.message || 'Analysis failed');
    },
  });

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillInput.trim()) return;
    if (!currentSkills.includes(skillInput.trim())) {
      setCurrentSkills([...currentSkills, skillInput.trim()]);
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    setCurrentSkills(currentSkills.filter((s) => s !== skill));
  };

  const handleAnalyze = () => {
    if (!targetRole.trim()) {
      alert('Target Role is required');
      return;
    }
    if (currentSkills.length === 0) {
      alert('Please add at least one current skill');
      return;
    }

    analyzeMutation.mutate({
      currentSkills,
      targetRole,
    });
  };

  const roadmaps = roadmapsData?.content || [];

  // Parse JSON fields safely
  const parseJsonField = (field: any): any[] => {
    if (!field) return [];
    if (Array.isArray(field)) return field;
    try {
      if (typeof field === 'string') {
        const parsed = JSON.parse(field);
        return Array.isArray(parsed) ? parsed : [];
      }
      return [];
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">
          Skill Gap Analyzer
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Bridge your professional gaps. Contrast your capabilities with target positions and generate milestones.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form and history */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-5">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-brand-500" />
              Configure Role
            </h3>

            {/* Target Role */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="e.g. Senior DevOps Engineer"
              />
            </div>

            {/* Current Skills list builder */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Your Current Skills
              </label>
              <form onSubmit={handleAddSkill} className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:outline-none"
                  placeholder="Type a skill..."
                />
                <button
                  type="submit"
                  className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 rounded-xl transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1 bg-slate-950/40 rounded-xl border border-white/5">
                {currentSkills.length === 0 ? (
                  <span className="text-[10px] text-slate-600 italic p-2">No skills added.</span>
                ) : (
                  currentSkills.map((s, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-slate-300 font-medium"
                    >
                      {s}
                      <button type="button" onClick={() => handleRemoveSkill(s)}>
                        <X className="w-3 h-3 hover:text-red-400 transition-colors" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-bold text-sm text-white shadow-lg shadow-violet-500/25 transition-all duration-200"
            >
              {analyzeMutation.isPending ? 'Generating Roadmap...' : 'Analyze Skill Gap'}
            </button>
          </div>

          {/* Past History */}
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
            <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              Saved Roadmaps
            </h3>
            {loadingRoadmaps ? (
              <p className="text-xs text-slate-500">Loading...</p>
            ) : roadmaps.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No past roadmaps.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {roadmaps.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setActiveRoadmap(r)}
                    className="w-full text-left p-3 rounded-xl bg-white/3 hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="overflow-hidden">
                      <h4 className="font-semibold text-slate-300 truncate">{r.targetRole}</h4>
                      <p className="text-[10px] text-slate-500 uppercase">Gap: {parseJsonField(r.missingSkills).length} Skills</p>
                    </div>
                    <span className="text-[10px] text-slate-500 shrink-0">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Results page */}
        <div className="lg:col-span-2">
          {activeRoadmap ? (
            <div className="space-y-6">
              {/* Gap Header */}
              <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
                <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-brand-500" />
                  Gap Analysis for {activeRoadmap.targetRole}
                </h3>
                <div className="space-y-3">
                  <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Missing skills to acquire
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {parseJsonField(activeRoadmap.missingSkills).map((s, idx) => (
                      <span key={idx} className="text-xs px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg font-medium">
                        {typeof s === 'object' && s !== null ? (s.skill || JSON.stringify(s)) : String(s)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 30-60-90 Day Milestones */}
              <div className="rounded-2xl glass border border-white/5 overflow-hidden">
                {/* Accordion tabs headers */}
                <div className="flex border-b border-white/5 bg-white/2">
                  {[
                    { id: '30', label: '30-Day Plan' },
                    { id: '60', label: '60-Day Plan' },
                    { id: '90', label: '90-Day Plan' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setRoadmapTab(tab.id as any)}
                      className={`flex-1 py-3 text-center text-xs font-bold transition-all border-b-2 ${
                        roadmapTab === tab.id
                          ? 'border-brand-500 text-brand-400 bg-white/2'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                {/* Tab content text */}
                <div className="p-6 text-sm text-slate-300 leading-relaxed font-mono whitespace-pre-line bg-slate-900/30">
                  {roadmapTab === '30' && activeRoadmap.roadmap30Day}
                  {roadmapTab === '60' && activeRoadmap.roadmap60Day}
                  {roadmapTab === '90' && activeRoadmap.roadmap90Day}
                </div>
              </div>

              {/* Recommendations and Priority Ranking grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
                  <h4 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-brand-400" />
                    Learning Recommendations
                  </h4>
                  <div className="space-y-3">
                    {parseJsonField(activeRoadmap.recommendations).length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No recommendations generated.</p>
                    ) : (
                      parseJsonField(activeRoadmap.recommendations).map((rec, idx) => {
                        const isObj = typeof rec === 'object' && rec !== null;
                        const skill = isObj ? rec.skill : rec;
                        const course = isObj ? rec.course : '';
                        const platform = isObj ? rec.platform : '';
                        const priority = isObj ? rec.priority : '';

                        return (
                          <div key={idx} className="p-3 bg-white/2 border border-white/5 rounded-xl space-y-2 hover:bg-white/3 transition-all">
                            <div className="text-xs space-y-2">
                              <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Skill:</div>
                                <div className="text-sm font-semibold text-white">{typeof skill === 'object' ? JSON.stringify(skill) : String(skill || 'N/A')}</div>
                              </div>
                              {course && (
                                <div>
                                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Course:</div>
                                  <div className="text-xs text-slate-300 font-medium">{typeof course === 'object' ? JSON.stringify(course) : String(course)}</div>
                                </div>
                              )}
                              {platform && (
                                <div>
                                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Platform:</div>
                                  <div className="text-xs text-slate-300 font-medium">{typeof platform === 'object' ? JSON.stringify(platform) : String(platform)}</div>
                                </div>
                              )}
                              {priority && (
                                <div>
                                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Priority:</div>
                                  <div className={`text-xs font-bold uppercase tracking-wider ${
                                    String(priority).toLowerCase() === 'high' || String(priority).toLowerCase() === 'critical'
                                      ? 'text-red-400'
                                      : String(priority).toLowerCase() === 'medium'
                                      ? 'text-amber-400'
                                      : 'text-emerald-400'
                                  }`}>{typeof priority === 'object' ? JSON.stringify(priority) : String(priority)}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
                  <h4 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-amber-400" />
                    Skill Priority Ranking
                  </h4>
                  <div className="space-y-2">
                    {parseJsonField(activeRoadmap.priorityRanking).length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No priority ranking available.</p>
                    ) : (
                      parseJsonField(activeRoadmap.priorityRanking).map((pr, idx) => {
                        const isObj = typeof pr === 'object' && pr !== null;
                        const skill = isObj ? pr.skill : pr;
                        const importance = isObj ? (pr.importance || pr.priority || '') : '';

                        return (
                          <div key={idx} className="flex items-center justify-between p-2.5 bg-white/2 border border-white/5 rounded-xl hover:bg-white/3 transition-all">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-brand-400 text-xs">{idx + 1}.</span>
                              <span className="font-medium text-slate-200 text-xs">{typeof skill === 'object' ? JSON.stringify(skill) : String(skill || 'N/A')}</span>
                            </div>
                            {importance && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                String(importance).toLowerCase() === 'critical' || String(importance).toLowerCase() === 'high'
                                  ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  : String(importance).toLowerCase() === 'medium'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}>
                                {typeof importance === 'object' ? JSON.stringify(importance) : String(importance)}
                              </span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[50vh] rounded-2xl border border-dashed border-white/5 bg-white/2 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <Award className="w-16 h-16 text-slate-600 animate-pulse-slow" />
              <h3 className="font-display font-bold text-lg text-slate-400">Skill Alignment Ready</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Add your current skill keywords and enter your target role on the left to map your learning roadmap.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillGapPage;
