import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewService } from '../services/interviewService';
import {
  Video,
  Sparkles,
  Award,
  ChevronDown,
  ChevronUp,
  History,
  Bot,
  HelpCircle,
  Lightbulb,
  CheckCircle2
} from 'lucide-react';
import { InterviewSession } from '../types';

const InterviewPrepPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [targetRole, setTargetRole] = useState('');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [questionCount, setQuestionCount] = useState(5);
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null);
  const [expandedQuestionId, setExpandedQuestionId] = useState<number | null>(null);

  // Queries
  const { data: sessionsData, isLoading: loadingSessions } = useQuery({
    queryKey: ['interviewSessions'],
    queryFn: () => interviewService.getUserSessions(0, 10),
  });

  // Mutations
  const startSessionMutation = useMutation({
    mutationFn: interviewService.startSession,
    onSuccess: (data) => {
      setActiveSession(data);
      setExpandedQuestionId(null);
      queryClient.invalidateQueries({ queryKey: ['interviewSessions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      alert('Mock interview prep session generated!');
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to generate prep questions');
    },
  });

  const handleStartSession = () => {
    if (!targetRole.trim()) {
      alert('Target Role is required');
      return;
    }
    startSessionMutation.mutate({
      targetRole,
      difficulty,
      questionCount,
    });
  };

  const sessions = sessionsData?.content || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">
          AI Interview Coach
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Prepare for targeted technical and behavioral interviews. Review AI-curated answers, structural suggestions, and core concepts.
        </p>
      </div>

      {/* Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-5">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Video className="w-5 h-5 text-brand-500" />
              Configure Mock
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="e.g. Senior Backend Architect"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-white text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="EASY">Easy (Conceptual & HR)</option>
                <option value="MEDIUM">Medium (Mixed Technical & Behavioral)</option>
                <option value="HARD">Hard (System Design & Deep Tech)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Number of Questions
                </label>
                <span className="text-xs font-bold text-brand-400">{questionCount}</span>
              </div>
              <input
                type="range"
                min="3"
                max="10"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
            </div>

            <button
              onClick={handleStartSession}
              disabled={startSessionMutation.isPending}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-bold text-sm text-white shadow-lg shadow-violet-500/25 transition-all duration-200"
            >
              {startSessionMutation.isPending ? 'Generating Practice Session...' : 'Generate Questions'}
            </button>
          </div>

          {/* Past Sessions list */}
          <div className="p-6 rounded-2xl glass border border-white/5 space-y-4">
            <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              Practice Sessions
            </h3>
            {loadingSessions ? (
              <p className="text-xs text-slate-500">Loading sessions...</p>
            ) : sessions.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No past sessions.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {sessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => {
                      setActiveSession(session);
                      setExpandedQuestionId(null);
                    }}
                    className="w-full text-left p-3 rounded-xl bg-white/3 hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="overflow-hidden">
                      <h4 className="font-semibold text-slate-300 truncate">{session.targetRole}</h4>
                      <p className="text-[10px] text-slate-500 uppercase">{session.difficulty} • {session.questions?.length || 0} Questions</p>
                    </div>
                    <span className="text-[10px] text-slate-500 text-right shrink-0">
                      {new Date(session.createdAt).toLocaleDateString()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Questions list panel */}
        <div className="lg:col-span-2">
          {activeSession ? (
            <div className="space-y-4">
              <div className="p-4 bg-white/3 rounded-xl border border-white/5 flex justify-between items-center">
                <div>
                  <h4 className="font-display font-bold text-slate-200">{activeSession.targetRole}</h4>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">{activeSession.difficulty} Difficulty</p>
                </div>
                <span className="text-xs text-brand-400 bg-brand-500/10 border border-brand-500/20 px-3 py-1 rounded-full font-semibold">
                  {activeSession.questions?.length || 0} Practice Cards
                </span>
              </div>

              {/* Questions mapping */}
              <div className="space-y-3">
                {activeSession.questions?.map((q, idx) => {
                  const isExpanded = expandedQuestionId === q.id;
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl glass border border-white/5 overflow-hidden transition-all duration-200"
                    >
                      {/* Accordion header */}
                      <button
                        onClick={() => setExpandedQuestionId(isExpanded ? null : q.id)}
                        className="w-full text-left p-5 flex items-start justify-between gap-4"
                      >
                        <div className="flex gap-3">
                          <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-brand-500/15 text-brand-400 text-xs font-bold font-mono mt-0.5">
                            Q{idx + 1}
                          </span>
                          <div>
                            <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider mb-1 block">
                              {q.category}
                            </span>
                            <h4 className="text-sm font-semibold text-slate-200">{q.question}</h4>
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400 shrink-0 mt-1" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 mt-1" />
                        )}
                      </button>

                      {/* Accordion content */}
                      {isExpanded && (
                        <div className="px-5 pb-5 pt-2 border-t border-white/5 bg-slate-900/30 space-y-4 text-xs">
                          {/* Ideal Answer */}
                          <div className="space-y-1.5">
                            <span className="font-bold text-brand-400 flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Ideal Model Answer
                            </span>
                            <p className="text-slate-300 leading-relaxed p-3.5 bg-slate-950/40 rounded-xl border border-white/5">
                              {q.answer}
                            </p>
                          </div>

                          {/* Explanation */}
                          {q.explanation && (
                            <div className="space-y-1.5">
                              <span className="font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
                                <Lightbulb className="w-3.5 h-3.5" />
                                Preparation Tips & Concept Highlights
                              </span>
                              <p className="text-slate-400 leading-relaxed pl-3 border-l-2 border-amber-500/35">
                                {q.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[50vh] rounded-2xl border border-dashed border-white/5 bg-white/2 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <Video className="w-16 h-16 text-slate-600 animate-pulse-slow" />
              <h3 className="font-display font-bold text-lg text-slate-400">Select Practice Session</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Initiate a new role practice mock on the left or select a previous session to review answers.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewPrepPage;
