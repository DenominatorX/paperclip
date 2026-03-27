/**
 * Phase-Aware Model Router — Per-lifecycle-phase model allowlisting
 *
 * Extends ModelRouter with DX-Framework lifecycle phase validation.
 * Enforces model allowlists per phase, fails fast if model not allowed,
 * and provides smart fallback suggestions.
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
 */
export const PHASE_PROFILES: Record<LifecyclePhase, PhaseConfig> = {
  planning: {
    phaseId: 'planning',
    name: 'Planning Phase',
    description: 'Initial ideation and planning. Fast, cheap models preferred.',
    allowedModels: [
      'claude-haiku-4-5-20251001', // Fast, cheap
      'gpt-4-turbo',
      'gpt-4-mini',
      'gemini-2-flash',
    ],
    suggestedModel: 'claude-haiku-4-5-20251001',
    requiresTools: false,
    requiresStreaming: false,
    costBudget: 0.1, // 10 cents per 1M tokens
  },

  drafting: {
    phaseId: 'drafting',
    name: 'Drafting Phase',
    description: 'Content creation and iteration. Balanced speed and quality.',
    allowedModels: [
      'claude-sonnet-4-6',
      'claude-opus-4-6',
      'claude-haiku-4-5-20251001',
      'gpt-4-turbo',
      'gpt-4',
      'gemini-2-pro',
      'gemini-2-flash',
    ],
    suggestedModel: 'claude-sonnet-4-6',
    requiresTools: true,
    requiresStreaming: true,
    costBudget: 1.0, // $1 per 1M tokens
  },

  review: {
    phaseId: 'review',
    name: 'Review Phase',
    description: 'Quality assurance and thorough analysis. Best models.',
    allowedModels: [
      'claude-opus-4-6',
      'claude-sonnet-4-6',
      'gpt-4-turbo',
      'gpt-4',
      'gemini-2-pro',
    ],
    suggestedModel: 'claude-opus-4-6',
    requiresTools: true,
    requiresStreaming: true,
    costBudget: 5.0, // $5 per 1M tokens
  },

  publishing: {
    phaseId: 'publishing',
    name: 'Publishing Phase',
    description: 'Final output for external use. Premium models only.',
    allowedModels: [
      'claude-opus-4-6',
      'gpt-4-turbo',
      'gemini-2-pro',
    ],
    suggestedModel: 'claude-opus-4-6',
    requiresTools: false,
    requiresStreaming: false,
    costBudget: 10.0, // $10 per 1M tokens
  },
};

/**
 * Registry for managing phase configurations
 */
class PhaseRegistry {
  private phases = new Map<LifecyclePhase, PhaseConfig>();

  constructor() {
    // Initialize with built-in profiles
    for (const [phaseId, config] of Object.entries(PHASE_PROFILES)) {
      this.phases.set(phaseId as LifecyclePhase, config);
    }
  }

  /**
   * Register or override a phase configuration
   */
  registerPhase(config: PhaseConfig) {
    this.phases.set(config.phaseId, config);
  }

  /**
   * Get phase configuration by ID
   */
  getPhase(phaseId: LifecyclePhase): PhaseConfig | undefined {
    return this.phases.get(phaseId);
  }

  /**
   * List all registered phases
   */
  listPhases(): PhaseConfig[] {
    return Array.from(this.phases.values());
  }

  /**
   * Check if a model is allowed in a given phase
   */
  isModelAllowed(phaseId: LifecyclePhase, model: string): boolean {
    const phase = this.getPhase(phaseId);
    if (!phase) {
      throw new Error(`Phase not found: ${phaseId}`);
    }

    return phase.allowedModels.includes(model);
  }

  /**
   * Get models allowed in a phase
   */
  getAllowedModels(phaseId: LifecyclePhase): string[] {
    const phase = this.getPhase(phaseId);
    if (!phase) {
      throw new Error(`Phase not found: ${phaseId}`);
    }

    return [...phase.allowedModels];
  }

  /**
   * Get the suggested model for a phase
   */
  getSuggestedModel(phaseId: LifecyclePhase): string {
    const phase = this.getPhase(phaseId);
    if (!phase) {
      throw new Error(`Phase not found: ${phaseId}`);
    }

    return phase.suggestedModel;
  }

  /**
   * Get an allowed fallback model for a phase
   * (picks the first allowed model that isn't the target model)
   */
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
  private currentPhase: LifecyclePhase = 'drafting'; // Default to drafting

