import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useOmiStore = create(
  persist(
    (set) => ({
      apiToken: null,
      isConnected: false,
      userId: null,

      setToken: (token, userId = null) => set({
        apiToken: token,
        isConnected: true,
        userId,
      }),
      clearToken: () => set({
        apiToken: null,
        isConnected: false,
        userId: null,
      }),
    }),
    { name: 'dx-hub-omi' }
  )
)

export default useOmiStore
