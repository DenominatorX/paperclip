export interface Profile {
  id: string
  name: string
  email: string
  headline: string
  skills: string[]
  experience: ExperienceEntry[]
  education: EducationEntry[]
  resumeText?: string
}

export interface ExperienceEntry {
  company: string
  title: string
  startDate: string
  endDate: string | null
  description: string
}

export interface EducationEntry {
  institution: string
  degree: string
  field: string
  year: number
}

export interface Job {
  id: string
  title: string
  company: string
  companyLogo?: string
  location: string
  remote: boolean
  salaryMin: number
  salaryMax: number
  source: 'LinkedIn' | 'Indeed' | 'Monster' | 'Glassdoor' | 'Direct'
  postedAt: string
  description: string
  requirements: string[]
  fitScore?: number
}

export interface FitScore {
  jobId: string
  overall: number
  dimensions: {
    skills: number
    experience: number
    culture: number
    compensation: number
  }
  matchedSkills: string[]
  missingSkills: string[]
  recommendations: string[]
}

export interface TailoredResume {
  jobId: string
  original: string
  tailored: string
  changes: DiffChange[]
  atsKeywords: AtsKeyword[]
}

export interface DiffChange {
  type: 'added' | 'removed' | 'unchanged'
  content: string
}

export interface AtsKeyword {
  keyword: string
  found: boolean
  frequency: number
}

export type SortOption = 'relevance' | 'recency' | 'fitScore'
