import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { careerCoachService } from '../services/careerCoachService';
import {
  Bot,
  Send,
  Plus,
  Trash2,
  User,
  History,
  MessageSquare,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { ChatHistory } from '../types';

const CareerCoachPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [sessionId, setSessionId] = useState<string>('');
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<ChatHistory[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Queries
  const { data: sessions, isLoading: loadingSessions } = useQuery({
    queryKey: ['chatSessions'],
    queryFn: careerCoachService.getUserSessions,
  });

  // Load session history when sessionId changes
  const { data: historyData, refetch: refetchHistory } = useQuery({
    queryKey: ['chatHistory', sessionId],
    queryFn: () => careerCoachService.getSessionHistory(sessionId),
    enabled: !!sessionId,
  });

  // Populate messages list when history data returns
  useEffect(() => {
    if (historyData) {
      setMessages(historyData);
    } else {
      setMessages([]);
    }
  }, [historyData]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Mutations
  const chatMutation = useMutation({
    mutationFn: careerCoachService.chat,
    onMutate: async (newChat) => {
      // Optimistic update user message
      const tempMsg: ChatHistory = {
        id: Date.now(),
        sessionId: sessionId || 'temp',
        role: 'USER',
        message: newChat.message,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempMsg]);
    },
    onSuccess: (data) => {
      setMessages((prev) => {
        // Replace temp list with actual database persisted state or append assistant response
        const filtered = prev.filter((m) => m.role === 'USER');
        // Ensure user message matches database entry
        // and append assistant response
        if (!sessionId) {
          setSessionId(data.sessionId);
        }
        return [...filtered, data];
      });
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
      queryClient.invalidateQueries({ queryKey: ['chatHistory', data.sessionId] });
    },
    onError: (err: any) => {
      alert(err.message || 'Chatbot failed to reply');
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: careerCoachService.deleteSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
      setSessionId('');
      setMessages([]);
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || chatMutation.isPending) return;

    chatMutation.mutate({
      sessionId: sessionId || undefined,
      message: inputMessage,
    });
    setInputMessage('');
  };

  const handleStartNewSession = () => {
    setSessionId('');
    setMessages([]);
  };

  const handleDeleteSession = (sid: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Delete this chat conversation history?')) {
      deleteSessionMutation.mutate(sid);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight">
          AI Career Coach
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Chat 24/7 with our specialized intelligence coach about pivots, salary negotiations, resume edits, and job interviews.
        </p>
      </div>

      {/* Chat interface layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[70vh]">
        {/* Session history list sidebar */}
        <div className="lg:col-span-1 p-5 rounded-2xl glass border border-white/5 flex flex-col justify-between overflow-hidden">
          <div className="space-y-4 flex-1 flex flex-col overflow-hidden">
            <div className="flex justify-between items-center shrink-0">
              <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                <History className="w-4 h-4 text-slate-400" />
                Conversations
              </h3>
              <button
                onClick={handleStartNewSession}
                className="p-1.5 hover:bg-brand-500/10 text-brand-400 border border-brand-500/20 hover:border-brand-500/40 rounded-lg flex items-center gap-1"
                title="New Chat"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {loadingSessions ? (
                <p className="text-xs text-slate-500 italic">Loading chats...</p>
              ) : !sessions || sessions.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No past conversations.</p>
              ) : (
                sessions.map((sid) => {
                  const isActive = sessionId === sid;
                  return (
                    <button
                      key={sid}
                      onClick={() => setSessionId(sid)}
                      className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs transition-all ${
                        isActive
                          ? 'bg-brand-500/10 border-brand-500/25 text-brand-400 font-semibold'
                          : 'bg-white/2 border-transparent hover:bg-white/5 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate flex items-center gap-2">
                        <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                        Session {sid.substring(0, 8)}
                      </span>
                      <button
                        onClick={(e) => handleDeleteSession(sid, e)}
                        className="p-1 text-slate-500 hover:text-red-400 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Chat message thread panel */}
        <div className="lg:col-span-3 rounded-2xl glass border border-white/5 flex flex-col overflow-hidden h-full">
          {/* Thread messages window */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="p-4 bg-brand-500/10 border border-brand-500/20 rounded-full animate-bounce">
                  <Bot className="w-12 h-12 text-brand-500" />
                </div>
                <div className="max-w-md space-y-2">
                  <h3 className="font-display font-bold text-lg text-slate-200">Talk to your Career Coach</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Say something like: "How do I explain a 6-month employment gap?" or "Can you write a bullet point for a React developer optimizing bundle sizes?"
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.role === 'USER';
                  return (
                    <div key={msg.id} className={`flex items-start gap-3 ${isUser ? 'justify-end' : ''}`}>
                      {/* Avatar */}
                      {!isUser && (
                        <div className="w-8 h-8 rounded-lg bg-brand-600/15 border border-brand-500/25 flex items-center justify-center text-brand-400 shrink-0 mt-0.5">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}
                      <div className={`p-4 rounded-2xl max-w-[80%] text-xs leading-relaxed border ${
                        isUser
                          ? 'bg-brand-600/20 border-brand-500/20 text-slate-200 rounded-tr-none'
                          : 'bg-white/3 border-white/5 text-slate-300 rounded-tl-none'
                      }`}>
                        {msg.message}
                      </div>
                      {isUser && (
                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 shrink-0 mt-0.5">
                          <User className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  );
                })}
                {/* Typing Indicator */}
                {chatMutation.isPending && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-600/15 border border-brand-500/25 flex items-center justify-center text-brand-400 shrink-0">
                      <Bot className="w-4 h-4 animate-bounce" />
                    </div>
                    <div className="p-3 px-4 rounded-2xl bg-white/3 border border-white/5 rounded-tl-none flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          {/* Form input controls */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-white/5 bg-slate-900/40 flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 px-4 py-3 bg-slate-950 border border-white/10 rounded-xl text-white text-xs placeholder-slate-600 focus:ring-1 focus:ring-brand-500 focus:outline-none"
              placeholder="Ask the coach about career progression..."
            />
            <button
              type="submit"
              disabled={chatMutation.isPending || !inputMessage.trim()}
              className="p-3 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-xl shadow-md transition-all shrink-0 flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CareerCoachPage;
