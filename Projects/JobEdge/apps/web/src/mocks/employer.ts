export interface Candidate {
  id: string
  name: string
  title: string
  location: string
  fitScore: number
  topSkills: string[]
  allSkills: string[]
  experience: string
  education: string
  summary: string
  appliedAt: string
}

export interface PostedJob {
  id: string
  title: string
  company: string
  location: string
  remote: boolean
  salaryMin: number
  salaryMax: number
  status: 'active' | 'closed' | 'draft'
  postedAt: string
  applicantCount: number
  matchCount: number
  fitScoreDistribution: { range: string; count: number }[]
  description: string
  requirements: string[]
  benefits: string[]
  candidates: Candidate[]
}

export const mockCandidates: Record<string, Candidate[]> = {
  'posted-1': [
    {
      id: 'c1',
      name: 'Alex Chen',
      title: 'Senior Frontend Engineer',
      location: 'San Francisco, CA',
      fitScore: 94,
      topSkills: ['React', 'TypeScript', 'GraphQL'],
      allSkills: ['React', 'TypeScript', 'GraphQL', 'WebGL', 'Performance optimization', 'Design systems', 'Next.js', 'CSS-in-JS'],
      experience: '7 years frontend engineering at Airbnb and Shopify',
      education: 'B.S. Computer Science, Stanford University',
      summary: 'Expert in building high-performance React applications at scale. Led the redesign of Airbnb\'s checkout flow, reducing load time by 40%.',
      appliedAt: '2026-03-28T14:22:00Z',
    },
    {
      id: 'c2',
      name: 'Priya Sharma',
      title: 'Staff Engineer — Frontend Platform',
      location: 'Remote',
      fitScore: 89,
      topSkills: ['TypeScript', 'Design systems', 'Performance'],
      allSkills: ['TypeScript', 'React', 'Design systems', 'Performance optimization', 'Webpack', 'Vite', 'Figma tokens', 'a11y'],
      experience: '9 years at Google and Figma, led design systems teams',
      education: 'M.S. Computer Science, Carnegie Mellon',
      summary: 'Built and maintained the component library used by 300+ engineers at Figma. Deep expertise in accessibility and design token infrastructure.',
      appliedAt: '2026-03-28T09:15:00Z',
    },
    {
      id: 'c3',
      name: 'Jordan Lee',
      title: 'Frontend Engineer',
      location: 'New York, NY',
      fitScore: 81,
      topSkills: ['React', 'GraphQL', 'CSS'],
      allSkills: ['React', 'GraphQL', 'CSS Modules', 'TypeScript', 'Testing Library', 'Storybook'],
      experience: '4 years at fintech startup and Squarespace',
      education: 'B.S. Computer Engineering, MIT',
      summary: 'Passionate about crafting pixel-perfect UIs and building robust GraphQL integrations. Shipped the design refresh for Squarespace\'s editor.',
      appliedAt: '2026-03-27T18:40:00Z',
    },
    {
      id: 'c4',
      name: 'Marcus Williams',
      title: 'UI/UX Engineer',
      location: 'Austin, TX',
      fitScore: 74,
      topSkills: ['React', 'CSS animations', 'Framer Motion'],
      allSkills: ['React', 'CSS', 'Framer Motion', 'Three.js', 'GSAP', 'TypeScript'],
      experience: '5 years at creative agencies and Adobe',
      education: 'B.F.A. Interactive Design, RISD',
      summary: 'Bridge between design and engineering. Specializes in fluid animations and interactive experiences.',
      appliedAt: '2026-03-27T11:00:00Z',
    },
  ],
  'posted-2': [
    {
      id: 'c5',
      name: 'Sarah Kim',
      title: 'Full-Stack Engineer',
      location: 'Seattle, WA',
      fitScore: 88,
      topSkills: ['Node.js', 'TypeScript', 'AWS'],
      allSkills: ['Node.js', 'TypeScript', 'AWS', 'Docker', 'PostgreSQL', 'Redis', 'GraphQL'],
      experience: '6 years at Amazon and Twilio',
      education: 'B.S. Computer Science, UW Seattle',
      summary: 'Built high-throughput distributed systems handling 50K+ req/s at Amazon. AWS certified solutions architect.',
      appliedAt: '2026-03-29T06:00:00Z',
    },
    {
      id: 'c6',
      name: 'David Park',
      title: 'Backend Engineer — Infrastructure',
      location: 'Remote',
      fitScore: 76,
      topSkills: ['AWS', 'Kubernetes', 'Go'],
      allSkills: ['AWS', 'Kubernetes', 'Go', 'Terraform', 'Prometheus', 'gRPC', 'PostgreSQL'],
      experience: '5 years at Cloudflare and HashiCorp',
      education: 'B.S. Computer Engineering, UIUC',
      summary: 'Focused on reliability and scale. Helped Cloudflare achieve 99.99% uptime on critical routing infrastructure.',
      appliedAt: '2026-03-28T22:15:00Z',
    },
  ],
}

