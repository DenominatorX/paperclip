import { create } from 'zustand'
import type { PostedJob } from '../mocks/employer'
import { mockPostedJobs } from '../mocks/employer'

export type PostStep = 'chat' | 'preview' | 'published'

export interface GeneratedJD {
  title: string
  about: string
  requirements: string[]
  salary: string
  benefits: string[]
  location: string
}

interface EmployerState {
  postedJobs: PostedJob[]
  postStep: PostStep
  chatAnswers: Record<string, string>
  generatedJD: GeneratedJD | null
  isGenerating: boolean
  setPostStep: (step: PostStep) => void
  setChatAnswer: (id: string, answer: string) => void
  generateJD: () => void
  updateJD: (jd: Partial<GeneratedJD>) => void
  publishJob: () => PostedJob
  resetPost: () => void
}

function buildJDFromAnswers(answers: Record<string, string>): GeneratedJD {
  const role = answers.role || 'Engineer'
  const comp = answers.compensation || '$120K–$160K'
  const reqs = answers.requirements || 'React, TypeScript'

  return {
    title: role.split(' on ')[0].trim(),
    about: `We're looking for a talented ${role.split(' on ')[0].trim()} to join our team. ${answers.team || 'You\'ll work on exciting challenges and collaborate with a talented, tight-knit team.'} This is a rare opportunity to have real ownership and impact on a product that users love.`,
    requirements: reqs
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .concat(['Strong communication skills', 'Passion for craft']),
    salary: comp,
    benefits: [
      'Equity (competitive vesting schedule)',
      'Flexible remote-first culture',
      'Top-tier health, dental, vision',
      '$1,000/year learning & development budget',
      'Home office stipend',
    ],
    location: 'Remote / Hybrid',
  }
}

export const useEmployerStore = create<EmployerState>((set, get) => ({
  postedJobs: mockPostedJobs,
  postStep: 'chat',
  chatAnswers: {},
  generatedJD: null,
  isGenerating: false,

  setPostStep: (step) => set({ postStep: step }),

  setChatAnswer: (id, answer) =>
    set((state) => ({
      chatAnswers: { ...state.chatAnswers, [id]: answer },
    })),

  generateJD: () => {
    set({ isGenerating: true })
    setTimeout(() => {
      const jd = buildJDFromAnswers(get().chatAnswers)
      set({ generatedJD: jd, isGenerating: false, postStep: 'preview' })
    }, 2200)
  },

  updateJD: (partial) =>
    set((state) => ({
      generatedJD: state.generatedJD ? { ...state.generatedJD, ...partial } : null,
    })),

  publishJob: () => {
    const { generatedJD, postedJobs } = get()
    const newJob: PostedJob = {
      id: `posted-${Date.now()}`,
      title: generatedJD?.title || 'New Role',
      company: 'Acme Corp',
      location: generatedJD?.location || 'Remote',
      remote: true,
      salaryMin: 140000,
      salaryMax: 200000,
      status: 'active',
      postedAt: new Date().toISOString(),
      applicantCount: 0,
      matchCount: 0,
      fitScoreDistribution: [],
      description: generatedJD?.about || '',
      requirements: generatedJD?.requirements || [],
      benefits: generatedJD?.benefits || [],
      candidates: [],
    }
    set({ postedJobs: [newJob, ...postedJobs], postStep: 'published' })
    return newJob
  },

  resetPost: () =>
    set({ postStep: 'chat', chatAnswers: {}, generatedJD: null, isGenerating: false }),
}))
