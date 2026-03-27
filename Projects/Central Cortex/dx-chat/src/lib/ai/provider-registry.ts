/**
 * Provider Registry — Dynamic provider registration and discovery
 *
 * This module replaces hardcoded prefix matching with a flexible registry
 * that supports 10+ providers, model discovery, health checks, and OAuth.
 */

export type ProviderType = 'anthropic' | 'openai' | 'xai' | 'google' | 'openrouter' | 'minimax' | 'cohere' | 'mistral' | 'deepseek' | 'ollama';

export interface ProviderConfig {
  /** Unique provider identifier */
  id: ProviderType;

  /** Display name (e.g. "Anthropic (Claude)") */
  name: string;

  /** Base URL for API calls */
  baseUrl: string;

  /** Model name prefix for routing (e.g. "claude-", "gpt-") */
  modelPrefix: string[];

  /** Endpoint to fetch available models (if supported) */
  modelsEndpoint?: string;

  /** Function to build auth headers for models endpoint */
  modelsAuthHeader?: (apiKey: string) => Record<string, string>;

  /** Default fallback models (when discovery fails) */
  defaultModels: string[];

  /** Does this provider support streaming responses? */
  supportsStreaming: boolean;

  /** Does this provider support function/tool calls? */
  supportsTools: boolean;

  /** Does this provider support OAuth2? */
  supportsOAuth: boolean;

  /** Cost per 1M input tokens (USD) */
  costPer1MInputTokens?: number;

  /** Cost per 1M output tokens (USD) */
  costPer1MOutputTokens?: number;

  /** Health check endpoint (if available) */
  healthCheckUrl?: string;
}

export interface ProviderHealth {
  providerId: ProviderType;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number; // ms
  errorRate: number; // 0-1
  lastCheck: Date;
  consecutiveErrors: number;
}

/**
 * Registry singleton — manages all provider configurations
 */
class ProviderRegistry {
  private providers = new Map<ProviderType, ProviderConfig>();
  private healthCache = new Map<ProviderType, ProviderHealth>();

  constructor() {
    this.initializeDefaultProviders();
  }

  /**
   * Initialize with default providers (can be extended with more)
   */
  private initializeDefaultProviders() {
    // Anthropic (Claude)
    this.register({
      id: 'anthropic',
      name: 'Anthropic (Claude)',
      baseUrl: 'https://api.anthropic.com/v1',
      modelPrefix: ['claude-'],
      defaultModels: [
        'claude-sonnet-4-6',
        'claude-opus-4-6',
        'claude-haiku-4-5-20251001',
        'claude-3-5-sonnet-20241022',
        'claude-3-5-haiku-20241022',
      ],
      modelsEndpoint: 'https://api.anthropic.com/v1/models',
      modelsAuthHeader: (key) => ({
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      }),
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: false,
      costPer1MInputTokens: 3,
      costPer1MOutputTokens: 15,
    });

    // OpenAI (GPT)
    this.register({
      id: 'openai',
      name: 'OpenAI (GPT)',
      baseUrl: 'https://api.openai.com/v1',
      modelPrefix: ['gpt-', 'o1', 'o3', 'o4', 'codex-'],
      defaultModels: ['gpt-4o', 'gpt-4o-mini', 'o3', 'o4-mini', 'o1'],
      modelsEndpoint: 'https://api.openai.com/v1/models',
      modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: true,
      costPer1MInputTokens: 2.5,
      costPer1MOutputTokens: 10,
    });

    // xAI (Grok)
    this.register({
      id: 'xai',
      name: 'xAI (Grok)',
      baseUrl: 'https://api.x.ai/v1',
      modelPrefix: ['grok-'],
      defaultModels: ['grok-3', 'grok-3-fast', 'grok-3-mini', 'grok-3-mini-fast', 'grok-2-1212'],
      modelsEndpoint: 'https://api.x.ai/v1/models',
      modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: true,
      costPer1MInputTokens: 5,
      costPer1MOutputTokens: 15,
    });

    // Google (Gemini)
    this.register({
      id: 'google',
      name: 'Google (Gemini)',
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      modelPrefix: ['gemini-'],
      defaultModels: [
        'gemini-3.1-pro',
        'gemini-3.1-flash-lite',
        'gemini-3-deep-think',
        'gemini-3-flash',
        'gemini-2.5-pro',
        'gemini-2.5-flash',
      ],
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: true,
      costPer1MInputTokens: 1.25,
      costPer1MOutputTokens: 5,
    });

    // OpenRouter
    this.register({
      id: 'openrouter',
      name: 'OpenRouter',
      baseUrl: 'https://openrouter.ai/api/v1',
      modelPrefix: ['openrouter/'],
      defaultModels: ['openrouter/auto', 'openrouter/anthropic/claude-sonnet-4-6', 'openrouter/openai/gpt-4o'],
      modelsEndpoint: 'https://openrouter.ai/api/v1/models',
      modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: false,
    });

    // Minimax
    this.register({
      id: 'minimax',
      name: 'Minimax',
      baseUrl: 'https://api.minimax.chat/v1',
      modelPrefix: ['minimax-'],
      defaultModels: ['minimax-01', 'minimax-01-vision'],
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: false,
      costPer1MInputTokens: 0.5,
      costPer1MOutputTokens: 1.5,
    });

    // Cohere
    this.register({
      id: 'cohere',
      name: 'Cohere',
      baseUrl: 'https://api.cohere.com/v1',
      modelPrefix: ['command-'],
      defaultModels: ['command-r-plus', 'command-r', 'command-light'],
      modelsEndpoint: 'https://api.cohere.com/v1/models',
      modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: false,
      costPer1MInputTokens: 0.5,
      costPer1MOutputTokens: 1.5,
    });

    // Mistral
    this.register({
      id: 'mistral',
      name: 'Mistral AI',
      baseUrl: 'https://api.mistral.ai/v0.0',
      modelPrefix: ['mistral-'],
      defaultModels: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest'],
      modelsEndpoint: 'https://api.mistral.ai/v0.0/models',
      modelsAuthHeader: (key) => ({ Authorization: `Bearer ${key}` }),
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: false,
      costPer1MInputTokens: 0.27,
      costPer1MOutputTokens: 0.81,
    });

    // DeepSeek
    this.register({
      id: 'deepseek',
      name: 'DeepSeek',
      baseUrl: 'https://api.deepseek.com/v1',
      modelPrefix: ['deepseek-'],
      defaultModels: ['deepseek-chat', 'deepseek-coder'],
      supportsStreaming: true,
      supportsTools: true,
      supportsOAuth: false,
      costPer1MInputTokens: 0.14,
      costPer1MOutputTokens: 0.28,
    });

    // Ollama (local LLM)
    this.register({
      id: 'ollama',
      name: 'Ollama (Local)',
      baseUrl: 'http://localhost:11434/api',
      modelPrefix: ['ollama-'],
      defaultModels: ['llama2', 'mistral', 'neural-chat'],
      supportsStreaming: true,
      supportsTools: false,
      supportsOAuth: false,
    });
  }

