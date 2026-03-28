import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ProviderStatus = 'unconfigured' | 'configured' | 'testing' | 'healthy' | 'error'

// Model capability tags for filtering
export type ModelCapability = 'tools' | 'streaming' | 'vision' | 'json-mode' | 'reasoning' | 'code' | 'long-context'
export const CAPABILITY_LABELS: Record<ModelCapability, string> = {
  'tools': 'Tool Use',
  'streaming': 'Streaming',
  'vision': 'Vision',
  'json-mode': 'JSON Mode',
  'reasoning': 'Reasoning',
  'code': 'Code',
  'long-context': 'Long Context',
}

export interface ModelMeta {
  id: string
  displayName: string
  capabilities: ModelCapability[]
  contextWindowK: number // context in K tokens
  inputCostPer1M: number | null // USD, null = unknown/free
  outputCostPer1M: number | null
}

// Health snapshot for trend chart (7-day history)
export interface HealthSnapshot {
  timestamp: number
  status: ProviderStatus
  responseTimeMs: number | null
  errorRate: number | null
}

// Deployment lifecycle phases for model selection
export type LifecyclePhase = 'poc' | 'alpha' | 'beta' | 'production'
export const LIFECYCLE_PHASES: { id: LifecyclePhase; label: string; description: string }[] = [
  { id: 'poc', label: 'Proof of Concept', description: 'Rapid prototyping — cost matters less than speed' },
  { id: 'alpha', label: 'Alpha', description: 'Internal testing — balance quality and cost' },
  { id: 'beta', label: 'Beta', description: 'Limited external users — quality is critical' },
  { id: 'production', label: 'Production', description: 'Full deployment — reliability and performance paramount' },
]

export interface ProviderHealth {
  status: ProviderStatus
  responseTimeMs: number | null
  lastCheckedAt: number | null
  errorMessage: string | null
  errorRate: number | null // percentage 0–100
}

export interface ProviderConfig {
  id: string
  keyValue: string // stored masked — raw key only lives in session
  enabled: boolean
  health: ProviderHealth
  availableModels: string[]
  selectedModel: string | null
  // Per-lifecycle-phase model override
  phaseModelOverrides: Partial<Record<LifecyclePhase, string>>
  // Bookmarked models for quick access
  bookmarkedModels: string[]
  // 7-day rolling health history for trend chart (max 168 entries @ 1/hr)
  healthHistory: HealthSnapshot[]
}

