export interface UserProfile {
  id: string;
  userId?: string | null;
  rawResume?: string | null;
  skills: string[];
  yearsExperience: number;
  education: EducationEntry[];
  careerLevel: CareerLevel;
  preferredRoles: string[];
  salaryMin?: number | null;
  salaryMax?: number | null;
  preferredRemote: boolean;
  location?: string | null;
  summary?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year?: number;
}

export type CareerLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive';

export interface JobListing {
  id: string;
  externalId?: string | null;
  source: JobSource;
  title: string;
  company: string;
  location?: string | null;
  remote: boolean;
  description: string;
  requirements: string[];
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryText?: string | null;
  url?: string | null;
  postedAt?: Date | null;
  fetchedAt: Date;
}

export type JobSource = 'indeed' | 'linkedin' | 'glassdoor' | 'other';

export interface FitScore {
  id: string;
  userProfileId: string;
  jobListingId: string;
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  cultureScore: number;
  compensationScore: number;
  skillGaps: string[];
  recommendations: string[];
  analysis: string;
  createdAt: Date;
}

export interface TailoredResume {
  id: string;
  userProfileId: string;
  jobListingId: string;
  originalResume: string;
  tailoredResume: string;
  atsKeywords: string[];
  atsScore: number;
  changes: string[];
  createdAt: Date;
}

// API request/response types

export interface BuildProfileRequest {
  rawResume?: string;
  structuredProfile?: Partial<Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>>;
}

export interface JobSearchQuery {
  keywords?: string;
  location?: string;
  remote?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  page?: number;
  pageSize?: number;
}

export interface FitScoreRequest {
  userProfileId: string;
  jobListingId?: string;
  jobDescriptionText?: string; // inline JD if no listing ID
}

export interface TailorResumeRequest {
  userProfileId: string;
  jobListingId: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
