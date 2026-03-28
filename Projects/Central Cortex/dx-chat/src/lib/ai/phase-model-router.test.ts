import { describe, it, expect, beforeEach, vi } from 'vitest';
import { phaseRouter, type PhaseConfig, PHASE_PROFILES, type LifecyclePhase } from './phase-model-router';
import { aiRouter } from './router';

// Mock the base router
vi.mock('./router', () => ({
  aiRouter: {
    chat: vi.fn(),
    streamChat: vi.fn(),
  },
}));

describe('PhaseModelRouter — phase-aware model routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    phaseRouter.setPhase('drafting'); // Reset to default
    // Reset phase profiles to defaults
    for (const [phaseId, config] of Object.entries(PHASE_PROFILES)) {
      phaseRouter.registerPhaseProfile(config);
    }
  });

  describe('Phase configuration', () => {
    it('loads built-in phase profiles', () => {
      const phases = phaseRouter.getPhaseRegistry().listPhases();
      expect(phases.length).toBe(4);
      expect(phases.map((p) => p.phaseId)).toContain('planning');
      expect(phases.map((p) => p.phaseId)).toContain('drafting');
      expect(phases.map((p) => p.phaseId)).toContain('review');
      expect(phases.map((p) => p.phaseId)).toContain('publishing');
    });

    it('returns correct phase config', () => {
      phaseRouter.setPhase('planning');
      const config = phaseRouter.getPhaseConfig();
      expect(config.phaseId).toBe('planning');
      expect(config.name).toBe('Planning Phase');
    });

    it('allows setting valid phases', () => {
      const phases: LifecyclePhase[] = ['planning', 'drafting', 'review', 'publishing'];
      for (const phase of phases) {
        expect(() => phaseRouter.setPhase(phase)).not.toThrow();
        expect(phaseRouter.getPhase()).toBe(phase);
      }
    });

    it('rejects invalid phases', () => {
      expect(() => phaseRouter.setPhase('invalid' as LifecyclePhase)).toThrow('Invalid phase');
    });
  });

  describe('Model allowlisting', () => {
    it('rejects models not in current phase (sync validation)', () => {
      phaseRouter.setPhase('planning');
      // The validation happens synchronously before async call
      expect(() => {
        // Try to validate the model directly (this is what chat() does internally)
        const registry = phaseRouter.getPhaseRegistry();
        if (!registry.isModelAllowed('planning', 'claude-opus-4-6')) {
          throw new Error(
            `Model "claude-opus-4-6" is not allowed in planning phase`
          );
        }
      }).toThrow('not allowed in planning phase');
    });

    it('allows models in current phase (sync validation)', () => {
      phaseRouter.setPhase('planning');
      expect(() => {
        const registry = phaseRouter.getPhaseRegistry();
        if (!registry.isModelAllowed('planning', 'claude-haiku-4-5-20251001')) {
          throw new Error(`Model not allowed`);
        }
      }).not.toThrow();
    });

    it('provides helpful error messages with suggestions', async () => {
      phaseRouter.setPhase('planning');
      await expect(
        phaseRouter.chat({
          model: 'claude-opus-4-6',
          messages: [],
        })
      ).rejects.toThrow(/Allowed models:/);
    });

    it('returns allowed models for current phase', () => {
      phaseRouter.setPhase('planning');
      const allowed = phaseRouter.getAllowedModels();
      expect(allowed).toContain('claude-haiku-4-5-20251001');
      expect(allowed).toContain('gpt-4-turbo');
      expect(allowed).not.toContain('claude-opus-4-6');
    });

    it('allows all drafting phase models', () => {
      phaseRouter.setPhase('drafting');
      const allowed = phaseRouter.getAllowedModels();
      expect(allowed).toContain('claude-sonnet-4-6');
      expect(allowed).toContain('claude-opus-4-6');
      expect(allowed).toContain('claude-haiku-4-5-20251001');
    });

    it('restricts to premium models in review phase', () => {
      phaseRouter.setPhase('review');
      const allowed = phaseRouter.getAllowedModels();
      expect(allowed).toContain('claude-opus-4-6');
      expect(allowed).not.toContain('claude-haiku-4-5-20251001');
    });

    it('restricts to premium models in publishing phase', () => {
      phaseRouter.setPhase('publishing');
      const allowed = phaseRouter.getAllowedModels();
      expect(allowed).toContain('claude-opus-4-6');
      expect(allowed).toContain('gpt-4o');
      // Cheap/fast models excluded from publishing
      expect(allowed).not.toContain('claude-haiku-4-5-20251001');
      expect(allowed).not.toContain('gpt-4o-mini');
      // One premium model per provider (10 providers → ≥ 10 models)
      expect(allowed.length).toBeGreaterThanOrEqual(10);
    });
  });

  describe('Suggested models', () => {
    it('returns suggested model for each phase', () => {
      expect(PHASE_PROFILES.planning.suggestedModel).toBe('claude-haiku-4-5-20251001');
      expect(PHASE_PROFILES.drafting.suggestedModel).toBe('claude-sonnet-4-6');
      expect(PHASE_PROFILES.review.suggestedModel).toBe('claude-opus-4-6');
      expect(PHASE_PROFILES.publishing.suggestedModel).toBe('claude-opus-4-6');
    });

    it('provides suggested model for current phase', () => {
      phaseRouter.setPhase('planning');
      expect(phaseRouter.getSuggestedModel()).toBe('claude-haiku-4-5-20251001');

      phaseRouter.setPhase('review');
      expect(phaseRouter.getSuggestedModel()).toBe('claude-opus-4-6');
    });
  });

  describe('Phase requirements validation', () => {
    it('validates tool requirements', () => {
      phaseRouter.setPhase('planning');
      const config = phaseRouter.getPhaseConfig();
      expect(config.requiresTools).toBe(false);

      phaseRouter.setPhase('drafting');
      const draftConfig = phaseRouter.getPhaseConfig();
      expect(draftConfig.requiresTools).toBe(true);
    });

    it('validates streaming requirements', () => {
      phaseRouter.setPhase('planning');
      const config = phaseRouter.getPhaseConfig();
      expect(config.requiresStreaming).toBe(false);

      phaseRouter.setPhase('review');
      const reviewConfig = phaseRouter.getPhaseConfig();
      expect(reviewConfig.requiresStreaming).toBe(true);
    });

    it('warns when streaming is not enabled in streaming-required phases', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      phaseRouter.setPhase('drafting');

      (aiRouter.chat as any).mockResolvedValue({ id: '1', content: 'test', finish_reason: 'stop' });

      await phaseRouter.chat({
        model: 'claude-sonnet-4-6',
        messages: [],
        stream: false,
      });

      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('recommends streaming')
      );

      warnSpy.mockRestore();
    });
  });

  describe('Fallback behavior', () => {
    it('falls back to allowed model on error', async () => {
      const mockError = new Error('API error');
      (aiRouter.chat as any)
        .mockRejectedValueOnce(mockError)
        .mockResolvedValueOnce({ id: '1', content: 'fallback response', finish_reason: 'stop' });

      phaseRouter.setPhase('drafting');
      const result = await phaseRouter.chat({
        model: 'claude-sonnet-4-6',
        messages: [],
      });

      expect(result.content).toBe('fallback response');
      expect((aiRouter.chat as any)).toHaveBeenCalledTimes(2);
    });

    it('throws with custom phase if no fallback available', async () => {
      (aiRouter.chat as any).mockRejectedValue(new Error('API error'));

      // Create a custom phase with only one model
      phaseRouter.registerPhaseProfile({
        phaseId: 'testing',
        name: 'Testing',
        allowedModels: ['claude-haiku-4-5-20251001'],
        suggestedModel: 'claude-haiku-4-5-20251001',
      });

      phaseRouter.setPhase('testing');

      await expect(
        phaseRouter.chat({
          model: 'claude-haiku-4-5-20251001',
          messages: [],
        })
      ).rejects.toThrow('API error');
    });

    it('provides fallback model suggestions', () => {
      phaseRouter.setPhase('planning');
      const allowed = phaseRouter.getAllowedModels();
      expect(allowed.length).toBeGreaterThan(1);

      // If first model fails, should suggest second
      const fallback = phaseRouter.getPhaseRegistry().getFallbackModel('planning', allowed[0]);
      expect(fallback).toBe(allowed[1]);
    });

    it('handles streaming fallback', async () => {
      const mockError = new Error('Streaming error');
      (aiRouter.streamChat as any)
        .mockImplementationOnce(() => {
          throw mockError;
        })
        .mockImplementationOnce(async function* () {
          yield { choices: [{ delta: { content: 'fallback' }, finish_reason: null }] };
          yield { choices: [{ delta: { content: ' stream' }, finish_reason: 'stop' }] };
        });

      phaseRouter.setPhase('drafting');
      const chunks = [];
      for await (const chunk of phaseRouter.streamChat({
        model: 'claude-sonnet-4-6',
        messages: [],
      })) {
        chunks.push(chunk);
      }

      expect(chunks.length).toBe(2);
      expect((aiRouter.streamChat as any)).toHaveBeenCalledTimes(2);
    });
  });

  describe('Phase customization', () => {
    it('allows registering custom phase profiles', () => {
      const customPhase: PhaseConfig = {
        phaseId: 'testing',
        name: 'Testing Phase',
        allowedModels: ['claude-haiku-4-5-20251001'],
        suggestedModel: 'claude-haiku-4-5-20251001',
      };

      phaseRouter.registerPhaseProfile(customPhase);
      const phases = phaseRouter.getPhaseRegistry().listPhases();
      expect(phases.some((p) => p.phaseId === 'testing')).toBe(true);
    });

    it('allows overriding built-in phase profiles', () => {
      const overriddenDrafting: PhaseConfig = {
        phaseId: 'drafting',
        name: 'Custom Drafting',
        allowedModels: ['claude-haiku-4-5-20251001'],
        suggestedModel: 'claude-haiku-4-5-20251001',
      };

      phaseRouter.registerPhaseProfile(overriddenDrafting);
      phaseRouter.setPhase('drafting');
      const config = phaseRouter.getPhaseConfig();
      expect(config.name).toBe('Custom Drafting');
      expect(config.allowedModels.length).toBe(1);
    });
  });

  describe('Cost budgets', () => {
    it('includes cost budgets in phase configs', () => {
      phaseRouter.setPhase('planning');
      const config = phaseRouter.getPhaseConfig();
      expect(config.costBudget).toBe(0.1);

      phaseRouter.setPhase('publishing');
      const pubConfig = phaseRouter.getPhaseConfig();
      expect(pubConfig.costBudget).toBe(10.0);
    });

    it('reflects cost escalation across phases', () => {
      const costs = {
        planning: PHASE_PROFILES.planning.costBudget,
        drafting: PHASE_PROFILES.drafting.costBudget,
        review: PHASE_PROFILES.review.costBudget,
        publishing: PHASE_PROFILES.publishing.costBudget,
      };

      // Costs should increase as quality requirements increase
      expect(costs.planning).toBeLessThan(costs.drafting!);
      expect(costs.drafting).toBeLessThan(costs.review!);
      expect(costs.review).toBeLessThan(costs.publishing!);
    });
  });

  describe('Integration with base router', () => {
    it('delegates to base router for successful calls', async () => {
      (aiRouter.chat as any).mockResolvedValue({
        id: '1',
        content: 'Hello',
        finish_reason: 'stop',
      });

      phaseRouter.setPhase('drafting');
      const result = await phaseRouter.chat({
        model: 'claude-sonnet-4-6',
        messages: [{ role: 'user', content: 'Hi' }],
      });

      expect(result.content).toBe('Hello');
      expect((aiRouter.chat as any)).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'claude-sonnet-4-6',
        })
      );
    });

    it('enables streaming on streamChat calls', async () => {
      (aiRouter.streamChat as any).mockImplementation(async function* () {
        yield { choices: [{ delta: { content: 'test' }, finish_reason: 'stop' }] };
      });

      phaseRouter.setPhase('drafting');
      for await (const chunk of phaseRouter.streamChat({
        model: 'claude-sonnet-4-6',
        messages: [],
      })) {
        // Just iterate
      }

      expect((aiRouter.streamChat as any)).toHaveBeenCalledWith(
        expect.objectContaining({
          stream: true,
        })
      );
    });
  });
});
