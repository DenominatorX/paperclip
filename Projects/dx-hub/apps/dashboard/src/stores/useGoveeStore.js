import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useGoveeStore = create(
  persist(
    (set) => ({
      apiKey: null,
      isConnected: false,
      devices: [],
      rooms: {},

      setApiKey: (key) => set({ apiKey: key, isConnected: true }),
      clearApiKey: () => set({ apiKey: null, isConnected: false, devices: [] }),
      setDevices: (devices) => set({ devices }),
      updateDeviceState: (deviceId, state) => set((s) => ({
        devices: s.devices.map((d) =>
          d.device === deviceId ? { ...d, ...state } : d
        ),
      })),
      setRooms: (rooms) => set({ rooms }),
      assignDeviceToRoom: (deviceId, room) => set((s) => ({
        rooms: { ...s.rooms, [room]: [...(s.rooms[room] || []), deviceId] },
      })),
    }),
    { name: 'dx-hub-govee' }
  )
)

export default useGoveeStore
