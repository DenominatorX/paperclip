import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../api/mock'
import { api } from '../api/client'

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist<AuthState>(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null })
        try {
          const { accessToken, user } = await api.login(email, password)
          set({ user, token: accessToken, isLoading: false })
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'LOGIN_FAILED'
          set({ error: msg, isLoading: false })
        }
      },

      logout: () => {
        api.logout().catch(() => {})
        set({ user: null, token: null })
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'cc-auth',
      partialize: (state: AuthState) => ({ token: state.token, user: state.user }) as AuthState,
    }
  )
)
