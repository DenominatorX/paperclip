import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useSettingsStore = create(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      sidebarSection: null, // 'oura' | 'omi' | 'govee' | null
      dateRange: { start: null, end: null },
      autoRefresh: false,
      autoRefreshInterval: 60000, // 1 minute
      temperatureUnit: 'F', // 'F' | 'C'

      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarSection: (section) => set((s) => ({
        sidebarSection: s.sidebarSection === section ? null : section,
      })),
      setDateRange: (start, end) => set({ dateRange: { start, end } }),
      setAutoRefresh: (enabled) => set({ autoRefresh: enabled }),
      setAutoRefreshInterval: (ms) => set({ autoRefreshInterval: ms }),
      setTemperatureUnit: (unit) => set({ temperatureUnit: unit }),
    }),
    { name: 'dx-hub-settings' }
  )
)

export default useSettingsStore
