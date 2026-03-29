import type { Profile } from '../types'

export const mockProfile: Profile = {
  id: 'user-1',
  name: 'Alex Chen',
  email: 'alex@example.com',
  headline: 'Senior Full-Stack Engineer · TypeScript · React · Node.js',
  skills: [
    'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'GraphQL',
    'Docker', 'AWS', 'Python', 'Redis', 'Next.js',
  ],
  experience: [
    {
      company: 'Acme Corp',
      title: 'Senior Software Engineer',
      startDate: '2022-01',
      endDate: null,
      description: 'Led frontend architecture for a SaaS analytics platform. Built reusable design system used by 5 teams. Reduced bundle size by 40% through code splitting and lazy loading.',
    },
    {
      company: 'StartupXYZ',
      title: 'Full-Stack Engineer',
      startDate: '2019-06',
      endDate: '2021-12',
      description: 'Built core product features end-to-end. Designed REST APIs consumed by 3 clients. Integrated third-party payment, auth, and analytics services.',
    },
  ],
  education: [
    {
      institution: 'UC Berkeley',
      degree: 'B.S.',
      field: 'Computer Science',
      year: 2019,
    },
  ],
  resumeText: `Alex Chen — Senior Full-Stack Engineer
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
}
