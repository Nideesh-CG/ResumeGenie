import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import RootLayout from './components/layout/RootLayout';
import { AuthGuard, PublicGuard } from './components/auth/AuthGuard';

// Lazy load or import pages directly to ensure instant compiles
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ResumeListPage from './pages/resume/ResumeListPage';
import ResumeBuilderPage from './pages/resume/ResumeBuilderPage';
import ATSAnalyzerPage from './pages/ATSAnalyzerPage';
import CoverLetterPage from './pages/CoverLetterPage';
import InterviewPrepPage from './pages/InterviewPrepPage';
import CareerCoachPage from './pages/CareerCoachPage';
import SkillGapPage from './pages/SkillGapPage';
import SettingsPage from './pages/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: (
      <PublicGuard>
        <LoginPage />
      </PublicGuard>
    ),
  },
  {
    path: '/register',
    element: (
      <PublicGuard>
        <RegisterPage />
      </PublicGuard>
    ),
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <RootLayout />
      </AuthGuard>
    ),
    children: [
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'resumes',
        element: <ResumeListPage />,
      },
      {
        path: 'resumes/new',
        element: <ResumeBuilderPage />,
      },
      {
        path: 'resumes/:id',
        element: <ResumeBuilderPage />,
      },
      {
        path: 'ats',
        element: <ATSAnalyzerPage />,
      },
      {
        path: 'cover-letters',
        element: <CoverLetterPage />,
      },
      {
        path: 'interview-prep',
        element: <InterviewPrepPage />,
      },
      {
        path: 'career-coach',
        element: <CareerCoachPage />,
      },
      {
        path: 'skill-gap',
        element: <SkillGapPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
      {
        path: '*',
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
