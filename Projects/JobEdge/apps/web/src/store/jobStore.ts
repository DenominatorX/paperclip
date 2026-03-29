import { create } from 'zustand'
import type { Job, SortOption } from '../types'
import { mockJobs } from '../mocks/jobs'

interface JobFilters {
  query: string
  remote: boolean | null
  salaryMin: number
  salaryMax: number
  sort: SortOption
}

interface JobState {
  jobs: Job[]
  filters: JobFilters
  isLoading: boolean
  setFilters: (filters: Partial<JobFilters>) => void
  setLoading: (loading: boolean) => void
  search: (query?: string) => void
  filteredJobs: () => Job[]
}

const defaultFilters: JobFilters = {
  query: '',
  remote: null,
  salaryMin: 0,
  salaryMax: 400000,
  sort: 'relevance',
}

export const useJobStore = create<JobState>((set, get) => ({
  jobs: mockJobs,
  filters: defaultFilters,
  isLoading: false,

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  setLoading: (isLoading) => set({ isLoading }),

  search: async (query) => {
    set({ isLoading: true })
    if (query !== undefined) {
      set((state) => ({ filters: { ...state.filters, query } }))
    }
    await new Promise((r) => setTimeout(r, 600))
    set({ isLoading: false })
  },

  filteredJobs: () => {
    const { jobs, filters } = get()
    let result = [...jobs]

    if (filters.query) {
      const q = filters.query.toLowerCase()
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q)
      )
    }
    if (filters.remote !== null) {
      result = result.filter((j) => j.remote === filters.remote)
    }
    result = result.filter(
      (j) => j.salaryMin >= filters.salaryMin && j.salaryMax <= filters.salaryMax
    )

    if (filters.sort === 'fitScore') {
      result.sort((a, b) => (b.fitScore ?? 0) - (a.fitScore ?? 0))
    } else if (filters.sort === 'recency') {
      result.sort(
        (a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
      )
    }

    return result
  },
}))
