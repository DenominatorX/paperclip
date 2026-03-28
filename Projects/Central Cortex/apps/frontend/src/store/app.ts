import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme =
  | 'default'
  | 'ivory'
  | 'champagne'
  | 'slate'
  | 'onyx'
  | 'ember'
  | 'arctic'
  | 'bronze'
  | 'cobalt'
  | 'midnight'

interface AppState {
  theme: Theme
  setTheme: (theme: Theme) => void
  sidebarOpen: boolean
  toggleSidebar: () => void
  issueAutoScroll: boolean
  setIssueAutoScroll: (v: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'default',
      setTheme: (theme) => {
        // Apply theme class to body
        document.body.className = theme === 'default' ? '' : `theme-${theme}`
        set({ theme })
      },
      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      issueAutoScroll: true,
      setIssueAutoScroll: (v) => set({ issueAutoScroll: v }),
    }),
    { name: 'cc-app' }
  )
)
