import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SoundName } from './engine';

export interface AgentSoundOverrides {
  enabled?: boolean | null;
  volume?: number | null;
  imReceivedSound?: SoundName | 'none' | null;
}

interface SoundState {
  soundsEnabled: boolean;
  globalVolume: number;
  eventSounds: {
    imReceived: SoundName | 'none';
    imSent: SoundName | 'none';
    doorOpen: SoundName | 'none';
    doorClose: SoundName | 'none';
    error: SoundName | 'none';
  };
  agentOverrides: Record<string, AgentSoundOverrides>;
  notificationsEnabled: boolean;
  notifyOnlyWhenUnfocused: boolean;
  notificationPreview: boolean;

  setSoundsEnabled: (enabled: boolean) => void;
  setGlobalVolume: (volume: number) => void;
  setEventSound: (event: keyof SoundState['eventSounds'], sound: SoundName | 'none') => void;
  setAgentOverride: (agentId: string, overrides: AgentSoundOverrides) => void;
  clearAgentOverride: (agentId: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setNotifyOnlyWhenUnfocused: (enabled: boolean) => void;
  setNotificationPreview: (enabled: boolean) => void;
}

export const useSoundStore = create<SoundState>()(
  persist(
    (set) => ({
      soundsEnabled: true,
      globalVolume: 0.5,
      eventSounds: {
        imReceived: 'im-received',
        imSent: 'im-sent',
        doorOpen: 'door-open',
        doorClose: 'door-close',
        error: 'error',
      },
      agentOverrides: {},
      notificationsEnabled: true,
      notifyOnlyWhenUnfocused: true,
      notificationPreview: true,

      setSoundsEnabled: (enabled) => set({ soundsEnabled: enabled }),
      setGlobalVolume: (volume) => set({ globalVolume: Math.max(0, Math.min(1, volume)) }),
      setEventSound: (event, sound) =>
        set((s) => ({ eventSounds: { ...s.eventSounds, [event]: sound } })),
      setAgentOverride: (agentId, overrides) =>
        set((s) => ({
          agentOverrides: {
            ...s.agentOverrides,
            [agentId]: { ...s.agentOverrides[agentId], ...overrides },
          },
        })),
      clearAgentOverride: (agentId) =>
        set((s) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [agentId]: _, ...rest } = s.agentOverrides;
          return { agentOverrides: rest };
        }),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      setNotifyOnlyWhenUnfocused: (enabled) => set({ notifyOnlyWhenUnfocused: enabled }),
      setNotificationPreview: (enabled) => set({ notificationPreview: enabled }),
    }),
    { name: 'sound-notification-storage' }
  )
);