  /**
   * Set the current lifecycle phase
   */
  setPhase(phase: LifecyclePhase) {
    const config = this.phaseRegistry.getPhase(phase);
    if (!config) {
      throw new Error(`Invalid phase: ${phase}`);
    }

    this.currentPhase = phase;
  }

  /**
   * Get the current lifecycle phase
   */
  getPhase(): LifecyclePhase {
    return this.currentPhase;
  }

  /**
   * Get the current phase configuration
   */
  getPhaseConfig(): PhaseConfig {
    const config = this.phaseRegistry.getPhase(this.currentPhase);
    if (!config) {
      throw new Error(`Phase configuration not found: ${this.currentPhase}`);
    }

    return config;
  }

  /**
   * Get allowed models for the current phase
   */
  getAllowedModels(): string[] {
    return this.phaseRegistry.getAllowedModels(this.currentPhase);
  }

  /**
   * Get the suggested model for the current phase
   */
  getSuggestedModel(): string {
    return this.phaseRegistry.getSuggestedModel(this.currentPhase);
  }

  /**
   * Validate that a model is allowed in the current phase
   * Throws if model not allowed
   */
  private validateModel(model: string) {
    if (!this.phaseRegistry.isModelAllowed(this.currentPhase, model)) {
      const allowed = this.getAllowedModels();
      const suggested = this.getSuggestedModel();

      throw new Error(
        `Model "${model}" is not allowed in ${this.currentPhase} phase. ` +
        `Allowed models: ${allowed.join(', ')}. ` +
        `Suggested: ${suggested}`
      );
    }
  }

  /**
   * Validate options against phase requirements
   */
  private validateOptions(options: ChatCompletionOptions) {
    const phaseConfig = this.getPhaseConfig();

    // Validate model is allowed in phase
    this.validateModel(options.model);

    // Validate tool support if required
    if (phaseConfig.requiresTools && options.tools && options.tools.length > 0) {
      // In a full implementation, check if provider supports tools
      // For now, just ensure tools field is present if required
    }

    // Validate streaming if required
    if (phaseConfig.requiresStreaming && !options.stream) {
      console.warn(
        `Phase "${this.currentPhase}" recommends streaming, but stream=false in options`
      );
    }
  }

  /**
   * Get a fallback model if the current one fails
   */
  private getFallbackModel(currentModel: string): string | undefined {
    return this.phaseRegistry.getFallbackModel(this.currentPhase, currentModel);
  }

  /**
   * Sync allowed models list if phase changes mid-operation
   */
  private ensureModelAllowed(options: ChatCompletionOptions) {
    if (!this.phaseRegistry.isModelAllowed(this.currentPhase, options.model)) {
      throw new Error(
        `Model "${options.model}" is no longer allowed in ${this.currentPhase} phase`
      );
    }
  }

  /**
   * Chat completion with phase validation
   */
  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    this.validateOptions(options);

    try {
      return await aiRouter.chat(options);
    } catch (error) {
      const fallback = this.getFallbackModel(options.model);

      if (fallback) {
        console.warn(
          `Model "${options.model}" failed in ${this.currentPhase} phase. ` +
          `Falling back to "${fallback}". Error: ${error}`
        );

        try {
          this.validateModel(fallback);
          return await aiRouter.chat({ ...options, model: fallback, fallbackModel: undefined });
        } catch (fallbackError) {
          // Fallback also failed, throw original error
          throw error;
        }
      }

      throw error;
    }
  }

  /**
   * Streaming chat completion with phase validation
   */
  async *streamChat(options: ChatCompletionOptions): AsyncGenerator<ChatCompletionChunk> {
    this.validateOptions(options);
    options.stream = true; // Ensure streaming is enabled

    try {
      yield* aiRouter.streamChat(options);
    } catch (error) {
      const fallback = this.getFallbackModel(options.model);

      if (fallback) {
        console.warn(
          `Model "${options.model}" failed in ${this.currentPhase} phase. ` +
          `Falling back to "${fallback}". Error: ${error}`
        );

        try {
          this.validateModel(fallback);
          yield* aiRouter.streamChat({
            ...options,
            model: fallback,
            fallbackModel: undefined,
            stream: true,
          });
        } catch (fallbackError) {
          // Fallback also failed, throw original error
          throw error;
        }
      } else {
        throw error;
      }
    }
  }

  /**
   * Register a custom phase profile
   */
  registerPhaseProfile(config: PhaseConfig) {
    this.phaseRegistry.registerPhase(config);
  }

  /**
   * Get phase registry for advanced usage
   */
  getPhaseRegistry(): PhaseRegistry {
    return this.phaseRegistry;
  }
}

// Export singleton instance
export const phaseRouter = new PhaseModelRouter();
