/**
 * Provider Health & Self-Correction Engine
 *
 * Monitors provider availability, response times, and error patterns.
 * Maintains per-provider correction profiles with fallback chains.
 * Used by ModelRouter to select reliable providers and suggest alternatives.
 */

import { providerRegistry, type ProviderType } from './provider-registry';

export interface SelfCorrectionProfile {
  providerId: ProviderType;
  
  /** Common error patterns and how to fix them */
  commonErrors: {
    pattern: string; // Regex or keyword to match error message
    suggestion: string; // What to suggest/fix
    fallbackProvider?: ProviderType;
  }[];

  /** Fallback chain when this provider fails */
  fallbackChain: ProviderType[];

  /** Provider strengths */
  strengths: string[];

  /** Provider weaknesses */
  weaknesses: string[];

  /** Model quality score (0-100) */
  qualityScore: number;

  /** Latency tier: 'fast' | 'normal' | 'slow' */
  latencyTier: 'fast' | 'normal' | 'slow';
}

export interface ProviderMetrics {
  providerId: ProviderType;
  
  /** Availability (0-100%) */
  availability: number;

  /** Average response time in ms */
  avgResponseTime: number;

  /** Error rate (0-100%) */
  errorRate: number;

  /** Last status check */
  lastCheck: Date;

  /** Consecutive errors */
  consecutiveErrors: number;

  /** Total requests tracked */
  totalRequests: number;

  /** Total errors tracked */
  totalErrors: number;
}

/**
 * Provider Health Service
 */
