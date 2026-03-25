import { create } from 'zustand';
import { useConfigStore } from './config';

export type ProviderStatus = 'ok' | 'error' | 'checking' | 'unconfigured';

export interface ProviderStatuses {
  anthropic: ProviderStatus;
  google: ProviderStatus;
  openai: ProviderStatus;
  xai: ProviderStatus;
  openrouter: ProviderStatus;
}

interface PingState {
  statuses: ProviderStatuses;
  lastChecked: number | null;
  pingAll: () => Promise<void>;
}

async function pingEndpoint(url: string, headers: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(5000),
    });
    // 2xx = ok; 401 = server reachable but key invalid (still connectable)
    return res.ok || res.status === 401;
  } catch {
    return false;
  }
}

export const useProviderStatusStore = create<PingState>((set) => ({
  statuses: {
    anthropic: 'unconfigured',
    google: 'unconfigured',
    openai: 'unconfigured',
    xai: 'unconfigured',
    openrouter: 'unconfigured',
  },
  lastChecked: null,

  pingAll: async () => {
    const config = useConfigStore.getState().config;

    const nextStatuses: ProviderStatuses = {
      anthropic: config.anthropicKey ? 'checking' : 'unconfigured',
      google: config.googleKey ? 'checking' : 'unconfigured',
      openai: config.openaiKey ? 'checking' : 'unconfigured',
      xai: config.xaiKey ? 'checking' : 'unconfigured',
      openrouter: config.openRouterKey ? 'checking' : 'unconfigured',
    };
    set({ statuses: { ...nextStatuses } });

    const checks: Array<{ key: keyof ProviderStatuses; fn: () => Promise<boolean> }> = [];

    if (config.anthropicKey) {
      checks.push({
        key: 'anthropic',
        fn: () =>
          pingEndpoint('https://api.anthropic.com/v1/models', {
            'x-api-key': config.anthropicKey!,
            'anthropic-version': '2023-06-01',
          }),
      });
    }
    if (config.googleKey) {
      checks.push({
        key: 'google',
        fn: () =>
          pingEndpoint(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${config.googleKey}`,
            {}
          ),
      });
    }
    if (config.openaiKey) {
      checks.push({
        key: 'openai',
        fn: () =>
          pingEndpoint('https://api.openai.com/v1/models', {
            Authorization: `Bearer ${config.openaiKey}`,
          }),
      });
    }
    if (config.xaiKey) {
      checks.push({
        key: 'xai',
        fn: () =>
          pingEndpoint('https://api.x.ai/v1/models', {
            Authorization: `Bearer ${config.xaiKey}`,
          }),
      });
    }
    if (config.openRouterKey) {
      checks.push({
        key: 'openrouter',
        fn: () =>
          pingEndpoint('https://openrouter.ai/api/v1/models', {
            Authorization: `Bearer ${config.openRouterKey}`,
          }),
      });
    }

    const results = await Promise.allSettled(checks.map((c) => c.fn()));
    const finalStatuses = { ...nextStatuses };
    results.forEach((result, i) => {
      const key = checks[i].key;
      if (result.status === 'fulfilled') {
        finalStatuses[key] = result.value ? 'ok' : 'error';
      } else {
        finalStatuses[key] = 'error';
      }
    });

    set({ statuses: finalStatuses, lastChecked: Date.now() });
  },
}));
