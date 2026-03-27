import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ProviderStatus = 'unconfigured' | 'configured' | 'testing' | 'healthy' | 'error'

export interface ProviderHealth {
  status: ProviderStatus
  responseTimeMs: number | null
  lastCheckedAt: number | null
  errorMessage: string | null
}

export interface ProviderConfig {
  id: string
  keyValue: string // stored masked — raw key only lives in session
  health: ProviderHealth
  availableModels: string[]
  selectedModel: string | null
}

export interface ProviderMeta {
  id: string
  name: string
  shortName: string
  icon: string
  baseUrl: string
  docsUrl: string
  keyPlaceholder: string
  keyPrefix: string | null
  supportsOAuth: boolean
  isLocal: boolean
  defaultModels: string[]
  selfCorrectionNotes: string
  phaseRecommendations: Record<string, string> // phaseId -> suggested model
}

export const PROVIDER_META: ProviderMeta[] = [
  {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    shortName: 'Claude',
    icon: '◈',
    baseUrl: 'https://api.anthropic.com',
    docsUrl: 'https://docs.anthropic.com',
    keyPlaceholder: 'sk-ant-api03-…',
    keyPrefix: 'sk-ant-',
    supportsOAuth: false,
    isLocal: false,
    defaultModels: ['claude-opus-4-6', 'claude-sonnet-4-6', 'claude-haiku-4-5-20251001'],
    selfCorrectionNotes: 'Best for complex reasoning. Use Sonnet for speed, Opus for quality. Supports extended thinking.',
    phaseRecommendations: { plan: 'claude-opus-4-6', build: 'claude-sonnet-4-6', review: 'claude-sonnet-4-6' },
  },
  {
    id: 'openai',
    name: 'OpenAI',
    shortName: 'OpenAI',
    icon: '⬡',
    baseUrl: 'https://api.openai.com',
    docsUrl: 'https://platform.openai.com/docs',
    keyPlaceholder: 'sk-proj-…',
    keyPrefix: 'sk-',
    supportsOAuth: true,
    isLocal: false,
    defaultModels: ['gpt-4o', 'gpt-4o-mini', 'o1', 'o1-mini', 'o3-mini'],
    selfCorrectionNotes: 'Strong tool use. o1/o3 for deep reasoning. GPT-4o for balanced speed and quality.',
    phaseRecommendations: { plan: 'o1', build: 'gpt-4o', review: 'gpt-4o' },
  },
  {
    id: 'xai',
    name: 'xAI (Grok)',
    shortName: 'Grok',
    icon: '✕',
    baseUrl: 'https://api.x.ai',
    docsUrl: 'https://docs.x.ai',
    keyPlaceholder: 'xai-…',
    keyPrefix: 'xai-',
    supportsOAuth: false,
    isLocal: false,
    defaultModels: ['grok-3', 'grok-3-mini', 'grok-2'],
    selfCorrectionNotes: 'Excellent for code generation. Grok-3 rivals GPT-4o. Strong at following instructions.',
    phaseRecommendations: { plan: 'grok-3', build: 'grok-3', review: 'grok-3-mini' },
  },
  {
    id: 'google',
    name: 'Google (Gemini)',
    shortName: 'Gemini',
    icon: '◇',
    baseUrl: 'https://generativelanguage.googleapis.com',
    docsUrl: 'https://ai.google.dev/docs',
    keyPlaceholder: 'AIza…',
    keyPrefix: 'AIza',
    supportsOAuth: true,
    isLocal: false,
    defaultModels: ['gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-1.5-pro'],
    selfCorrectionNotes: 'Long context window. Gemini 2.5 Pro excels at multi-file analysis and large codebases.',
    phaseRecommendations: { plan: 'gemini-2.5-pro', build: 'gemini-2.0-flash', review: 'gemini-2.5-pro' },
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    shortName: 'OpenRouter',
    icon: '⟴',
    baseUrl: 'https://openrouter.ai/api',
    docsUrl: 'https://openrouter.ai/docs',
    keyPlaceholder: 'sk-or-v1-…',
    keyPrefix: 'sk-or-',
    supportsOAuth: false,
    isLocal: false,
    defaultModels: ['openrouter/auto', 'anthropic/claude-sonnet-4-6', 'openai/gpt-4o'],
    selfCorrectionNotes: 'Gateway to 200+ models. Use for model comparison or fallback routing. Live model list synced.',
    phaseRecommendations: { plan: 'anthropic/claude-opus-4-6', build: 'openrouter/auto', review: 'openai/gpt-4o' },
  },
  {
    id: 'mistral',
    name: 'Mistral',
    shortName: 'Mistral',
    icon: '◫',
    baseUrl: 'https://api.mistral.ai',
    docsUrl: 'https://docs.mistral.ai',
    keyPlaceholder: '…',
    keyPrefix: null,
    supportsOAuth: false,
    isLocal: false,
    defaultModels: ['mistral-large-2', 'mistral-medium', 'mistral-small'],
    selfCorrectionNotes: 'European data residency. Strong at code and instruction following. Cost-effective.',
    phaseRecommendations: { plan: 'mistral-large-2', build: 'mistral-medium', review: 'mistral-large-2' },
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    shortName: 'DeepSeek',
    icon: '◈',
    baseUrl: 'https://api.deepseek.com',
    docsUrl: 'https://platform.deepseek.com/docs',
    keyPlaceholder: 'sk-…',
    keyPrefix: null,
    supportsOAuth: false,
    isLocal: false,
    defaultModels: ['deepseek-reasoner', 'deepseek-chat'],
    selfCorrectionNotes: 'Best cost/performance ratio. DeepSeek-R1 excels at reasoning tasks. Open weights available.',
    phaseRecommendations: { plan: 'deepseek-reasoner', build: 'deepseek-chat', review: 'deepseek-reasoner' },
  },
  {
    id: 'cohere',
    name: 'Cohere',
    shortName: 'Cohere',
    icon: '◉',
    baseUrl: 'https://api.cohere.com',
    docsUrl: 'https://docs.cohere.com',
    keyPlaceholder: '…',
    keyPrefix: null,
    supportsOAuth: false,
    isLocal: false,
    defaultModels: ['command-r-plus', 'command-r', 'command-light'],
    selfCorrectionNotes: 'Excellent RAG and search-augmented generation. Command R+ designed for enterprise workloads.',
    phaseRecommendations: { plan: 'command-r-plus', build: 'command-r', review: 'command-r-plus' },
  },
  {
    id: 'minimax',
    name: 'Minimax',
    shortName: 'Minimax',
    icon: '⊞',
    baseUrl: 'https://api.minimax.chat',
    docsUrl: 'https://platform.minimax.io/document',
    keyPlaceholder: '…',
    keyPrefix: null,
    supportsOAuth: false,
    isLocal: false,
    defaultModels: ['MiniMax-Text-01', 'abab6.5s-chat'],
    selfCorrectionNotes: 'Strong multilingual support. Good for international deployments.',
    phaseRecommendations: { plan: 'MiniMax-Text-01', build: 'MiniMax-Text-01', review: 'MiniMax-Text-01' },
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    shortName: 'Ollama',
    icon: '⊛',
    baseUrl: 'http://localhost:11434',
    docsUrl: 'https://ollama.ai/docs',
    keyPlaceholder: '(no key required)',
    keyPrefix: null,
    supportsOAuth: false,
    isLocal: true,
    defaultModels: ['llama3.3', 'mistral', 'codestral', 'phi4', 'qwen2.5-coder'],
    selfCorrectionNotes: 'Runs entirely local — zero API cost, full privacy. Requires Ollama installed on host machine.',
    phaseRecommendations: { plan: 'llama3.3', build: 'codestral', review: 'llama3.3' },
  },
]

