export interface AIConfig {
  googleKey?: string;
  anthropicKey?: string;
  openaiKey?: string;
  openRouterKey?: string;
  xaiKey?: string;
  /** Display name of the human user shown to all agents */
  userName?: string;
  /** Additional context about the user injected into every agent's system prompt */
  userContext?: string;
  /** Paperclip/OpenClaw API base URL (default: http://127.0.0.1:3100) */
  paperclipUrl?: string;
  /** Paperclip company ID to sync agents from */
  paperclipCompanyId?: string;
  /** Paperclip API key for tool-call actions from chat agents */
  paperclipApiKey?: string;
  /** Cloudflare sync Worker URL (e.g. https://dx-chat-sync.your-domain.workers.dev) */
  cloudflareWorkerUrl?: string;
  /** Cloudflare sync Worker bearer token (SYNC_TOKEN secret) */
  cloudflareWorkerToken?: string;
}

interface ConfigState {
  config: AIConfig;
  setConfig: (config: Partial<AIConfig>) => void;
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      config: {},
      setConfig: (config) => set((state) => ({ config: { ...state.config, ...config } })),
    }),
    {
      name: 'ai-config-storage',
    }
  )
);