class ProviderHealthService {
  private metrics = new Map<ProviderType, ProviderMetrics>();
  private profiles = new Map<ProviderType, SelfCorrectionProfile>();
  private healthCheckInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeProfiles();
    this.initializeMetrics();
  }

  /**
   * Initialize self-correction profiles for all providers
   */
  private initializeProfiles() {
    // Anthropic (Claude)
    this.profiles.set('anthropic', {
      providerId: 'anthropic',
      commonErrors: [
        {
          pattern: 'overloaded_error',
          suggestion: 'Anthropic API is overloaded. Try again in a moment.',
          fallbackProvider: 'openai',
        },
        {
          pattern: 'invalid_request_error',
          suggestion: 'Check your prompt format. Some features may not be supported.',
          fallbackProvider: 'google',
        },
      ],
      fallbackChain: ['openai', 'google', 'openrouter'],
      strengths: ['Best reasoning', 'Strong context understanding', 'Excellent tool use', 'Extended thinking'],
      weaknesses: ['Slower responses', 'Higher cost', 'Occasional overload'],
      qualityScore: 95,
      latencyTier: 'slow',
    });

    // OpenAI (GPT)
    this.profiles.set('openai', {
      providerId: 'openai',
      commonErrors: [
        {
          pattern: 'rate_limit_exceeded',
          suggestion: 'Rate limit reached. Try again after a moment.',
          fallbackProvider: 'anthropic',
        },
        {
          pattern: 'model_not_found',
          suggestion: 'Model not available. Use a different model or check API status.',
          fallbackProvider: 'google',
        },
      ],
      fallbackChain: ['anthropic', 'google', 'openrouter'],
      strengths: ['Fast responses', 'Balanced quality', 'Many model options', 'Reliable'],
      weaknesses: ['Rate limiting', 'Cost can vary', 'Occasional downtime'],
      qualityScore: 90,
      latencyTier: 'normal',
    });

    // Google (Gemini)
    this.profiles.set('google', {
      providerId: 'google',
      commonErrors: [
        {
          pattern: 'quota_exceeded',
          suggestion: 'Quota exceeded. Check your API quota limits.',
          fallbackProvider: 'anthropic',
        },
        {
          pattern: 'permission_denied',
          suggestion: 'API key permissions issue. Verify your API key configuration.',
          fallbackProvider: 'openai',
        },
      ],
      fallbackChain: ['anthropic', 'openai', 'openrouter'],
      strengths: ['Fast responses', 'Multimodal support', 'Good reasoning', 'Low cost'],
      weaknesses: ['Quota limits', 'Smaller context window on some models'],
      qualityScore: 88,
      latencyTier: 'fast',
    });

    // xAI (Grok)
    this.profiles.set('xai', {
      providerId: 'xai',
      commonErrors: [
        {
          pattern: 'overloaded',
          suggestion: 'Grok is experiencing high load. Try again soon.',
          fallbackProvider: 'openai',
        },
      ],
      fallbackChain: ['openai', 'anthropic', 'openrouter'],
      strengths: ['Fast reasoning', 'Long context', 'Current events aware'],
      weaknesses: ['Newer service', 'Less mature API', 'Limited availability'],
      qualityScore: 82,
      latencyTier: 'normal',
    });

    // OpenRouter
    this.profiles.set('openrouter', {
      providerId: 'openrouter',
      commonErrors: [
        {
          pattern: 'insufficient_quota',
          suggestion: 'Quota exceeded. Consider upgrading your OpenRouter plan.',
          fallbackProvider: 'anthropic',
        },
      ],
      fallbackChain: ['anthropic', 'openai', 'google'],
      strengths: ['Many model options', 'Unified API', 'Good pricing', 'Auto-retry'],
      weaknesses: ['Aggregator adds latency', 'No direct control', 'Rate limits vary'],
      qualityScore: 85,
      latencyTier: 'normal',
    });

    // Minimax
    this.profiles.set('minimax', {
      providerId: 'minimax',
      commonErrors: [
        {
          pattern: 'invalid_api_key',
          suggestion: 'Check your Minimax API key.',
          fallbackProvider: 'cohere',
        },
      ],
      fallbackChain: ['cohere', 'mistral', 'deepseek'],
      strengths: ['Fast', 'Affordable', 'Good for Asian languages'],
      weaknesses: ['Limited documentation', 'Smaller model variety'],
      qualityScore: 72,
      latencyTier: 'fast',
    });

    // Cohere
    this.profiles.set('cohere', {
      providerId: 'cohere',
      commonErrors: [
        {
          pattern: 'request_limit',
          suggestion: 'Request limit reached. Wait before retrying.',
          fallbackProvider: 'mistral',
        },
      ],
      fallbackChain: ['mistral', 'minimax', 'deepseek'],
      strengths: ['Strong classification', 'Embedding models', 'Good documentation'],
      weaknesses: ['Limited chat model options', 'Smaller community'],
      qualityScore: 75,
      latencyTier: 'normal',
    });

    // Mistral
    this.profiles.set('mistral', {
      providerId: 'mistral',
      commonErrors: [
        {
          pattern: 'too_many_requests',
          suggestion: 'Too many requests. Retry with backoff.',
          fallbackProvider: 'deepseek',
        },
      ],
      fallbackChain: ['deepseek', 'cohere', 'minimax'],
      strengths: ['Fast', 'Open source', 'Cost-effective', 'European data'],
      weaknesses: ['Smaller models', 'Less powerful reasoning'],
      qualityScore: 78,
      latencyTier: 'fast',
    });

    // DeepSeek
    this.profiles.set('deepseek', {
      providerId: 'deepseek',
      commonErrors: [
        {
          pattern: 'service_unavailable',
          suggestion: 'DeepSeek service temporarily unavailable. Try again soon.',
          fallbackProvider: 'mistral',
        },
      ],
      fallbackChain: ['mistral', 'cohere', 'minimax'],
      strengths: ['Very affordable', 'Strong code generation', 'Good math'],
      weaknesses: ['Limited context', 'Newer service', 'Variable quality'],
      qualityScore: 76,
      latencyTier: 'normal',
    });

    // Ollama (local)
    this.profiles.set('ollama', {
      providerId: 'ollama',
      commonErrors: [
        {
          pattern: 'connection_refused',
          suggestion: 'Ollama server is not running. Start it with `ollama serve`.',
          fallbackProvider: 'openrouter',
        },
      ],
      fallbackChain: ['openrouter', 'anthropic', 'openai'],
      strengths: ['No API costs', 'Privacy (local)', 'Works offline', 'Fast for local'],
      weaknesses: ['Requires local setup', 'Limited model quality', 'RAM intensive'],
      qualityScore: 65,
      latencyTier: 'slow',
    });
  }

  /**
   * Initialize metrics for all providers
   */
  private initializeMetrics() {
    for (const provider of providerRegistry.listProviders()) {
      this.metrics.set(provider.id, {
        providerId: provider.id,
        availability: 100,
        avgResponseTime: 0,
        errorRate: 0,
        lastCheck: new Date(),
        consecutiveErrors: 0,
        totalRequests: 0,
        totalErrors: 0,
      });
    }
  }

  /**
   * Reset all metrics to initial state (useful for testing)
   */
  resetMetrics() {
    this.initializeMetrics();
  }

  /**
   * Get self-correction profile for a provider
   */
  getProfile(providerId: ProviderType): SelfCorrectionProfile | undefined {
    return this.profiles.get(providerId);
  }

  /**
   * Get metrics for a provider
   */
  getMetrics(providerId: ProviderType): ProviderMetrics | undefined {
    return this.metrics.get(providerId);
  }

  /**
   * Record a successful request
   */
  recordSuccess(providerId: ProviderType, responseTime: number) {
    const metrics = this.metrics.get(providerId);
    if (!metrics) return;

    metrics.totalRequests++;
    metrics.avgResponseTime = (metrics.avgResponseTime * (metrics.totalRequests - 1) + responseTime) / metrics.totalRequests;
    metrics.consecutiveErrors = 0;
    metrics.errorRate = (metrics.totalErrors / metrics.totalRequests) * 100;
    metrics.lastCheck = new Date();
  }

  /**
   * Record a failed request
   */
  recordError(providerId: ProviderType, _error: Error) {
    const metrics = this.metrics.get(providerId);
    if (!metrics) return;

    metrics.totalRequests++;
    metrics.totalErrors++;
    metrics.consecutiveErrors++;
    metrics.errorRate = (metrics.totalErrors / metrics.totalRequests) * 100;
    metrics.availability = Math.max(0, 100 - metrics.errorRate);
    metrics.lastCheck = new Date();

    console.warn(`[Health] ${providerId} error recorded. Error rate: ${metrics.errorRate.toFixed(2)}%`);
  }

  /**
   * Get suggested fallback provider based on error pattern
   */
  suggestFallback(providerId: ProviderType, errorMessage: string): ProviderType | undefined {
    const profile = this.getProfile(providerId);
    if (!profile) return undefined;

    // Check common error patterns
    for (const errorDef of profile.commonErrors) {
      if (errorMessage.includes(errorDef.pattern)) {
        return errorDef.fallbackProvider;
      }
    }

    // Use primary fallback
    return profile.fallbackChain[0];
  }

  /**
   * Start background health checks (every 5 minutes)
   */
  startHealthChecks(intervalMs = 5 * 60 * 1000) {
    if (this.healthCheckInterval) {
      return; // Already running
    }

    console.log('[Health] Starting background health checks');

    // Run initial check immediately
    this.runHealthCheck();

    // Schedule periodic checks
    this.healthCheckInterval = setInterval(() => {
      this.runHealthCheck();
    }, intervalMs);
  }

  /**
   * Stop background health checks
   */
  stopHealthChecks() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
      console.log('[Health] Stopped background health checks');
    }
  }

  /**
   * Run a health check for all providers
   */
  private async runHealthCheck() {
    const providers = providerRegistry.listProviders();

    for (const provider of providers) {
      try {
        // Simple connectivity check
        const startTime = Date.now();
        const res = await fetch(provider.baseUrl, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
        const responseTime = Date.now() - startTime;

        if (res.ok || res.status === 405) {
          // 405 Method Not Allowed is OK (HEAD not supported)
          this.recordSuccess(provider.id, responseTime);
        } else {
          throw new Error(`HTTP ${res.status}`);
        }
      } catch (err) {
        this.recordError(provider.id, err as Error);
      }
    }
  }

  /**
   * Get health dashboard data (for UI)
   */
  getDashboard(): ProviderMetrics[] {
    return Array.from(this.metrics.values()).sort((a, b) => b.availability - a.availability);
  }
}

