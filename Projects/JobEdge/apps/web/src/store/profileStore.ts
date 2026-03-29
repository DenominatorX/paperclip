import { create } from 'zustand'
import type { Profile } from '../types'
import { mockProfile } from '../mocks/profile'

interface ProfileState {
  profile: Profile | null
  isLoading: boolean
  hasProfile: boolean
  setProfile: (profile: Profile) => void
  setLoading: (loading: boolean) => void
  clearProfile: () => void
}

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  isLoading: false,
  hasProfile: false,

  setProfile: (profile) => set({ profile, hasProfile: true }),
  setLoading: (isLoading) => set({ isLoading }),
  clearProfile: () => set({ profile: null, hasProfile: false }),
}))

// Simulate loading a profile from resume text
export async function parseResumeText(text: string): Promise<Profile> {
  await new Promise((r) => setTimeout(r, 1800))
  return { ...mockProfile, resumeText: text }
}
