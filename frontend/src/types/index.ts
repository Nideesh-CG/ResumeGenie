// ─── AUTHENTICATION TYPES ─────────────────────────────────────

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  profileImage?: string;
  role: 'USER' | 'ADMIN';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface ChangePasswordRequest {
  currentPassword?: string;
  newPassword?: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  profileImage?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserProfile;
}

// ─── RESUME TYPES ─────────────────────────────────────────────

export interface Education {
  id?: number;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate?: string;
  endDate?: string;
  gpa?: string;
  description?: string;
  sortOrder?: number;
}

export interface WorkExperience {
  id?: number;
  company: string;
  position: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  current: boolean;
  description?: string;
  bulletPoints: string[];
  sortOrder?: number;
}

export interface Project {
  id?: number;
  name: string;
  description?: string;
  technologies?: string;
  liveUrl?: string;
  repoUrl?: string;
  startDate?: string;
  endDate?: string;
  bulletPoints: string[];
  sortOrder?: number;
}

export interface Skill {
  id?: number;
  name: string;
  category?: string;
  proficiency: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  sortOrder?: number;
}

export interface Certification {
  id?: number;
  name: string;
  issuingOrg: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  sortOrder?: number;
}

export interface Achievement {
  id?: number;
  title: string;
  description?: string;
  date?: string;
  sortOrder?: number;
}

export interface Language {
  id?: number;
  name: string;
  proficiency?: string;
  sortOrder?: number;
}

export interface Link {
  id?: number;
  label: string;
  url: string;
  sortOrder?: number;
}

export interface Reference {
  id?: number;
  name: string;
  position?: string;
  company?: string;
  email?: string;
  phone?: string;
  sortOrder?: number;
}

export interface Internship {
  id?: number;
  company: string;
  role: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  bulletPoints: string[];
  sortOrder?: number;
}

export interface ResumeRequest {
  title: string;
  targetRole: string;
  templateType: 'ATS_FRIENDLY' | 'PROFESSIONAL' | 'MODERN' | 'DEVELOPER' | 'EXECUTIVE';
  status?: 'DRAFT' | 'COMPLETE';
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  linkedIn?: string;
  github?: string;
  website?: string;
  portfolio?: string;
  professionalSummary?: string;
  educations?: Education[];
  workExperiences?: WorkExperience[];
  projects?: Project[];
  skills?: Skill[];
  certifications?: Certification[];
  achievements?: Achievement[];
  languages?: Language[];
  links?: Link[];
  references?: Reference[];
  internships?: Internship[];
}

export interface ResumeResponse {
  id: number;
  title: string;
  targetRole: string;
  templateType: string;
  status: string;
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  linkedIn?: string;
  github?: string;
  website?: string;
  portfolio?: string;
  professionalSummary?: string;
  educations: Education[];
  workExperiences: WorkExperience[];
  projects: Project[];
  skills: Skill[];
  certifications: Certification[];
  achievements: Achievement[];
  languages: Language[];
  links: Link[];
  references: Reference[];
  internships: Internship[];
  createdAt: string;
  updatedAt: string;
}

// ─── ATS ANALYZER TYPES ───────────────────────────────────────

export interface ATSAnalysisRequest {
  resumeId?: number;
  resumeText?: string;
  jobTitle?: string;
  companyName?: string;
  jobDescription: string;
}

export interface ATSAnalysisResponse {
  atsScore: number;
  keywordMatchPercentage: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  missingSkills: string[];
  suggestions: string[];
  readabilityScore: number;
}

export interface ATSReport {
  id: number;
  jobTitle?: string;
  companyName?: string;
  jobDescription?: string;
  resumeText?: string;
  atsScore: number;
  keywordMatchPercentage: number;
  missingKeywords?: string[]; // Parsed raw JSON from response
  missingSkills?: string[];
  suggestions?: string[];
  matchedKeywords?: string[];
  readabilityScore: number;
  createdAt: string;
}

// ─── SKILL GAP TYPES ──────────────────────────────────────────

export interface SkillGapRequest {
  currentSkills: string[];
  targetRole: string;
}

export interface CareerRoadmap {
  id: number;
  currentSkills: string[];
  targetRole: string;
  missingSkills: string[];
  roadmap30Day: string;
  roadmap60Day: string;
  roadmap90Day: string;
  recommendations: string | any[];
  priorityRanking: string | any[];
  createdAt: string;
}

// ─── COVER LETTER TYPES ───────────────────────────────────────

export interface CoverLetterRequest {
  resumeId?: number;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
}

export interface CoverLetter {
  id: number;
  companyName: string;
  jobTitle: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// ─── INTERVIEW TYPES ──────────────────────────────────────────

export interface InterviewPrepRequest {
  targetRole: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  questionCount?: number;
}

export interface InterviewQuestion {
  id: number;
  category: string;
  question: string;
  answer: string;
  explanation: string;
  difficulty: string;
}

export interface InterviewSession {
  id: number;
  targetRole: string;
  difficulty: string;
  questions: InterviewQuestion[];
  createdAt: string;
}

// ─── CHATBOT TYPES ────────────────────────────────────────────

export interface CareerChatRequest {
  sessionId?: string;
  message: string;
}

export interface ChatHistory {
  id: number;
  sessionId: string;
  role: 'USER' | 'ASSISTANT';
  message: string;
  createdAt: string;
}

// ─── DASHBOARD TYPES ──────────────────────────────────────────

export interface DashboardStats {
  totalResumes: number;
  averageAtsScore?: number;
  coverLettersGenerated: number;
  interviewSessions: number;
  totalATSReports: number;
}

// ─── COMMON PAGINATION TYPES ──────────────────────────────────

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