// Export singleton instance
export const providerHealthService = new ProviderHealthService();

/**
 * Alias export for test compatibility
 */
export const providerHealth = {
  getHealthStatus: (providerId: ProviderType) => {
    const metrics = providerHealthService.getMetrics(providerId);
    return metrics ? {
      status: metrics.errorRate < 20 ? 'healthy' : metrics.errorRate < 50 ? 'degraded' : 'unhealthy',
      availability: metrics.availability,
      responseTime: metrics.avgResponseTime,
      lastCheck: metrics.lastCheck,
    } : null;
  },
  getMetrics: (providerId: ProviderType) => providerHealthService.getMetrics(providerId),
  getProfile: (providerId: ProviderType) => providerHealthService.getProfile(providerId),
  recordSuccess: (providerId: ProviderType, responseTime: number) => providerHealthService.recordSuccess(providerId, responseTime),
  recordError: (providerId: ProviderType, error: Error) => providerHealthService.recordError(providerId, error),
  suggestFallback: (providerId: ProviderType, errorMessage: string) => providerHealthService.suggestFallback(providerId, errorMessage),
  startHealthChecks: (intervalMs?: number) => providerHealthService.startHealthChecks(intervalMs),
  stopHealthChecks: () => providerHealthService.stopHealthChecks(),
  getDashboard: () => providerHealthService.getDashboard(),
};
