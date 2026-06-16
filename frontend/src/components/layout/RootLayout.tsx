import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  Home,
  FileText,
  ShieldAlert,
  Mail,
  Bot,
  MapPin,
  Settings,
  LogOut,
  Menu,
  X,
  User,
  Sparkles,
  Award,
  Video
} from 'lucide-react';

const RootLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'Resumes', path: '/resumes', icon: FileText },
    { name: 'ATS Optimizer', path: '/ats', icon: ShieldAlert },
    { name: 'Cover Letters', path: '/cover-letters', icon: Mail },
    { name: 'Interview Prep', path: '/interview-prep', icon: Video },
    { name: 'Career Coach', path: '/career-coach', icon: Bot },
    { name: 'Skill Roadmaps', path: '/skill-gap', icon: Award },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-dark-950 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 glass border-b border-white/5 z-50">
        <Link to="/dashboard" className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-brand-500 animate-pulse" />
          <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            ResumeGenie
          </span>
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-300 hover:text-white transition-colors"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 glass border-r border-white/5 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand / Logo */}
        <div className="hidden md:flex items-center gap-3 px-6 py-6 border-b border-white/5">
          <div className="p-2 bg-brand-600/20 rounded-xl border border-brand-500/30">
            <Sparkles className="w-6 h-6 text-brand-500" />
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            ResumeGenie
          </span>
        </div>

        {/* User Info (Minified card) */}
        <div className="px-4 py-6 border-b border-white/5">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/5">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center font-display font-bold text-lg text-white shadow-lg shadow-violet-500/20">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="profile" className="w-full h-full rounded-lg object-cover" />
              ) : (
                user?.firstName.charAt(0)
              )}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-medium text-sm truncate">{user?.firstName} {user?.lastName}</h4>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/25 to-indigo-600/25 text-brand-500 border border-brand-500/20 font-medium'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-105 ${isActive ? 'text-brand-500' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/15 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen relative">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full filter blur-[100px] pointer-events-none -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full filter blur-[100px] pointer-events-none -z-10 animate-pulse-slow"></div>

        {/* Global Toolbar Header */}
        <header className="hidden md:flex items-center justify-end px-8 py-5 border-b border-white/5 glass">
          <div className="flex items-center gap-4">
            <span className="text-xs text-brand-500 bg-brand-500/10 border border-brand-500/20 px-3 py-1 rounded-full font-medium flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-ping"></span>
              AI Copilot Connected
            </span>
            <div className="h-4 w-px bg-white/10"></div>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-medium text-slate-300">Welcome back, {user?.firstName}</span>
            </div>
          </div>
        </header>

        {/* Route Outlet */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default RootLayout;
