// Local type aliases matching the shared models
type EmployerSize = 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
type JobPostingStatus = 'draft' | 'open' | 'closed' | 'filled';
type ApplicationStatus = 'pending' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired';
type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

interface Employer { id: string; name: string; company: string; industry: string; size: EmployerSize; website?: string; }
interface JobPosting { id: string; employerId: string; title: string; description: string; requirements: string[]; salary_min?: number; salary_max?: number; remote: boolean; location?: string; status: JobPostingStatus; createdAt: string; }
interface Application { id: string; jobId: string; seekerProfileId: string; fitScore: number; status: ApplicationStatus; appliedAt: string; }
interface SeekerProfileSummary { id: string; name: string; summary: string; skills: { name: string; level: SkillLevel; yearsOfExperience?: number }[]; experience: unknown[]; location: string; }
interface CandidateMatch { application: Application; profile: SeekerProfileSummary; }

export const mockEmployers: Employer[] = [
  {
    id: 'emp-001',
    name: 'Acme Corp Hiring',
    company: 'Acme Corp',
    industry: 'Technology',
    size: 'medium',
    website: 'https://acmecorp.example.com',
  },
  {
    id: 'emp-002',
    name: 'Globex Recruiting',
    company: 'Globex Industries',
    industry: 'Finance',
    size: 'large',
    website: 'https://globex.example.com',
  },
];

export const mockJobPostings: JobPosting[] = [
  {
    id: 'job-001',
    employerId: 'emp-001',
    title: 'Senior Software Engineer',
    description:
      'Join our platform team to build scalable backend services. You will own key microservices and mentor junior engineers.',
    requirements: ['TypeScript', 'Node.js', 'PostgreSQL', '5+ years experience', 'REST API design'],
    salary_min: 140000,
    salary_max: 180000,
    remote: true,
    location: 'Remote (US)',
    status: 'open',
    createdAt: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'job-002',
    employerId: 'emp-001',
    title: 'Frontend Engineer',
    description:
      'Build polished React UIs for our B2B SaaS product. Work closely with design and product to ship fast.',
    requirements: ['React', 'TypeScript', 'CSS/Tailwind', '3+ years experience', 'Figma literacy'],
    salary_min: 120000,
    salary_max: 155000,
    remote: false,
    location: 'San Francisco, CA',
    status: 'open',
    createdAt: '2026-03-10T00:00:00.000Z',
  },
  {
    id: 'job-003',
    employerId: 'emp-002',
    title: 'Data Engineer',
    description:
      'Design and maintain our data pipelines powering risk analytics. Own ETL from raw feeds to warehouse.',
    requirements: ['Python', 'SQL', 'dbt', 'Spark or Flink', '4+ years experience'],
    salary_min: 130000,
    salary_max: 165000,
    remote: true,
    location: 'Remote (US/EU)',
    status: 'open',
    createdAt: '2026-03-15T00:00:00.000Z',
  },
];

// Mock seeker profiles (abbreviated for matching purposes)
const mockSeekerProfiles = [
  {
    id: 'prof-001',
    name: 'Alex Rivera',
    summary: 'Full-stack engineer with 6 years building distributed systems in TypeScript and Go.',
    skills: [
      { name: 'TypeScript', level: 'expert' as const, yearsOfExperience: 6 },
      { name: 'Node.js', level: 'expert' as const, yearsOfExperience: 6 },
      { name: 'PostgreSQL', level: 'advanced' as const, yearsOfExperience: 4 },
      { name: 'React', level: 'intermediate' as const, yearsOfExperience: 3 },
    ],
    experience: [],
    location: 'Austin, TX',
  },
  {
    id: 'prof-002',
    name: 'Jordan Kim',
    summary: 'Frontend engineer specialising in React design systems and accessibility.',
    skills: [
      { name: 'React', level: 'expert' as const, yearsOfExperience: 5 },
      { name: 'TypeScript', level: 'advanced' as const, yearsOfExperience: 4 },
      { name: 'CSS', level: 'expert' as const, yearsOfExperience: 7 },
      { name: 'Figma', level: 'advanced' as const, yearsOfExperience: 3 },
    ],
    experience: [],
    location: 'New York, NY',
  },
  {
    id: 'prof-003',
    name: 'Sam Patel',
    summary: 'Data engineer with deep dbt and Spark experience, background in fintech.',
    skills: [
      { name: 'Python', level: 'expert' as const, yearsOfExperience: 7 },
      { name: 'SQL', level: 'expert' as const, yearsOfExperience: 7 },
      { name: 'dbt', level: 'advanced' as const, yearsOfExperience: 3 },
      { name: 'Spark', level: 'advanced' as const, yearsOfExperience: 4 },
    ],
    experience: [],
    location: 'Chicago, IL',
  },
];

// Pre-built mock applications with fit scores
export const mockApplications: Application[] = [
  {
    id: 'app-001',
    jobId: 'job-001',
    seekerProfileId: 'prof-001',
    fitScore: 92,
    status: 'pending',
    appliedAt: '2026-03-20T00:00:00.000Z',
  },
  {
    id: 'app-002',
    jobId: 'job-001',
    seekerProfileId: 'prof-002',
    fitScore: 58,
    status: 'reviewed',
    appliedAt: '2026-03-21T00:00:00.000Z',
  },
  {
    id: 'app-003',
    jobId: 'job-002',
    seekerProfileId: 'prof-002',
    fitScore: 88,
    status: 'shortlisted',
    appliedAt: '2026-03-22T00:00:00.000Z',
  },
  {
    id: 'app-004',
    jobId: 'job-003',
    seekerProfileId: 'prof-003',
    fitScore: 95,
    status: 'pending',
    appliedAt: '2026-03-23T00:00:00.000Z',
  },
];

/**
 * Return candidate matches for a job, sorted by fitScore descending.
 */
export function getMockCandidatesForJob(jobId: string): CandidateMatch[] {
  const applications = mockApplications.filter((a) => a.jobId === jobId);
  return applications
    .map((app) => {
      const profile = mockSeekerProfiles.find((p) => p.id === app.seekerProfileId);
      if (!profile) return null;
      return { application: app, profile } as CandidateMatch;
    })
    .filter((m): m is CandidateMatch => m !== null)
    .sort((a, b) => b.application.fitScore - a.application.fitScore);
}

/**
 * Run a mock fit-scoring pass against all seeker profiles for a given job.
 * Returns simulated Application records (not persisted).
 */
export function runMockMatch(jobId: string): CandidateMatch[] {
  const job = mockJobPostings.find((j) => j.id === jobId);
  if (!job) return [];

  return mockSeekerProfiles
    .map((profile) => {
      // Simple overlap score: % of job requirements that appear in profile skills
      const profileSkillNames = profile.skills.map((s) => s.name.toLowerCase());
      const matched = job.requirements.filter((r) =>
        profileSkillNames.some((s) => r.toLowerCase().includes(s))
      ).length;
      const fitScore = Math.min(100, Math.round((matched / job.requirements.length) * 100));

      const application: Application = {
        id: `match-${jobId}-${profile.id}`,
        jobId,
        seekerProfileId: profile.id,
        fitScore,
        status: 'pending',
        appliedAt: new Date().toISOString(),
      };

      return { application, profile } as CandidateMatch;
    })
    .sort((a, b) => b.application.fitScore - a.application.fitScore);
}
