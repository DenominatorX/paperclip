import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useOuraStore = create(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      tokenExpiry: null,
      isConnected: false,
      personalInfo: null,
      ringConfig: null,

      setTokens: (access, refresh, expiresIn) => set({
        accessToken: access,
        refreshToken: refresh,
        tokenExpiry: Date.now() + expiresIn * 1000,
        isConnected: true,
      }),
      clearTokens: () => set({
        accessToken: null,
        refreshToken: null,
        tokenExpiry: null,
        isConnected: false,
        personalInfo: null,
        ringConfig: null,
      }),
      setPersonalInfo: (info) => set({ personalInfo: info }),
      setRingConfig: (config) => set({ ringConfig: config }),
      isTokenExpired: () => {
        const { tokenExpiry } = get()
        return !tokenExpiry || Date.now() > tokenExpiry - 60000
      },
    }),
    { name: 'dx-hub-oura' }
  )
)

export default useOuraStore
