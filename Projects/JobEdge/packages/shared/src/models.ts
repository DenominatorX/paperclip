/**
 * Core domain models for JobEdge AI platform.
 * These interfaces are shared between frontend and backend.
 */

// ─── UserProfile ─────────────────────────────────────────────────────────────

export interface Skill {
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience?: number;
}

export interface WorkExperience {
  id: string;
  title: string;
  company: string;
  location?: string;
  startDate: string; // ISO date
  endDate?: string;  // ISO date, undefined = current
  description: string;
  highlights: string[];
  skills: string[];
}

export interface Education {
  id: string;
  degree: string;
  field: string;
  institution: string;
  startDate: string;
  endDate?: string;
  gpa?: number;
  honors?: string;
}

export interface SalaryRange {
  min: number;
  max: number;
  currency: string; // ISO 4217
}

export interface UserProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  summary: string;
  skills: Skill[];
  experience: WorkExperience[];
  education: Education[];
  certifications: string[];
  languages: string[];
  preferredRoles: string[];
  preferredLocations: string[];
  remotePreference: 'remote' | 'hybrid' | 'onsite' | 'flexible';
  salaryExpectation: SalaryRange;
  createdAt: string;
  updatedAt: string;
}

// ─── JobListing ───────────────────────────────────────────────────────────────

export type JobSource = 'linkedin' | 'indeed' | 'glassdoor' | 'greenhouse' | 'lever' | 'manual' | 'other';

export interface JobListing {
  id: string;
  title: string;
  company: string;
  companyLogoUrl?: string;
  location: string;
  remote: boolean;
  jobType: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  description: string;
  requirements: string[];
  niceToHave: string[];
  salary?: SalaryRange;
  equity?: string;
  benefits: string[];
  source: JobSource;
  sourceUrl: string;
  externalId?: string;
  postedAt: string;
  expiresAt?: string;
  applicationUrl?: string;
  companySize?: string;
  industry?: string;
  techStack: string[];
  createdAt: string;
  updatedAt: string;
}

// ─── FitScore ─────────────────────────────────────────────────────────────────

export interface SkillGap {
  skill: string;
  required: boolean;
  userLevel?: string;
  requiredLevel: string;
  gap: 'missing' | 'below_required' | 'meets' | 'exceeds';
}

export interface FitScore {
  id: string;
  profileId: string;
  jobListingId: string;
  overallScore: number; // 0–100
  skillMatchScore: number;
  experienceMatchScore: number;
  cultureMatchScore: number;
  salaryMatchScore: number;
  locationMatchScore: number;
  skillGaps: SkillGap[];
  strengths: string[];
  weaknesses: string[];
  recommendation: 'strong_fit' | 'good_fit' | 'partial_fit' | 'poor_fit';
  summary: string;
  createdAt: string;
}

// ─── TailoredResume ───────────────────────────────────────────────────────────

export interface ResumeSection {
  type: 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certifications' | 'custom';
  title: string;
  content: string;
  order: number;
}

export interface TailoredResume {
  id: string;
  profileId: string;
  jobListingId?: string;
  originalContent: string;
  tailoredContent: string;
  sections: ResumeSection[];
  atsKeywords: string[];
  atsScore?: number;
  format: 'markdown' | 'pdf' | 'docx' | 'html';
  version: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Employer ─────────────────────────────────────────────────────────────────

export interface Employer {
  id: string;
  name: string;
  company: string;
  industry: string;
  size: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
  website?: string;
}

export type JobPostingStatus = 'draft' | 'open' | 'closed' | 'filled';

export interface JobPosting {
  id: string;
  employerId: string;
  title: string;
  description: string;
  requirements: string[];
  salary_min?: number;
  salary_max?: number;
  remote: boolean;
  location?: string;
  status: JobPostingStatus;
  createdAt: string;
}

export type ApplicationStatus = 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired';

export interface Application {
  id: string;
  jobId: string;
  seekerProfileId: string;
  fitScore: number;
  status: ApplicationStatus;
  appliedAt: string;
}

export interface CandidateMatch {
  application: Application;
  profile: Pick<UserProfile, 'id' | 'name' | 'summary' | 'skills' | 'experience' | 'location'>;
}

// ─── API Request/Response types ───────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
  details?: unknown;
}

export interface JobSearchQuery {
  keywords?: string;
  location?: string;
  remote?: boolean;
  jobType?: JobListing['jobType'];
  salaryMin?: number;
  salaryMax?: number;
  sources?: JobSource[];
  page?: number;
  pageSize?: number;
}

export interface ScoreJobRequest {
  profileId: string;
  jobListingId?: string;
  jobDescription?: string; // ad-hoc scoring without saving
}

export interface TailorResumeRequest {
  profileId: string;
  jobListingId?: string;
  jobDescription?: string;
  format?: TailoredResume['format'];
  focusKeywords?: string[];
}
