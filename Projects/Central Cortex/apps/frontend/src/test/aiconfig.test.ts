import { describe, it, expect, beforeEach } from 'vitest'
import { useAIConfigStore, PROVIDER_META, CAPABILITY_LABELS, type ModelCapability } from '../store/aiconfig'

// Reset store before each test
beforeEach(() => {
  useAIConfigStore.setState({
    configs: Object.fromEntries(
      PROVIDER_META.map((p) => [
        p.id,
        {
          id: p.id,
          keyValue: '',
          enabled: true,
          health: { status: 'unconfigured', responseTimeMs: null, lastCheckedAt: null, errorMessage: null, errorRate: null },
          availableModels: p.defaultModels,
          selectedModel: null,
          phaseModelOverrides: {},
          bookmarkedModels: [],
          healthHistory: [],
        },
      ])
    ),
    activeProviderId: null,
  })
})

describe('PROVIDER_META', () => {
  it('should have 10 providers', () => {
    expect(PROVIDER_META).toHaveLength(10)
  })

  it('each provider should have modelMeta', () => {
    for (const provider of PROVIDER_META) {
      expect(provider.modelMeta).toBeDefined()
      expect(provider.modelMeta.length).toBeGreaterThan(0)
    }
  })

  it('each modelMeta entry should have capabilities array', () => {
    for (const provider of PROVIDER_META) {
      for (const model of provider.modelMeta) {
        expect(Array.isArray(model.capabilities)).toBe(true)
        expect(model.contextWindowK).toBeGreaterThan(0)
      }
    }
  })

  it('Ollama should be marked as local', () => {
    const ollama = PROVIDER_META.find((p) => p.id === 'ollama')
    expect(ollama?.isLocal).toBe(true)
  })

  it('Ollama models should have zero cost', () => {
    const ollama = PROVIDER_META.find((p) => p.id === 'ollama')
    for (const m of ollama?.modelMeta ?? []) {
      expect(m.inputCostPer1M).toBe(0)
      expect(m.outputCostPer1M).toBe(0)
    }
  })
})

describe('CAPABILITY_LABELS', () => {
  it('should define all 7 capability labels', () => {
    const caps: ModelCapability[] = ['tools', 'streaming', 'vision', 'json-mode', 'reasoning', 'code', 'long-context']
    for (const cap of caps) {
      expect(CAPABILITY_LABELS[cap]).toBeDefined()
      expect(typeof CAPABILITY_LABELS[cap]).toBe('string')
    }
  })
})

describe('useAIConfigStore — setKey', () => {
  it('sets key and updates status to configured', () => {
    const { setKey } = useAIConfigStore.getState()
    setKey('anthropic', 'sk-ant-test-key')
    const cfg = useAIConfigStore.getState().configs['anthropic']
    expect(cfg.keyValue).toBe('sk-ant-test-key')
    expect(cfg.health.status).toBe('configured')
  })
})

describe('useAIConfigStore — clearKey', () => {
  it('clears key and resets status to unconfigured', () => {
    const store = useAIConfigStore.getState()
    store.setKey('openai', 'sk-proj-test')
    store.clearKey('openai')
    const cfg = useAIConfigStore.getState().configs['openai']
    expect(cfg.keyValue).toBe('')
    expect(cfg.health.status).toBe('unconfigured')
  })
})

describe('useAIConfigStore — toggleEnabled', () => {
  it('toggles provider enabled state', () => {
    const { toggleEnabled } = useAIConfigStore.getState()
    expect(useAIConfigStore.getState().configs['anthropic'].enabled).toBe(true)
    toggleEnabled('anthropic')
    expect(useAIConfigStore.getState().configs['anthropic'].enabled).toBe(false)
    toggleEnabled('anthropic')
    expect(useAIConfigStore.getState().configs['anthropic'].enabled).toBe(true)
  })
})

describe('useAIConfigStore — toggleBookmark', () => {
  it('adds a bookmark', () => {
    const { toggleBookmark } = useAIConfigStore.getState()
    toggleBookmark('anthropic', 'claude-opus-4-6')
    const bookmarks = useAIConfigStore.getState().configs['anthropic'].bookmarkedModels
    expect(bookmarks).toContain('claude-opus-4-6')
  })

  it('removes a bookmark when toggled again', () => {
    const { toggleBookmark } = useAIConfigStore.getState()
    toggleBookmark('anthropic', 'claude-opus-4-6')
    toggleBookmark('anthropic', 'claude-opus-4-6')
    const bookmarks = useAIConfigStore.getState().configs['anthropic'].bookmarkedModels
    expect(bookmarks).not.toContain('claude-opus-4-6')
  })

  it('supports multiple bookmarks', () => {
    const { toggleBookmark } = useAIConfigStore.getState()
    toggleBookmark('anthropic', 'claude-opus-4-6')
    toggleBookmark('anthropic', 'claude-sonnet-4-6')
    const bookmarks = useAIConfigStore.getState().configs['anthropic'].bookmarkedModels
    expect(bookmarks).toHaveLength(2)
  })
})

describe('useAIConfigStore — appendHealthSnapshot', () => {
  it('appends a health snapshot', () => {
    const { appendHealthSnapshot } = useAIConfigStore.getState()
    appendHealthSnapshot('anthropic', { timestamp: 1000, status: 'healthy', responseTimeMs: 200, errorRate: 0 })
    const history = useAIConfigStore.getState().configs['anthropic'].healthHistory
    expect(history).toHaveLength(1)
    expect(history[0].status).toBe('healthy')
  })

  it('caps history at 168 entries', () => {
    const { appendHealthSnapshot } = useAIConfigStore.getState()
    for (let i = 0; i < 200; i++) {
      appendHealthSnapshot('anthropic', { timestamp: i * 1000, status: 'healthy', responseTimeMs: 100, errorRate: 0 })
    }
    const history = useAIConfigStore.getState().configs['anthropic'].healthHistory
    expect(history).toHaveLength(168)
    // Most recent entry should be at end
    expect(history[167].timestamp).toBe(199 * 1000)
  })
})

describe('useAIConfigStore — selectModel', () => {
  it('sets selected model for provider', () => {
    const { selectModel } = useAIConfigStore.getState()
    selectModel('anthropic', 'claude-opus-4-6')
    expect(useAIConfigStore.getState().configs['anthropic'].selectedModel).toBe('claude-opus-4-6')
  })
})

describe('useAIConfigStore — setPhaseModelOverride', () => {
  it('sets phase model override', () => {
    const { setPhaseModelOverride } = useAIConfigStore.getState()
    setPhaseModelOverride('anthropic', 'production', 'claude-opus-4-6')
    const overrides = useAIConfigStore.getState().configs['anthropic'].phaseModelOverrides
    expect(overrides.production).toBe('claude-opus-4-6')
  })

  it('clears phase model override', () => {
    const { setPhaseModelOverride, clearPhaseModelOverride } = useAIConfigStore.getState()
    setPhaseModelOverride('anthropic', 'production', 'claude-opus-4-6')
    clearPhaseModelOverride('anthropic', 'production')
    const overrides = useAIConfigStore.getState().configs['anthropic'].phaseModelOverrides
    expect(overrides.production).toBeUndefined()
  })
})
