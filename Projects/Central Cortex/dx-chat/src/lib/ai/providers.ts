import type { AIConfig } from './config';

export type ProviderKey = 'anthropic' | 'openai' | 'xai' | 'google' | 'openrouter';

export interface ProviderInfo {
  id: ProviderKey;
  name: string;
  configKey: keyof AIConfig;
  modelPrefix: string;
  defaultModels: string[];
  modelsEndpoint?: string;
  modelsAuthHeader?: (key: string) => Record<string, string>;
}

export const PROVIDERS: ProviderInfo[] = [
  {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    configKey: 'anthropicKey',
    modelPrefix: 'claude-',
    defaultModels: [
      'claude-sonnet-4-6',
      'claude-opus-4-6',
      'claude-haiku-4-5-20251001',
      'claude-3-5-sonnet-20241022',
      'claude-3-5-haiku-20241022',
    ],
    modelsEndpoint: 'https://api.anthropic.com/v1/models',
    modelsAuthHeader: (key) => ({ 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }),
  },
  {
    id: 'openai',
    name: 'OpenAI (GPT)',
    configKey: 'openaiKey',
    modelPrefix: 'gpt-',
    defaultModels: ['gpt-4o', 'gpt-4o-mini', 'o3', 'o4-mini', 'o1'],
    modelsEndpoint: 'https://api.openai.com/v1/models',
    modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  {
    id: 'xai',
    name: 'xAI (Grok)',
    configKey: 'xaiKey',
    modelPrefix: 'grok-',
    defaultModels: ['grok-3', 'grok-3-fast', 'grok-3-mini', 'grok-3-mini-fast', 'grok-2-1212'],
    modelsEndpoint: 'https://api.x.ai/v1/models',
    modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  {
    id: 'google',
    name: 'Google (Gemini)',
    configKey: 'googleKey',
    modelPrefix: 'gemini-',
    defaultModels: ['gemini-3.1-pro', 'gemini-3.1-flash-lite', 'gemini-3-deep-think', 'gemini-3-flash', 'gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash-image', 'gemini-2.0-flash', 'gemini-1.5-pro'],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    configKey: 'openRouterKey',
    modelPrefix: 'openrouter/',
    defaultModels: ['openrouter/auto', 'openrouter/anthropic/claude-sonnet-4-6', 'openrouter/openai/gpt-4o'],
    modelsEndpoint: 'https://openrouter.ai/api/v1/models',
    modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
  },
];

export function providerForModel(model: string): ProviderKey {
  if (model.startsWith('claude-')) return 'anthropic';
  if (model.startsWith('grok-')) return 'xai';
  if (model.startsWith('gemini-')) return 'google';
  if (model.startsWith('openrouter/')) return 'openrouter';
  if (
    model.startsWith('gpt-') ||
    model.startsWith('o1') ||
    model.startsWith('o3') ||
    model.startsWith('o4') ||
    model.startsWith('codex-')
  ) return 'openai';
  return 'openai';
}

/** Fetch the list of model IDs from a provider's API. Falls back to defaultModels on error. */
export async function fetchProviderModels(provider: ProviderInfo, apiKey: string): Promise<string[]> {
  if (!provider.modelsEndpoint || !provider.modelsAuthHeader) {
    return provider.defaultModels;
  }
  try {
    const res = await fetch(provider.modelsEndpoint, {
      headers: { ...provider.modelsAuthHeader(apiKey), 'Content-Type': 'application/json' },
    });
    if (!res.ok) return provider.defaultModels;
    const json = await res.json() as { data?: { id: string }[] };
    const ids = (json.data ?? []).map((m) => m.id).filter(Boolean);
    if (ids.length === 0) return provider.defaultModels;
    // For OpenAI/xAI filter to relevant models by prefix
    if (provider.id === 'openai') {
      const relevant = ids.filter(id =>
        id.startsWith('gpt-') || id.startsWith('o1') || id.startsWith('o3') || id.startsWith('o4') || id.startsWith('codex-')
      );
      return relevant.length > 0 ? relevant : ids;
    }
    return ids;
  } catch {
    return provider.defaultModels;
  }
}
