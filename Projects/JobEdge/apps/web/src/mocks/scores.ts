import type { FitScore, TailoredResume } from '../types'

export const mockFitScores: Record<string, FitScore> = {
  'job-1': {
    jobId: 'job-1',
    overall: 91,
    dimensions: { skills: 95, experience: 90, culture: 88, compensation: 92 },
    matchedSkills: ['React', 'TypeScript', 'GraphQL', 'Node.js', 'PostgreSQL'],
    missingSkills: ['Figma', 'WebGL'],
    recommendations: [
      'Add a Figma plugin or design-integration project to showcase design-eng collaboration',
      'Highlight any WebGL or canvas-based visualizations from your portfolio',
      'Quantify performance improvements — "40% bundle reduction" is strong, add P95 latency metrics',
    ],
  },
  'job-2': {
    jobId: 'job-2',
    overall: 84,
    dimensions: { skills: 82, experience: 88, culture: 79, compensation: 87 },
    matchedSkills: ['Node.js', 'TypeScript', 'AWS', 'Docker'],
    missingSkills: ['Edge computing', 'CLI tooling', 'Rust'],
    recommendations: [
      'Build a small CLI tool or contribute to an OSS CLI project to demonstrate CLI expertise',
      'Get hands-on with Cloudflare Workers or Fastly Compute@Edge to fill the edge computing gap',
      'Vercel values product intuition — include a section on how you\'ve shaped product decisions',
    ],
  },
  'job-3': {
    jobId: 'job-3',
    overall: 78,
    dimensions: { skills: 80, experience: 82, culture: 71, compensation: 78 },
    matchedSkills: ['React', 'TypeScript', 'PostgreSQL', 'Node.js'],
    missingSkills: ['A/B testing', 'Analytics instrumentation', 'Product metrics'],
    recommendations: [
      'Document any A/B experiments you\'ve run, even informal ones',
      'Add analytics tooling (Amplitude, Mixpanel, or PostHog) to your tech stack mentions',
      'Growth eng values data intuition — mention any metrics you\'ve moved or tracked',
    ],
  },
  'job-4': {
    jobId: 'job-4',
    overall: 72,
    dimensions: { skills: 70, experience: 78, culture: 68, compensation: 71 },
    matchedSkills: ['TypeScript', 'Python', 'Node.js', 'Docker'],
    missingSkills: ['Rust', 'IDE extensions', 'ML integration', 'Team leadership (8+ engineers)'],
    recommendations: [
      'Build a simple VS Code extension to demonstrate IDE tooling capability',
      'Learn Rust basics — even a small project demonstrates commitment to this stack',
      'Highlight any mentoring or technical leadership experience in more detail',
      'Contributing to Copilot-adjacent OSS would be highly relevant',
    ],
  },
  'job-5': {
    jobId: 'job-5',
    overall: 68,
    dimensions: { skills: 72, experience: 65, culture: 70, compensation: 64 },
    matchedSkills: ['React', 'TypeScript', 'CSS'],
    missingSkills: ['Storybook', 'Design tokens', 'Accessibility (WCAG)', 'WebGL'],
    recommendations: [
      'Set up Storybook for a personal project and document it in your portfolio',
      'Get WCAG 2.1 certified or write a blog post on accessibility auditing',
      'Design systems work requires deep CSS knowledge — showcase advanced CSS techniques',
    ],
  },
  'job-6': {
    jobId: 'job-6',
    overall: 55,
    dimensions: { skills: 45, experience: 62, culture: 55, compensation: 58 },
    matchedSkills: ['Python', 'SQL', 'Docker'],
    missingSkills: ['Scala', 'Apache Spark', 'Distributed systems', 'Query optimization', 'Data engineering'],
    recommendations: [
      'This role requires significant upskilling in data engineering — consider a targeted course',
      'Spark certification would substantially close the gap',
      'Your backend experience is transferable — frame it around scalability and performance',
    ],
  },
}

export const mockTailoredResumes: Record<string, TailoredResume> = {
  'job-1': {
    jobId: 'job-1',
    original: `Alex Chen — Senior Full-Stack Engineer
alex@example.com · github.com/alexchen

EXPERIENCE
Senior Software Engineer, Acme Corp (2022–Present)
- Led frontend architecture for SaaS analytics platform
- Built reusable design system used by 5 teams
- Reduced bundle size 40% via code splitting

Full-Stack Engineer, StartupXYZ (2019–2021)
- Built core product features end-to-end
- Designed REST APIs for 3 client apps

SKILLS
TypeScript, React, Node.js, PostgreSQL, GraphQL, Docker, AWS, Python

EDUCATION
UC Berkeley — B.S. Computer Science, 2019`,
    tailored: `Alex Chen — Senior Frontend Engineer
alex@example.com · github.com/alexchen

EXPERIENCE
Senior Software Engineer, Acme Corp (2022–Present)
- Led React/TypeScript frontend architecture for high-scale SaaS analytics platform serving 50k+ users
- Designed and built component library (design system) adopted by 5 engineering teams, reducing UI dev time 30%
- Improved Core Web Vitals: 40% bundle reduction via code splitting; P95 LCP from 4.2s → 1.8s
- Drove GraphQL API adoption across 3 product surfaces; collaborated directly with design on UX flows

Full-Stack Engineer, StartupXYZ (2019–2021)
- Built React-based checkout and onboarding flows serving 100k MAU
- Designed GraphQL + REST APIs consumed by web, iOS, and Android clients
- Owned performance budget: maintained <200kb JS budget across all routes

SKILLS
TypeScript · React · GraphQL · Node.js · PostgreSQL · Design Systems · Performance · Docker · AWS

EDUCATION
UC Berkeley — B.S. Computer Science, 2019`,
    changes: [
      { type: 'removed', content: 'Alex Chen — Senior Full-Stack Engineer' },
      { type: 'added', content: 'Alex Chen — Senior Frontend Engineer' },
      { type: 'unchanged', content: 'alex@example.com · github.com/alexchen' },
      { type: 'removed', content: '- Led frontend architecture for SaaS analytics platform' },
      { type: 'added', content: '- Led React/TypeScript frontend architecture for high-scale SaaS analytics platform serving 50k+ users' },
      { type: 'removed', content: '- Built reusable design system used by 5 teams' },
      { type: 'added', content: '- Designed and built component library (design system) adopted by 5 engineering teams, reducing UI dev time 30%' },
      { type: 'removed', content: '- Reduced bundle size 40% via code splitting' },
      { type: 'added', content: '- Improved Core Web Vitals: 40% bundle reduction via code splitting; P95 LCP from 4.2s → 1.8s' },
      { type: 'added', content: '- Drove GraphQL API adoption across 3 product surfaces; collaborated directly with design on UX flows' },
    ],
    atsKeywords: [
      { keyword: 'React', found: true, frequency: 3 },
      { keyword: 'TypeScript', found: true, frequency: 2 },
      { keyword: 'GraphQL', found: true, frequency: 2 },
      { keyword: 'Design Systems', found: true, frequency: 1 },
      { keyword: 'Performance optimization', found: true, frequency: 2 },
      { keyword: 'Core Web Vitals', found: true, frequency: 1 },
      { keyword: 'WebGL', found: false, frequency: 0 },
      { keyword: 'Figma', found: false, frequency: 0 },
    ],
  },
}