  /**
   * Register a provider configuration
   */
  register(config: ProviderConfig) {
    this.providers.set(config.id, config);
  }

  /**
   * Get provider by ID
   */
  getProvider(id: ProviderType): ProviderConfig | undefined {
    return this.providers.get(id);
  }

  /**
   * Get provider by model name (prefix matching)
   */
  getProviderByModel(model: string): ProviderConfig | undefined {
    for (const provider of this.providers.values()) {
      for (const prefix of provider.modelPrefix) {
        if (model.startsWith(prefix)) {
          return provider;
        }
      }
    }
    return undefined;
  }

  /**
   * List all registered providers
   */
  listProviders(): ProviderConfig[] {
    return Array.from(this.providers.values());
  }

  /**
   * List all models across all providers (or filtered by provider)
   */
  listModels(providerId?: ProviderType): string[] {
    if (providerId) {
      const provider = this.getProvider(providerId);
      return provider ? provider.defaultModels : [];
    }

    const allModels: string[] = [];
    for (const provider of this.providers.values()) {
      allModels.push(...provider.defaultModels);
    }
    return allModels;
  }

  /**
   * Fetch live model list from a provider's API
   * Falls back to defaultModels on error
   */
  async fetchModels(providerId: ProviderType, apiKey: string): Promise<string[]> {
    const provider = this.getProvider(providerId);
    if (!provider) {
      throw new Error(`Provider not found: ${providerId}`);
    }

    if (!provider.modelsEndpoint || !provider.modelsAuthHeader) {
      return provider.defaultModels;
    }

    try {
      const res = await fetch(provider.modelsEndpoint, {
        headers: {
          ...provider.modelsAuthHeader(apiKey),
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        return provider.defaultModels;
      }

      const json = (await res.json()) as { data?: { id: string }[] };
      const ids = (json.data ?? []).map((m) => m.id).filter(Boolean);

      if (ids.length === 0) {
        return provider.defaultModels;
      }

      return ids;
    } catch {
      return provider.defaultModels;
    }
  }

  /**
   * Get or set provider health status
   */
  getHealth(providerId: ProviderType): ProviderHealth | undefined {
    return this.healthCache.get(providerId);
  }

  /**
   * Update provider health status
   */
  setHealth(health: ProviderHealth) {
    this.healthCache.set(health.providerId, health);
  }

  /**
   * Check provider health (basic connectivity check)
   * To be called periodically by a background service
   */
  async checkHealth(providerId: ProviderType, _apiKey: string): Promise<ProviderHealth> {
    const provider = this.getProvider(providerId);
    if (!provider) {
      throw new Error(`Provider not found: ${providerId}`);
    }

    const startTime = Date.now();
    let status: 'healthy' | 'degraded' | 'down' = 'healthy';
    let errorRate = 0;
    let consecutiveErrors = 0;

    try {
      const healthUrl = provider.healthCheckUrl || `${provider.baseUrl}/health`;
      const res = await fetch(healthUrl, { signal: AbortSignal.timeout(5000) });

      if (!res.ok) {
        status = 'degraded';
        errorRate = 0.5;
      }
    } catch {
      status = 'down';
      errorRate = 1.0;
      consecutiveErrors = (this.healthCache.get(providerId)?.consecutiveErrors ?? 0) + 1;
    }

    const responseTime = Date.now() - startTime;
    const health: ProviderHealth = {
      providerId,
      status,
      responseTime,
      errorRate,
      consecutiveErrors,
      lastCheck: new Date(),
    };

    this.setHealth(health);
    return health;
  }
}

// Export singleton instance
export const providerRegistry = new ProviderRegistry();
