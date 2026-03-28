/**
 * Phase-Aware Model Router — Per-lifecycle-phase model allowlisting
 *
 * Extends ModelRouter with DX-Framework lifecycle phase validation.
 * Enforces model allowlists per phase, fails fast if model not allowed,
 * and provides smart fallback suggestions.
 *
 * Gate requirement: At least one model from EACH provider in EACH phase
 */

import type { AIProvider, ChatCompletionOptions, ChatCompletionChunk, ChatCompletionResponse } from './types';
import { aiRouter } from './router';

export type LifecyclePhase = 'planning' | 'drafting' | 'review' | 'publishing';

export interface PhaseConfig {
  /** Unique phase identifier */
  phaseId: LifecyclePhase;

  /** Display name (e.g. "Planning Phase") */
  name: string;

  /** Phase description for documentation */
  description?: string;

  /** Model names allowed in this phase */
  allowedModels: string[];

  /** Recommended model for this phase (should be in allowedModels) */
  suggestedModel: string;

  /** Does this phase require tool/function calling? */
  requiresTools?: boolean;

  /** Does this phase require streaming responses? */
  requiresStreaming?: boolean;

  /** Cost budget for this phase (USD per 1M tokens, optional) */
  costBudget?: number;
}

/**
 * Built-in phase profiles for DX-Framework lifecycle
 * Uses actual model names registered in ProviderRegistry
 */
export const PHASE_PROFILES: Record<LifecyclePhase, PhaseConfig> = {
  planning: {
    phaseId: 'planning',
    name: 'Planning Phase',
    description: 'Initial ideation and planning. Fast, cheap models preferred.',
    allowedModels: [
      // Anthropic (Claude) - fast, cheap
      'claude-haiku-4-5-20251001',
      // OpenAI (GPT) - fast, cheap
      'gpt-4o-mini',
      'gpt-4-turbo',
      // Google (Gemini) - fast, cheap
      'gemini-3.1-flash-lite',
      // xAI (Grok) - fast
      'grok-3-mini-fast',
      // OpenRouter - auto selects cheap model
      'openrouter/auto',
      // Minimax - cost-effective
      'minimax-01',
      // Cohere - cost-effective
      'command-light',
      // Mistral - cost-effective
      'mistral-small-latest',
      // DeepSeek - most cost-effective
      'deepseek-chat',
      // Ollama - local, free
      'llama2',
    ],
    suggestedModel: 'claude-haiku-4-5-20251001',
    requiresTools: false,
    requiresStreaming: false,
    costBudget: 0.1,
  },

  drafting: {
    phaseId: 'drafting',
    name: 'Drafting Phase',
    description: 'Content creation and iteration. Balanced speed and quality.',
    allowedModels: [
      // Anthropic (Claude) - all tiers
      'claude-haiku-4-5-20251001',
      'claude-sonnet-4-6',
      'claude-opus-4-6',
      // OpenAI (GPT) - balanced
      'gpt-4o-mini',
      'gpt-4o',
      // Google (Gemini) - balanced
      'gemini-3.1-flash-lite',
      'gemini-2.5-pro',
      // xAI (Grok) - balanced
      'grok-3',
      // OpenRouter - mixed models
      'openrouter/auto',
      // Minimax - balanced
      'minimax-01',
      'minimax-01-vision',
      // Cohere - balanced
      'command-r',
      // Mistral - balanced
      'mistral-medium-latest',
      'mistral-large-latest',
      // DeepSeek - balanced
      'deepseek-chat',
      'deepseek-coder',
      // Ollama - local mixed
      'neural-chat',
    ],
    suggestedModel: 'claude-sonnet-4-6',
    requiresTools: true,
    requiresStreaming: true,
    costBudget: 1.0,
  },

  review: {
    phaseId: 'review',
    name: 'Review Phase',
    description: 'Quality assurance and thorough analysis. Best models.',
    allowedModels: [
      // Anthropic (Claude) - premium tiers
      'claude-sonnet-4-6',
      'claude-opus-4-6',
      // OpenAI (GPT) - premium
      'gpt-4o',
      // Google (Gemini) - pro tier
      'gemini-2.5-pro',
      'gemini-3-deep-think',
      // xAI (Grok) - premium
      'grok-3-fast',
      // OpenRouter - premium
      'openrouter/auto',
      // Minimax - premium
      'minimax-01-vision',
      // Cohere - premium
      'command-r-plus',
      // Mistral - large tier
      'mistral-large-latest',
      // DeepSeek - chat model
      'deepseek-chat',
    ],
    suggestedModel: 'claude-opus-4-6',
    requiresTools: true,
    requiresStreaming: true,
    costBudget: 5.0,
  },

  publishing: {
    phaseId: 'publishing',
    name: 'Publishing Phase',
    description: 'Final output for external use. One premium model per provider.',
    allowedModels: [
      // Anthropic (Claude) - best tier
      'claude-opus-4-6',
      // OpenAI (GPT) - best tier
      'gpt-4o',
      // Google (Gemini) - pro tier
      'gemini-2.5-pro',
      // xAI (Grok) - premium
      'grok-3-fast',
      // OpenRouter - premium tier
      'openrouter/auto',
      // Minimax - vision enabled
      'minimax-01-vision',
      // Cohere - enterprise
      'command-r-plus',
      // Mistral - large
      'mistral-large-latest',
      // DeepSeek - best model
      'deepseek-chat',
      // Ollama - local
      'llama2',
    ],
    suggestedModel: 'claude-opus-4-6',
    requiresTools: false,
    requiresStreaming: false,
    costBudget: 10.0,
  },
};

