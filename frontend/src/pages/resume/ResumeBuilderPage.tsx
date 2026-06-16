import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resumeService } from '../../services/resumeService';
import { pdfService } from '../../services/pdfService';
import {
  Save,
  Plus,
  Trash2,
  ArrowLeft,
  Download,
  BookOpen,
  Briefcase,
  User,
  Sparkles,
  Award,
  Globe,
  PlusCircle
} from 'lucide-react';
import { ResumeRequest, Education, WorkExperience, Project, Skill, Certification } from '../../types';

const ResumeBuilderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditMode = !!id;

  // Tabs management
  const [activeTab, setActiveTab] = useState<'personal' | 'experience' | 'education' | 'projects' | 'skills' | 'certifications'>('personal');

  // Resume state
  const [title, setTitle] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [templateType, setTemplateType] = useState<'ATS_FRIENDLY' | 'PROFESSIONAL' | 'MODERN' | 'DEVELOPER' | 'EXECUTIVE'>('ATS_FRIENDLY');
  const [status, setStatus] = useState<'DRAFT' | 'COMPLETE'>('DRAFT');
  
  // Personal Info state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [github, setGithub] = useState('');
  const [website, setWebsite] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [professionalSummary, setProfessionalSummary] = useState('');

  // Array sections state
  const [educations, setEducations] = useState<Education[]>([]);
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);

  // Fetch resume data if in edit mode
  const { data: resumeData, isLoading } = useQuery({
    queryKey: ['resume', id],
    queryFn: () => resumeService.getResume(Number(id)),
    enabled: isEditMode,
  });

  // Populate form state when resume loads
  useEffect(() => {
    if (resumeData) {
      setTitle(resumeData.title || '');
      setTargetRole(resumeData.targetRole || '');
      setTemplateType(resumeData.templateType as any || 'ATS_FRIENDLY');
      setStatus(resumeData.status as any || 'DRAFT');
      setFullName(resumeData.fullName || '');
      setEmail(resumeData.email || '');
      setPhone(resumeData.phone || '');
      setAddress(resumeData.address || '');
      setLinkedIn(resumeData.linkedIn || '');
      setGithub(resumeData.github || '');
      setWebsite(resumeData.website || '');
      setPortfolio(resumeData.portfolio || '');
      setProfessionalSummary(resumeData.professionalSummary || '');
      setEducations(resumeData.educations || []);
      setWorkExperiences(resumeData.workExperiences || []);
      setProjects(resumeData.projects || []);
      setSkills(resumeData.skills || []);
      setCertifications(resumeData.certifications || []);
    } else if (!isEditMode) {
      // Defaults for new resume
      setTitle('My Resume Draft');
      setTargetRole('Software Engineer');
      setTemplateType('ATS_FRIENDLY');
      setStatus('DRAFT');
      setFullName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setLinkedIn('');
      setGithub('');
      setWebsite('');
      setPortfolio('');
      setProfessionalSummary('');
      setEducations([]);
      setWorkExperiences([]);
      setProjects([]);
      setSkills([]);
      setCertifications([]);
    }
  }, [resumeData, isEditMode]);

  // Mutations
  const saveMutation = useMutation({
    mutationFn: (payload: ResumeRequest) => {
      if (isEditMode) {
        return resumeService.updateResume(Number(id), payload);
      } else {
        return resumeService.createResume(payload);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      alert('Resume saved successfully!');
      if (!isEditMode) {
        navigate('/resumes');
      }
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to save resume');
    },
  });

  const handleSave = () => {
    if (!title.trim() || !targetRole.trim()) {
      alert('Resume Title and Target Role are required');
      return;
    }

    const payload: ResumeRequest = {
      title,
      targetRole,
      templateType,
      status,
      fullName,
      email,
      phone,
      address,
      linkedIn,
      github,
      website,
      portfolio,
      professionalSummary,
      educations,
      workExperiences,
      projects,
      skills,
      certifications,
    };

    saveMutation.mutate(payload);
  };

  const handleDownload = async () => {
    if (!isEditMode) return;
    try {
      await pdfService.downloadPdf(Number(id), templateType, title);
    } catch (err: any) {
      alert(err.message || 'Failed to download PDF');
    }
  };

  // Helper additions
  const addEducation = () => {
    setEducations([...educations, { institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', gpa: '', description: '', sortOrder: educations.length }]);
  };

  const addExperience = () => {
    setWorkExperiences([...workExperiences, { company: '', position: '', location: '', startDate: '', endDate: '', current: false, description: '', bulletPoints: [''], sortOrder: workExperiences.length }]);
  };

  const addProject = () => {
    setProjects([...projects, { name: '', description: '', technologies: '', liveUrl: '', repoUrl: '', startDate: '', endDate: '', bulletPoints: [''], sortOrder: projects.length }]);
  };

  const addSkill = () => {
    setSkills([...skills, { name: '', category: '', proficiency: 'INTERMEDIATE', sortOrder: skills.length }]);
  };

  const addCertification = () => {
    setCertifications([...certifications, { name: '', issuingOrg: '', issueDate: '', expiryDate: '', credentialId: '', credentialUrl: '', sortOrder: certifications.length }]);
  };

  if (isEditMode && isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Fetching resume details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/resumes')}
            className="p-2.5 glass hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight">
              {isEditMode ? 'Edit Resume' : 'Create Resume'}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Draft professional details. PDF changes reflect dynamically on download.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditMode && (
            <button
              onClick={handleDownload}
              className="px-4 py-2.5 glass hover:bg-white/10 rounded-xl text-sm font-semibold text-slate-200 hover:text-white transition-all flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all duration-200 flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? 'Saving...' : 'Save Draft'}
          </button>
        </div>
      </div>

      {/* Basic Settings Card */}
      <div className="p-6 rounded-2xl glass border border-white/5 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Resume Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-sm"
            placeholder="e.g., Senior Software Developer"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Target Role</label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-sm"
            placeholder="e.g., Full Stack Engineer"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Template Style</label>
          <select
            value={templateType}
            onChange={(e) => setTemplateType(e.target.value as any)}
            className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-sm"
          >
            <option value="ATS_FRIENDLY">ATS Friendly (Classic)</option>
            <option value="PROFESSIONAL">Professional (Blue Accent)</option>
            <option value="MODERN">Modern Style</option>
            <option value="DEVELOPER">Developer Style</option>
            <option value="EXECUTIVE">Executive Style</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-sm"
          >
            <option value="DRAFT">Draft</option>
            <option value="COMPLETE">Complete</option>
          </select>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-white/10 overflow-x-auto whitespace-nowrap pb-2 gap-1.5 scrollbar-thin">
        {[
          { id: 'personal', name: 'Personal Details', icon: User },
          { id: 'experience', name: 'Work Experience', icon: Briefcase },
          { id: 'education', name: 'Education', icon: BookOpen },
          { id: 'projects', name: 'Projects', icon: Globe },
          { id: 'skills', name: 'Skills & Tech', icon: Sparkles },
          { id: 'certifications', name: 'Certificates', icon: Award },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-semibold transition-all border-b-2 ${
                activeTab === tab.id
                  ? 'border-brand-500 text-brand-400 bg-white/2'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="p-6 rounded-2xl glass border border-white/5 min-h-[40vh]">
        {/* Personal Details */}
        {activeTab === 'personal' && (
          <div className="space-y-6">
            <h3 className="font-display font-bold text-lg text-white">Contact & Professional Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-2">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-sm"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-2">Professional Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-sm"
                  placeholder="johndoe@example.com"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-2">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-sm"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-2">Address / Location</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-sm"
                  placeholder="New York, NY"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-2">LinkedIn URL</label>
                <input
                  type="text"
                  value={linkedIn}
                  onChange={(e) => setLinkedIn(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-sm"
                  placeholder="linkedin.com/in/username"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-semibold mb-2">GitHub URL</label>
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl text-white text-sm"
                  placeholder="github.com/username"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/5">
              <label className="block text-xs text-slate-400 font-semibold mb-2">Professional Summary</label>
              <textarea
                value={professionalSummary}
                onChange={(e) => setProfessionalSummary(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 bg-slate-900/60 border border-white/10 rounded-xl text-white text-sm"
                placeholder="Write a brief, high-impact summary highlighting your target role, years of experience, core technical skills, and key achievements..."
              />
            </div>
          </div>
        )}

        {/* Work Experience */}
        {activeTab === 'experience' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-white">Work Experience</h3>
              <button
                type="button"
                onClick={addExperience}
                className="px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-xs font-semibold rounded-lg flex items-center gap-1 border border-brand-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                Add Position
              </button>
            </div>

            {workExperiences.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-8 text-center">No work experience positions added yet.</p>
            ) : (
              <div className="space-y-6">
                {workExperiences.map((exp, idx) => (
                  <div key={idx} className="p-5 bg-white/3 border border-white/5 rounded-2xl relative space-y-4">
                    <button
                      type="button"
                      onClick={() => setWorkExperiences(workExperiences.filter((_, i) => i !== idx))}
                      className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Company</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => {
                            const newExp = [...workExperiences];
                            newExp[idx].company = e.target.value;
                            setWorkExperiences(newExp);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Acme Corp"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Role / Position</label>
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) => {
                            const newExp = [...workExperiences];
                            newExp[idx].position = e.target.value;
                            setWorkExperiences(newExp);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Software Engineer"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Location</label>
                        <input
                          type="text"
                          value={exp.location || ''}
                          onChange={(e) => {
                            const newExp = [...workExperiences];
                            newExp[idx].location = e.target.value;
                            setWorkExperiences(newExp);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. San Francisco, CA"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Start Date</label>
                        <input
                          type="text"
                          value={exp.startDate || ''}
                          onChange={(e) => {
                            const newExp = [...workExperiences];
                            newExp[idx].startDate = e.target.value;
                            setWorkExperiences(newExp);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Jan 2023"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">End Date</label>
                        <input
                          type="text"
                          disabled={exp.current}
                          value={exp.current ? 'Present' : (exp.endDate || '')}
                          onChange={(e) => {
                            const newExp = [...workExperiences];
                            newExp[idx].endDate = e.target.value;
                            setWorkExperiences(newExp);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs disabled:opacity-50"
                          placeholder="e.g. Dec 2025"
                        />
                      </div>
                      <div className="flex items-center pt-5">
                        <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(e) => {
                              const newExp = [...workExperiences];
                              newExp[idx].current = e.target.checked;
                              if (e.target.checked) newExp[idx].endDate = '';
                              setWorkExperiences(newExp);
                            }}
                            className="rounded border-white/10 text-brand-500 focus:ring-brand-500"
                          />
                          I currently work here
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Short Description</label>
                      <textarea
                        value={exp.description || ''}
                        onChange={(e) => {
                          const newExp = [...workExperiences];
                          newExp[idx].description = e.target.value;
                          setWorkExperiences(newExp);
                        }}
                        rows={2}
                        className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                        placeholder="Core focus or team description..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Education */}
        {activeTab === 'education' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-white">Education</h3>
              <button
                type="button"
                onClick={addEducation}
                className="px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-xs font-semibold rounded-lg flex items-center gap-1 border border-brand-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                Add Education
              </button>
            </div>

            {educations.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-8 text-center">No education records added yet.</p>
            ) : (
              <div className="space-y-6">
                {educations.map((edu, idx) => (
                  <div key={idx} className="p-5 bg-white/3 border border-white/5 rounded-2xl relative space-y-4">
                    <button
                      type="button"
                      onClick={() => setEducations(educations.filter((_, i) => i !== idx))}
                      className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Institution</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => {
                            const newEdu = [...educations];
                            newEdu[idx].institution = e.target.value;
                            setEducations(newEdu);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. University of California"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Degree</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => {
                            const newEdu = [...educations];
                            newEdu[idx].degree = e.target.value;
                            setEducations(newEdu);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Bachelor of Science"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Field of Study</label>
                        <input
                          type="text"
                          value={edu.fieldOfStudy}
                          onChange={(e) => {
                            const newEdu = [...educations];
                            newEdu[idx].fieldOfStudy = e.target.value;
                            setEducations(newEdu);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Computer Science"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Start Date</label>
                        <input
                          type="text"
                          value={edu.startDate || ''}
                          onChange={(e) => {
                            const newEdu = [...educations];
                            newEdu[idx].startDate = e.target.value;
                            setEducations(newEdu);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Sep 2018"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">End Date</label>
                        <input
                          type="text"
                          value={edu.endDate || ''}
                          onChange={(e) => {
                            const newEdu = [...educations];
                            newEdu[idx].endDate = e.target.value;
                            setEducations(newEdu);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Jun 2022"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">GPA</label>
                        <input
                          type="text"
                          value={edu.gpa || ''}
                          onChange={(e) => {
                            const newEdu = [...educations];
                            newEdu[idx].gpa = e.target.value;
                            setEducations(newEdu);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. 3.8/4.0"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Projects */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-white">Projects</h3>
              <button
                type="button"
                onClick={addProject}
                className="px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-xs font-semibold rounded-lg flex items-center gap-1 border border-brand-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                Add Project
              </button>
            </div>

            {projects.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-8 text-center">No projects added yet.</p>
            ) : (
              <div className="space-y-6">
                {projects.map((proj, idx) => (
                  <div key={idx} className="p-5 bg-white/3 border border-white/5 rounded-2xl relative space-y-4">
                    <button
                      type="button"
                      onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                      className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Project Name</label>
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) => {
                            const newProj = [...projects];
                            newProj[idx].name = e.target.value;
                            setProjects(newProj);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Chat Application"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Technologies Used</label>
                        <input
                          type="text"
                          value={proj.technologies || ''}
                          onChange={(e) => {
                            const newProj = [...projects];
                            newProj[idx].technologies = e.target.value;
                            setProjects(newProj);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. React, Node.js, Socket.io"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Live URL</label>
                        <input
                          type="text"
                          value={proj.liveUrl || ''}
                          onChange={(e) => {
                            const newProj = [...projects];
                            newProj[idx].liveUrl = e.target.value;
                            setProjects(newProj);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. myproject.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Repository URL</label>
                        <input
                          type="text"
                          value={proj.repoUrl || ''}
                          onChange={(e) => {
                            const newProj = [...projects];
                            newProj[idx].repoUrl = e.target.value;
                            setProjects(newProj);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. github.com/username/myproject"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Project Description</label>
                      <textarea
                        value={proj.description || ''}
                        onChange={(e) => {
                          const newProj = [...projects];
                          newProj[idx].description = e.target.value;
                          setProjects(newProj);
                        }}
                        rows={2}
                        className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                        placeholder="Brief overview of the project..."
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Skills */}
        {activeTab === 'skills' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-white">Skills</h3>
              <button
                type="button"
                onClick={addSkill}
                className="px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-xs font-semibold rounded-lg flex items-center gap-1 border border-brand-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                Add Skill
              </button>
            </div>

            {skills.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-8 text-center">No skills added yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {skills.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-3 bg-white/3 border border-white/5 rounded-xl">
                    <input
                      type="text"
                      value={s.name}
                      onChange={(e) => {
                        const newSkills = [...skills];
                        newSkills[idx].name = e.target.value;
                        setSkills(newSkills);
                      }}
                      className="flex-1 px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                      placeholder="Skill name (e.g. Java)"
                    />
                    <input
                      type="text"
                      value={s.category || ''}
                      onChange={(e) => {
                        const newSkills = [...skills];
                        newSkills[idx].category = e.target.value;
                        setSkills(newSkills);
                      }}
                      className="w-24 px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                      placeholder="Category"
                    />
                    <select
                      value={s.proficiency}
                      onChange={(e) => {
                        const newSkills = [...skills];
                        newSkills[idx].proficiency = e.target.value as any;
                        setSkills(newSkills);
                      }}
                      className="w-28 px-2 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                    >
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                      <option value="EXPERT">Expert</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setSkills(skills.filter((_, i) => i !== idx))}
                      className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Certifications */}
        {activeTab === 'certifications' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg text-white">Certifications</h3>
              <button
                type="button"
                onClick={addCertification}
                className="px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-xs font-semibold rounded-lg flex items-center gap-1 border border-brand-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                Add Certificate
              </button>
            </div>

            {certifications.length === 0 ? (
              <p className="text-sm text-slate-500 italic py-8 text-center">No certifications added yet.</p>
            ) : (
              <div className="space-y-6">
                {certifications.map((cert, idx) => (
                  <div key={idx} className="p-5 bg-white/3 border border-white/5 rounded-2xl relative space-y-4">
                    <button
                      type="button"
                      onClick={() => setCertifications(certifications.filter((_, i) => i !== idx))}
                      className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Certification Name</label>
                        <input
                          type="text"
                          value={cert.name}
                          onChange={(e) => {
                            const newCert = [...certifications];
                            newCert[idx].name = e.target.value;
                            setCertifications(newCert);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. AWS Solutions Architect"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Issuing Organization</label>
                        <input
                          type="text"
                          value={cert.issuingOrg}
                          onChange={(e) => {
                            const newCert = [...certifications];
                            newCert[idx].issuingOrg = e.target.value;
                            setCertifications(newCert);
                          }}
                          className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-white text-xs"
                          placeholder="e.g. Amazon Web Services"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeBuilderPage;