export interface SelfCorrectionProfile {
  failurePatterns: string[]
  fallbackChain: string[]
  costEfficiencyRating: 1 | 2 | 3 | 4 | 5 // 1=expensive, 5=very cheap
  strengths: string[]
  weaknesses: string[]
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
  modelMeta: ModelMeta[] // enriched model info with capabilities + pricing
  selfCorrectionNotes: string
  selfCorrectionProfile: SelfCorrectionProfile
  // Default recommended model per lifecycle phase
  phaseRecommendations: Record<LifecyclePhase, string>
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
    modelMeta: [
      { id: 'claude-opus-4-6', displayName: 'Claude Opus 4.6', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'reasoning', 'code', 'long-context'], contextWindowK: 200, inputCostPer1M: 15, outputCostPer1M: 75 },
      { id: 'claude-sonnet-4-6', displayName: 'Claude Sonnet 4.6', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'reasoning', 'code', 'long-context'], contextWindowK: 200, inputCostPer1M: 3, outputCostPer1M: 15 },
      { id: 'claude-haiku-4-5-20251001', displayName: 'Claude Haiku 4.5', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code'], contextWindowK: 200, inputCostPer1M: 0.8, outputCostPer1M: 4 },
    ],
    selfCorrectionNotes: 'Best for complex reasoning. Use Sonnet for speed, Opus for quality. Supports extended thinking.',
    phaseRecommendations: {
      poc: 'claude-haiku-4-5-20251001',
      alpha: 'claude-sonnet-4-6',
      beta: 'claude-sonnet-4-6',
      production: 'claude-opus-4-6',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Over-refusal on edge cases', 'Verbose outputs in tight token budgets', 'Occasional tool-call hallucinations under load'],
      fallbackChain: ['claude-opus-4-6', 'claude-sonnet-4-6', 'claude-haiku-4-5-20251001'],
      costEfficiencyRating: 3,
      strengths: ['Extended thinking mode', 'Superior instruction following', 'Strong tool use + code generation', 'Consistent quality across tasks'],
      weaknesses: ['Higher cost at Opus tier', 'No built-in image generation', 'Rate limits on free tiers'],
    },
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
    modelMeta: [
      { id: 'gpt-4o', displayName: 'GPT-4o', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code'], contextWindowK: 128, inputCostPer1M: 2.5, outputCostPer1M: 10 },
      { id: 'gpt-4o-mini', displayName: 'GPT-4o Mini', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code'], contextWindowK: 128, inputCostPer1M: 0.15, outputCostPer1M: 0.6 },
      { id: 'o1', displayName: 'o1', capabilities: ['tools', 'vision', 'json-mode', 'reasoning', 'code', 'long-context'], contextWindowK: 200, inputCostPer1M: 15, outputCostPer1M: 60 },
      { id: 'o1-mini', displayName: 'o1 Mini', capabilities: ['reasoning', 'code'], contextWindowK: 128, inputCostPer1M: 3, outputCostPer1M: 12 },
      { id: 'o3-mini', displayName: 'o3 Mini', capabilities: ['tools', 'json-mode', 'reasoning', 'code'], contextWindowK: 200, inputCostPer1M: 1.1, outputCostPer1M: 4.4 },
    ],
    selfCorrectionNotes: 'Strong tool use. o1/o3 for deep reasoning. GPT-4o for balanced speed and quality.',
    phaseRecommendations: {
      poc: 'gpt-4o-mini',
      alpha: 'gpt-4o',
      beta: 'gpt-4o',
      production: 'o1',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Tool call loops in complex chains', 'Markdown formatting leakage in JSON outputs', 'Context drift in very long conversations'],
      fallbackChain: ['o1', 'gpt-4o', 'gpt-4o-mini'],
      costEfficiencyRating: 2,
      strengths: ['Best ecosystem + library support', 'Reliable structured output / JSON mode', 'Strong at function calling', 'Wide model variety'],
      weaknesses: ['o1 series slow for real-time', 'Higher cost vs alternatives', 'Rate limits on burst traffic'],
    },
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
    modelMeta: [
      { id: 'grok-3', displayName: 'Grok 3', capabilities: ['tools', 'streaming', 'json-mode', 'code'], contextWindowK: 131, inputCostPer1M: 3, outputCostPer1M: 15 },
      { id: 'grok-3-mini', displayName: 'Grok 3 Mini', capabilities: ['tools', 'streaming', 'json-mode', 'reasoning', 'code'], contextWindowK: 131, inputCostPer1M: 0.3, outputCostPer1M: 0.5 },
      { id: 'grok-2', displayName: 'Grok 2', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code'], contextWindowK: 131, inputCostPer1M: 2, outputCostPer1M: 10 },
    ],
    selfCorrectionNotes: 'Excellent for code generation. Grok-3 rivals GPT-4o. Strong at following instructions.',
    phaseRecommendations: {
      poc: 'grok-3-mini',
      alpha: 'grok-3',
      beta: 'grok-3',
      production: 'grok-3',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Occasional confident hallucinations on obscure facts', 'Less predictable with complex multi-step tool chains'],
      fallbackChain: ['grok-3', 'grok-3-mini', 'grok-2'],
      costEfficiencyRating: 4,
      strengths: ['Real-time web access option', 'Strong code generation', 'Cost-competitive vs GPT-4o', 'Fast inference'],
      weaknesses: ['Smaller model variety', 'Less mature tool-use ecosystem', 'Newer — less battle-tested'],
    },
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
    modelMeta: [
      { id: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'reasoning', 'code', 'long-context'], contextWindowK: 1000, inputCostPer1M: 1.25, outputCostPer1M: 10 },
      { id: 'gemini-2.0-flash', displayName: 'Gemini 2.0 Flash', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code'], contextWindowK: 1000, inputCostPer1M: 0.1, outputCostPer1M: 0.4 },
      { id: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code', 'long-context'], contextWindowK: 2000, inputCostPer1M: 1.25, outputCostPer1M: 5 },
    ],
    selfCorrectionNotes: 'Long context window. Gemini 2.5 Pro excels at multi-file analysis and large codebases.',
    phaseRecommendations: {
      poc: 'gemini-2.0-flash',
      alpha: 'gemini-2.0-flash',
      beta: 'gemini-2.5-pro',
      production: 'gemini-2.5-pro',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Inconsistent formatting in code blocks', 'Safety filters trigger false positives', 'Context window degradation past 500K tokens'],
      fallbackChain: ['gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-1.5-pro'],
      costEfficiencyRating: 4,
      strengths: ['Longest context window (2M tokens)', 'Strong multimodal capability', 'Excellent at multi-file codebase analysis', 'Competitive pricing on Flash tier'],
      weaknesses: ['Safety filters can be overly aggressive', 'Inconsistent tool use reliability', 'Flash tier quality trade-offs'],
    },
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
    modelMeta: [
      { id: 'openrouter/auto', displayName: 'Auto (best available)', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code'], contextWindowK: 200, inputCostPer1M: null, outputCostPer1M: null },
      { id: 'anthropic/claude-sonnet-4-6', displayName: 'Claude Sonnet 4.6 (via OR)', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'reasoning', 'code'], contextWindowK: 200, inputCostPer1M: 3, outputCostPer1M: 15 },
      { id: 'openai/gpt-4o', displayName: 'GPT-4o (via OR)', capabilities: ['tools', 'streaming', 'vision', 'json-mode', 'code'], contextWindowK: 128, inputCostPer1M: 2.5, outputCostPer1M: 10 },
    ],
    selfCorrectionNotes: 'Gateway to 200+ models. Use for model comparison or fallback routing. Live model list synced.',
    phaseRecommendations: {
      poc: 'openrouter/auto',
      alpha: 'openrouter/auto',
      beta: 'anthropic/claude-sonnet-4-6',
      production: 'anthropic/claude-opus-4-6',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Routing inconsistency — same prompt, different model each time', 'Higher latency from routing layer', 'Fallback model quality variance'],
      fallbackChain: ['anthropic/claude-sonnet-4-6', 'openai/gpt-4o', 'openrouter/auto'],
      costEfficiencyRating: 3,
      strengths: ['Access to 200+ models via one key', 'Automatic fallback routing', 'Cost comparison across providers', 'Unified API surface'],
      weaknesses: ['Added latency layer', 'Less predictable model selection in auto mode', 'Some models have restricted access'],
    },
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
    modelMeta: [
      { id: 'mistral-large-2', displayName: 'Mistral Large 2', capabilities: ['tools', 'streaming', 'json-mode', 'code'], contextWindowK: 128, inputCostPer1M: 2, outputCostPer1M: 6 },
      { id: 'mistral-medium', displayName: 'Mistral Medium', capabilities: ['tools', 'streaming', 'json-mode', 'code'], contextWindowK: 32, inputCostPer1M: 0.4, outputCostPer1M: 1.2 },
      { id: 'mistral-small', displayName: 'Mistral Small', capabilities: ['tools', 'streaming', 'json-mode', 'code'], contextWindowK: 32, inputCostPer1M: 0.1, outputCostPer1M: 0.3 },
    ],
    selfCorrectionNotes: 'European data residency. Strong at code and instruction following. Cost-effective.',
    phaseRecommendations: {
      poc: 'mistral-small',
      alpha: 'mistral-medium',
      beta: 'mistral-large-2',
      production: 'mistral-large-2',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Less reliable at very long instruction chains', 'Occasional instruction drift in multi-turn conversations'],
      fallbackChain: ['mistral-large-2', 'mistral-medium', 'mistral-small'],
      costEfficiencyRating: 5,
      strengths: ['GDPR-compliant EU data residency', 'Strong code generation', 'Cost-competitive with strong quality', 'Fast inference speeds'],
      weaknesses: ['Smaller community vs OpenAI/Anthropic', 'Less ecosystem tooling', 'Fewer advanced features'],
    },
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
    modelMeta: [
      { id: 'deepseek-reasoner', displayName: 'DeepSeek Reasoner (R1)', capabilities: ['tools', 'streaming', 'json-mode', 'reasoning', 'code'], contextWindowK: 64, inputCostPer1M: 0.55, outputCostPer1M: 2.19 },
      { id: 'deepseek-chat', displayName: 'DeepSeek Chat (V3)', capabilities: ['tools', 'streaming', 'json-mode', 'code'], contextWindowK: 64, inputCostPer1M: 0.27, outputCostPer1M: 1.1 },
    ],
    selfCorrectionNotes: 'Best cost/performance ratio. DeepSeek-R1 excels at reasoning tasks. Open weights available.',
    phaseRecommendations: {
      poc: 'deepseek-chat',
      alpha: 'deepseek-chat',
      beta: 'deepseek-reasoner',
      production: 'deepseek-reasoner',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Verbose chain-of-thought outputs in non-reasoning tasks', 'Occasional latency spikes', 'Less reliable for multi-modal tasks'],
      fallbackChain: ['deepseek-reasoner', 'deepseek-chat'],
      costEfficiencyRating: 5,
      strengths: ['Exceptional cost/performance ratio', 'Open weights available for self-hosting', 'R1 rivals o1 on reasoning benchmarks', 'Very fast token throughput'],
      weaknesses: ['Fewer model variants', 'Less ecosystem maturity', 'Geopolitical data residency concerns for some use cases'],
    },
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
    modelMeta: [
      { id: 'command-r-plus', displayName: 'Command R+', capabilities: ['tools', 'streaming', 'json-mode', 'long-context'], contextWindowK: 128, inputCostPer1M: 2.5, outputCostPer1M: 10 },
      { id: 'command-r', displayName: 'Command R', capabilities: ['tools', 'streaming', 'json-mode'], contextWindowK: 128, inputCostPer1M: 0.15, outputCostPer1M: 0.6 },
      { id: 'command-light', displayName: 'Command Light', capabilities: ['streaming'], contextWindowK: 4, inputCostPer1M: 0.15, outputCostPer1M: 0.15 },
    ],
    selfCorrectionNotes: 'Excellent RAG and search-augmented generation. Command R+ designed for enterprise workloads.',
    phaseRecommendations: {
      poc: 'command-light',
      alpha: 'command-r',
      beta: 'command-r-plus',
      production: 'command-r-plus',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Less strong at general creative tasks', 'Weaker on code generation vs Anthropic/OpenAI', 'Prompt format sensitivity'],
      fallbackChain: ['command-r-plus', 'command-r', 'command-light'],
      costEfficiencyRating: 3,
      strengths: ['Best-in-class for RAG pipelines', 'Rerank API for search quality', 'Enterprise SLA available', 'Strong embeddings ecosystem'],
      weaknesses: ['Not the strongest for general reasoning', 'Smaller model family', 'Less versatile than GPT-4o/Claude'],
    },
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
    modelMeta: [
      { id: 'MiniMax-Text-01', displayName: 'MiniMax Text 01', capabilities: ['tools', 'streaming', 'json-mode', 'long-context'], contextWindowK: 1000, inputCostPer1M: 0.2, outputCostPer1M: 1.1 },
      { id: 'abab6.5s-chat', displayName: 'ABAB 6.5S Chat', capabilities: ['streaming', 'json-mode'], contextWindowK: 245, inputCostPer1M: 0.1, outputCostPer1M: 0.1 },
    ],
    selfCorrectionNotes: 'Strong multilingual support. Good for international deployments.',
    phaseRecommendations: {
      poc: 'abab6.5s-chat',
      alpha: 'MiniMax-Text-01',
      beta: 'MiniMax-Text-01',
      production: 'MiniMax-Text-01',
    },
    selfCorrectionProfile: {
      failurePatterns: ['English-centric tasks may underperform vs dedicated providers', 'Less community documentation'],
      fallbackChain: ['MiniMax-Text-01', 'abab6.5s-chat'],
      costEfficiencyRating: 4,
      strengths: ['Strong multilingual (CJK especially)', 'Competitive pricing', 'Good for international products', 'Long context support'],
      weaknesses: ['Smaller English-language community', 'Less mature tooling', 'Fewer integrations'],
    },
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
    modelMeta: [
      { id: 'llama3.3', displayName: 'Llama 3.3 70B', capabilities: ['tools', 'streaming', 'json-mode', 'code'], contextWindowK: 128, inputCostPer1M: 0, outputCostPer1M: 0 },
      { id: 'mistral', displayName: 'Mistral 7B', capabilities: ['streaming', 'code'], contextWindowK: 32, inputCostPer1M: 0, outputCostPer1M: 0 },
      { id: 'codestral', displayName: 'Codestral', capabilities: ['streaming', 'code'], contextWindowK: 32, inputCostPer1M: 0, outputCostPer1M: 0 },
      { id: 'phi4', displayName: 'Phi 4', capabilities: ['tools', 'streaming', 'json-mode', 'code', 'reasoning'], contextWindowK: 16, inputCostPer1M: 0, outputCostPer1M: 0 },
      { id: 'qwen2.5-coder', displayName: 'Qwen 2.5 Coder', capabilities: ['tools', 'streaming', 'json-mode', 'code'], contextWindowK: 128, inputCostPer1M: 0, outputCostPer1M: 0 },
    ],
    selfCorrectionNotes: 'Runs entirely local — zero API cost, full privacy. Requires Ollama installed on host machine.',
    phaseRecommendations: {
      poc: 'llama3.3',
      alpha: 'codestral',
      beta: 'llama3.3',
      production: 'llama3.3',
    },
    selfCorrectionProfile: {
      failurePatterns: ['Performance varies by local hardware', 'Smaller models miss complex reasoning', 'No guaranteed uptime vs cloud providers'],
      fallbackChain: ['llama3.3', 'mistral', 'phi4'],
      costEfficiencyRating: 5,
      strengths: ['Zero API cost', 'Full data privacy (no external calls)', 'Works offline', 'Open weights — fully auditable'],
      weaknesses: ['Requires local GPU/CPU resources', 'Model quality varies widely', 'No SLA or uptime guarantees', 'Setup complexity'],
    },
  },
]

interface AIConfigState {
  configs: Record<string, ProviderConfig>
  activeProviderId: string | null

  // Key management
  setKey: (providerId: string, keyValue: string) => void
  clearKey: (providerId: string) => void
  toggleEnabled: (providerId: string) => void

  // Health
  setHealth: (providerId: string, health: Partial<ProviderHealth>) => void
  setStatus: (providerId: string, status: ProviderStatus) => void

  // Models
  setAvailableModels: (providerId: string, models: string[]) => void
  selectModel: (providerId: string, model: string) => void
  setPhaseModelOverride: (providerId: string, phase: LifecyclePhase, model: string) => void
  clearPhaseModelOverride: (providerId: string, phase: LifecyclePhase) => void

  // Bookmarks
  toggleBookmark: (providerId: string, model: string) => void

  // Health history (trend chart)
  appendHealthSnapshot: (providerId: string, snapshot: HealthSnapshot) => void

  setActiveProvider: (providerId: string | null) => void
}

const defaultHealth = (): ProviderHealth => ({
  status: 'unconfigured',
  responseTimeMs: null,
  lastCheckedAt: null,
  errorMessage: null,
  errorRate: null,
})

const defaultConfig = (id: string): ProviderConfig => ({
  id,
  keyValue: '',
  enabled: true,
  health: defaultHealth(),
  availableModels: PROVIDER_META.find((p) => p.id === id)?.defaultModels ?? [],
  selectedModel: null,
  phaseModelOverrides: {},
  bookmarkedModels: [],
  healthHistory: [],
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

      toggleEnabled: (providerId) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: {
              ...s.configs[providerId],
              enabled: !s.configs[providerId]?.enabled,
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

      setPhaseModelOverride: (providerId, phase, model) =>
        set((s) => ({
          configs: {
            ...s.configs,
            [providerId]: {
              ...s.configs[providerId],
              phaseModelOverrides: { ...s.configs[providerId]?.phaseModelOverrides, [phase]: model },
            },
          },
        })),

      clearPhaseModelOverride: (providerId, phase) =>
        set((s) => {
          const overrides = { ...s.configs[providerId]?.phaseModelOverrides }
          delete overrides[phase]
          return {
            configs: {
              ...s.configs,
              [providerId]: { ...s.configs[providerId], phaseModelOverrides: overrides },
            },
          }
        }),

      toggleBookmark: (providerId, model) =>
        set((s) => {
          const current = s.configs[providerId]?.bookmarkedModels ?? []
          const next = current.includes(model)
            ? current.filter((m) => m !== model)
            : [...current, model]
          return {
            configs: {
              ...s.configs,
              [providerId]: { ...s.configs[providerId], bookmarkedModels: next },
            },
          }
        }),

      appendHealthSnapshot: (providerId, snapshot) =>
        set((s) => {
          const history = s.configs[providerId]?.healthHistory ?? []
          // Keep last 168 entries (7 days @ 1/hr)
          const next = [...history, snapshot].slice(-168)
          return {
            configs: {
              ...s.configs,
              [providerId]: { ...s.configs[providerId], healthHistory: next },
            },
          }
        }),

      setActiveProvider: (providerId) => set({ activeProviderId: providerId }),
    }),
    {
      name: 'cc-aiconfig',
      // Never persist raw key values to localStorage in production
      // For now we persist them — in a real deployment, key vault (KV) handles storage
    }
  )
)