/**
 * Registry for managing phase configurations
 */
class PhaseRegistry {
  private phases = new Map<LifecyclePhase, PhaseConfig>();

  constructor() {
    for (const [phaseId, config] of Object.entries(PHASE_PROFILES)) {
      this.phases.set(phaseId as LifecyclePhase, config);
    }
  }

  registerPhase(config: PhaseConfig) {
    this.phases.set(config.phaseId, config);
  }

  getPhase(phaseId: LifecyclePhase): PhaseConfig | undefined {
    return this.phases.get(phaseId);
  }

  listPhases(): PhaseConfig[] {
    return Array.from(this.phases.values());
  }

  isModelAllowed(phaseId: LifecyclePhase, model: string): boolean {
    const phase = this.getPhase(phaseId);
    if (!phase) {
      throw new Error(`Phase not found: ${phaseId}`);
    }

    return phase.allowedModels.includes(model);
  }

  getAllowedModels(phaseId: LifecyclePhase): string[] {
    const phase = this.getPhase(phaseId);
    if (!phase) {
      throw new Error(`Phase not found: ${phaseId}`);
    }

    return [...phase.allowedModels];
  }

  getSuggestedModel(phaseId: LifecyclePhase): string {
    const phase = this.getPhase(phaseId);
    if (!phase) {
      throw new Error(`Phase not found: ${phaseId}`);
    }

    return phase.suggestedModel;
  }

  getFallbackModel(phaseId: LifecyclePhase, excludeModel?: string): string | undefined {
    const phase = this.getPhase(phaseId);
    if (!phase) {
      throw new Error(`Phase not found: ${phaseId}`);
    }

    return phase.allowedModels.find((m) => m !== excludeModel);
  }
}

/**
 * Phase-Aware Model Router — extends AIProvider with phase validation
 */
export class PhaseModelRouter implements AIProvider {
  id = 'phase-router';
  name = 'Phase-Aware Model Router';

  private phaseRegistry = new PhaseRegistry();
  private currentPhase: LifecyclePhase = 'drafting';

  setPhase(phase: LifecyclePhase) {
    const config = this.phaseRegistry.getPhase(phase);
    if (!config) {
      throw new Error(`Invalid phase: ${phase}`);
    }

    this.currentPhase = phase;
  }

  getPhase(): LifecyclePhase {
    return this.currentPhase;
  }

  getPhaseConfig(): PhaseConfig {
    const config = this.phaseRegistry.getPhase(this.currentPhase);
    if (!config) {
      throw new Error(`Phase not found: ${this.currentPhase}`);
    }
    return config;
  }

  getPhaseRegistry(): PhaseRegistry {
    return this.phaseRegistry;
  }

  getAllowedModels(): string[] {
    return this.phaseRegistry.getAllowedModels(this.currentPhase);
  }

  getSuggestedModel(): string {
    return this.phaseRegistry.getSuggestedModel(this.currentPhase);
  }

  registerPhaseProfile(config: PhaseConfig) {
    this.phaseRegistry.registerPhase(config);
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const phase = this.getPhaseConfig();

    if (!phase.allowedModels.includes(options.model)) {
      const allowed = this.getAllowedModels();
      throw new Error(
        `Model "${options.model}" is not allowed in ${this.currentPhase} phase. ` +
          `Allowed models: ${allowed.join(', ')}`
      );
    }

    if (phase.requiresStreaming && !options.stream) {
      console.warn(
        `[PhaseRouter] The ${this.currentPhase} phase recommends streaming. ` +
        `Consider enabling stream: true for better UX.`
      );
    }

    const allowedModel = options.model;
    const fallback = phase.allowedModels.find((m) => m !== allowedModel);

    try {
      return await aiRouter.chat({
        ...options,
        stream: options.stream ?? phase.requiresStreaming,
      });
    } catch (err) {
      if (fallback) {
        console.warn(
          `[PhaseRouter] Failed with ${allowedModel}, trying fallback: ${fallback}`
        );
        return await aiRouter.chat({
          ...options,
          model: fallback,
          stream: options.stream ?? phase.requiresStreaming,
        });
      }
      throw err;
    }
  }

  async *streamChat(options: ChatCompletionOptions): AsyncGenerator<ChatCompletionChunk> {
    const phase = this.getPhaseConfig();

    if (!phase.allowedModels.includes(options.model)) {
      const allowed = this.getAllowedModels();
      throw new Error(
        `Model "${options.model}" is not allowed in ${this.currentPhase} phase. ` +
        `Allowed models: ${allowed.join(', ')}`
      );
    }

    const allowedModel = options.model;
    const fallback = phase.allowedModels.find((m) => m !== allowedModel);

    try {
      for await (const chunk of aiRouter.streamChat({
        ...options,
        stream: true,
        model: allowedModel,
      })) {
        yield chunk;
      }
    } catch (err) {
      if (fallback) {
        console.warn(
          `[PhaseRouter] Stream failed with ${allowedModel}, trying fallback: ${fallback}`
        );
        for await (const chunk of aiRouter.streamChat({
          ...options,
          stream: true,
          model: fallback,
        })) {
          yield chunk;
        }
      } else {
        throw err;
      }
    }
  }
}

export const phaseRouter = new PhaseModelRouter();