export const mockPostedJobs: PostedJob[] = [
  {
    id: 'posted-1',
    title: 'Senior Frontend Engineer',
    company: 'Acme Corp',
    location: 'San Francisco, CA',
    remote: true,
    salaryMin: 170000,
    salaryMax: 230000,
    status: 'active',
    postedAt: '2026-03-25T10:00:00Z',
    applicantCount: 47,
    matchCount: 4,
    fitScoreDistribution: [
      { range: '90–100', count: 4 },
      { range: '80–89', count: 9 },
      { range: '70–79', count: 14 },
      { range: '60–69', count: 12 },
      { range: '<60', count: 8 },
    ],
    description: 'Join our product team to build the next generation of our B2B SaaS platform. You\'ll own critical user-facing features and work closely with design and product.',
    requirements: ['React', 'TypeScript', 'GraphQL', 'Performance optimization', 'Design systems'],
    benefits: ['Unlimited PTO', 'Remote-friendly', 'Equity', '$1000/yr learning budget', 'Top-tier health insurance'],
    candidates: mockCandidates['posted-1'],
  },
  {
    id: 'posted-2',
    title: 'Backend Engineer — Platform',
    company: 'Acme Corp',
    location: 'Remote',
    remote: true,
    salaryMin: 160000,
    salaryMax: 220000,
    status: 'active',
    postedAt: '2026-03-27T08:00:00Z',
    applicantCount: 23,
    matchCount: 2,
    fitScoreDistribution: [
      { range: '90–100', count: 2 },
      { range: '80–89', count: 5 },
      { range: '70–79', count: 8 },
      { range: '60–69', count: 5 },
      { range: '<60', count: 3 },
    ],
    description: 'Build the infrastructure that powers our real-time data pipeline, processing millions of events per day.',
    requirements: ['Node.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Redis', 'Distributed systems'],
    benefits: ['100% Remote', 'Equity', 'Flexible hours', 'Home office stipend'],
    candidates: mockCandidates['posted-2'],
  },
  {
    id: 'posted-3',
    title: 'Product Designer',
    company: 'Acme Corp',
    location: 'New York, NY',
    remote: false,
    salaryMin: 130000,
    salaryMax: 180000,
    status: 'draft',
    postedAt: '2026-03-29T07:00:00Z',
    applicantCount: 0,
    matchCount: 0,
    fitScoreDistribution: [],
    description: 'Lead design for our consumer mobile app — from research and prototyping to high-fidelity specs and design system contribution.',
    requirements: ['Figma', 'User research', 'Prototyping', 'Design systems', 'Mobile design'],
    benefits: ['In-office perks', 'Equity', 'Hybrid OK after 90 days'],
    candidates: [],
  },
]

export const AI_QUESTIONS = [
  {
    id: 'role',
    question: 'What role are you hiring for? (title + team)',
    placeholder: 'e.g. Senior Frontend Engineer on the Growth team',
  },
  {
    id: 'team',
    question: 'Tell me about the team — size, how you work, and what they\'ll be working on day-to-day.',
    placeholder: 'e.g. 5-person eng team, 2-week sprints, primarily building the user dashboard…',
  },
  {
    id: 'requirements',
    question: 'What are the must-have technical skills or experience?',
    placeholder: 'e.g. React, TypeScript, 3+ years building production apps…',
  },
  {
    id: 'compensation',
    question: 'What\'s the compensation range and equity situation?',
    placeholder: 'e.g. $160K–$200K base + 0.1–0.3% equity, 4-year vest…',
  },
  {
    id: 'culture',
    question: 'How would you describe the culture and why should someone join?',
    placeholder: 'e.g. We ship fast, value ownership, and care deeply about craft…',
  },
]