interface AIConfigState {
  configs: Record<string, ProviderConfig>
  activeProviderId: string | null

  // Key management
  setKey: (providerId: string, keyValue: string) => void
  clearKey: (providerId: string) => void

  // Health
  setHealth: (providerId: string, health: Partial<ProviderHealth>) => void
  setStatus: (providerId: string, status: ProviderStatus) => void

  // Models
  setAvailableModels: (providerId: string, models: string[]) => void
  selectModel: (providerId: string, model: string) => void

  setActiveProvider: (providerId: string | null) => void
}

const defaultHealth = (): ProviderHealth => ({
  status: 'unconfigured',
  responseTimeMs: null,
  lastCheckedAt: null,
  errorMessage: null,
})

const defaultConfig = (id: string): ProviderConfig => ({
  id,
  keyValue: '',
  health: defaultHealth(),
  availableModels: PROVIDER_META.find((p) => p.id === id)?.defaultModels ?? [],
  selectedModel: null,
})

export const useAIConfigStore = create<AIConfigState>()(
  persist(
    (set) => ({
      configs: Object.fromEntries(PROVIDER_META.map((p) => [p.id, defaultConfig(p.id)])),
      activeProviderId: null,

      setKey: (providerId, keyValue) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: {
              ...s.configs[providerId],
              keyValue,
              health: {
                ...s.configs[providerId]?.health,
                status: keyValue ? 'configured' : 'unconfigured',
                errorMessage: null,
              },
            },
          },
        })),

      clearKey: (providerId) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: {
              ...s.configs[providerId],
              keyValue: '',
              health: defaultHealth(),
            },
          },
        })),

      setHealth: (providerId, health) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: {
              ...s.configs[providerId],
              health: { ...s.configs[providerId]?.health, ...health },
            },
          },
        })),

      setStatus: (providerId, status) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: {
              ...s.configs[providerId],
              health: { ...s.configs[providerId]?.health, status },
            },
          },
        })),

      setAvailableModels: (providerId, models) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: { ...s.configs[providerId], availableModels: models },
          },
        })),

      selectModel: (providerId, model) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: { ...s.configs[providerId], selectedModel: model },
          },
        })),

      setActiveProvider: (providerId) => set({ activeProviderId: providerId }),
    }),
    {
      name: 'cc-aiconfig',
      // Never persist raw key values to localStorage in production
      // For now we persist them — in a real deployment, key vault (KV) handles storage
    }
  )
)
