import { describe, it, expect, beforeEach } from 'vitest';
import { providerRegistry } from './provider-registry';

describe('ProviderRegistry', () => {
  describe('Provider Lookup', () => {
    it('should find provider by ID', () => {
      const anthropic = providerRegistry.getProvider('anthropic');
      expect(anthropic).toBeDefined();
      expect(anthropic?.name).toBe('Anthropic (Claude)');
    });

    it('should find provider by model prefix', () => {
      const provider = providerRegistry.getProviderByModel('claude-sonnet-4-6');
      expect(provider?.id).toBe('anthropic');
    });

    it('should find OpenAI provider for gpt models', () => {
      const provider = providerRegistry.getProviderByModel('gpt-4o');
      expect(provider?.id).toBe('openai');
    });

    it('should find Gemini provider for gemini models', () => {
      const provider = providerRegistry.getProviderByModel('gemini-pro');
      expect(provider?.id).toBe('google');
    });

    it('should find Grok provider for grok models', () => {
      const provider = providerRegistry.getProviderByModel('grok-3');
      expect(provider?.id).toBe('xai');
    });

    it('should find OpenRouter provider for openrouter models', () => {
      const provider = providerRegistry.getProviderByModel('openrouter/auto');
      expect(provider?.id).toBe('openrouter');
    });

    it('should return undefined for unknown model', () => {
      const provider = providerRegistry.getProviderByModel('unknown-model');
      expect(provider).toBeUndefined();
    });
  });

  describe('Provider Listing', () => {
    it('should list all providers', () => {
      const providers = providerRegistry.listProviders();
      expect(providers.length).toBeGreaterThanOrEqual(10);
      const ids = providers.map((p) => p.id);
      expect(ids).toContain('anthropic');
      expect(ids).toContain('openai');
      expect(ids).toContain('google');
      expect(ids).toContain('openrouter');
      expect(ids).toContain('xai');
      expect(ids).toContain('minimax');
      expect(ids).toContain('cohere');
      expect(ids).toContain('mistral');
      expect(ids).toContain('deepseek');
      expect(ids).toContain('ollama');
    });

    it('should list all models', () => {
      const models = providerRegistry.listModels();
      expect(models.length).toBeGreaterThan(30);
      expect(models.some((m) => m.startsWith('claude-'))).toBe(true);
      expect(models.some((m) => m.startsWith('gpt-'))).toBe(true);
      expect(models.some((m) => m.startsWith('gemini-'))).toBe(true);
    });

    it('should list models for specific provider', () => {
      const anthropicModels = providerRegistry.listModels('anthropic');
      expect(anthropicModels.length).toBeGreaterThan(0);
      expect(anthropicModels[0].startsWith('claude-')).toBe(true);
    });
  });

  describe('Provider Capabilities', () => {
    it('should indicate streaming support', () => {
      const anthropic = providerRegistry.getProvider('anthropic');
      expect(anthropic?.supportsStreaming).toBe(true);

      const ollama = providerRegistry.getProvider('ollama');
      expect(ollama?.supportsStreaming).toBe(true);
    });

    it('should indicate tool support', () => {
      const anthropic = providerRegistry.getProvider('anthropic');
      expect(anthropic?.supportsTools).toBe(true);

      const ollama = providerRegistry.getProvider('ollama');
      expect(ollama?.supportsTools).toBe(false);
    });

    it('should indicate OAuth support', () => {
      const openai = providerRegistry.getProvider('openai');
      expect(openai?.supportsOAuth).toBe(true);

      const minimax = providerRegistry.getProvider('minimax');
      expect(minimax?.supportsOAuth).toBe(false);
    });

    it('should have cost data for major providers', () => {
      const anthropic = providerRegistry.getProvider('anthropic');
      expect(anthropic?.costPer1MInputTokens).toBeDefined();
      expect(anthropic?.costPer1MOutputTokens).toBeDefined();

      const deepseek = providerRegistry.getProvider('deepseek');
      expect(deepseek?.costPer1MInputTokens).toBeDefined();
    });
  });

  describe('Model Prefixes', () => {
    it('should handle multiple prefixes per provider', () => {
      const openai = providerRegistry.getProvider('openai');
      expect(openai?.modelPrefix).toContain('gpt-');
      expect(openai?.modelPrefix).toContain('o1');
      expect(openai?.modelPrefix).toContain('o3');
    });

    it('should correctly route o1 models to OpenAI', () => {
      expect(providerRegistry.getProviderByModel('o1')?.id).toBe('openai');
      expect(providerRegistry.getProviderByModel('o3')?.id).toBe('openai');
      expect(providerRegistry.getProviderByModel('o4-mini')?.id).toBe('openai');
    });
  });
});
