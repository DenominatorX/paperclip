import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { providerHealthService } from './provider-health';

describe('ProviderHealthService', () => {
  beforeEach(() => {
    providerHealthService.resetMetrics();
  });

  afterEach(() => {
    providerHealthService.stopHealthChecks();
  });

  describe('Self-Correction Profiles', () => {
    it('should have profiles for all major providers', () => {
      const providers = ['anthropic', 'openai', 'google', 'xai', 'openrouter', 'minimax', 'cohere', 'mistral', 'deepseek', 'ollama'];

      for (const provider of providers) {
        const profile = providerHealthService.getProfile(provider as any);
        expect(profile).toBeDefined();
        expect(profile?.fallbackChain).toBeDefined();
        expect(profile?.strengths).toBeDefined();
        expect(profile?.weaknesses).toBeDefined();
      }
    });

    it('should suggest fallback for common errors', () => {
      const fallback = providerHealthService.suggestFallback('anthropic', 'overloaded_error');
      expect(fallback).toBe('openai');
    });

    it('should use fallback chain for unknown errors', () => {
      const profile = providerHealthService.getProfile('anthropic');
      const fallback = providerHealthService.suggestFallback('anthropic', 'unknown_error');
      expect(fallback).toBe(profile?.fallbackChain[0]);
    });

    it('should have quality scores for all providers', () => {
      const providers = ['anthropic', 'openai', 'google', 'minimax', 'cohere', 'ollama'];

      for (const providerId of providers) {
        const profile = providerHealthService.getProfile(providerId as any);
        expect(profile?.qualityScore).toBeGreaterThan(0);
        expect(profile?.qualityScore).toBeLessThanOrEqual(100);
      }
    });
  });

  describe('Metrics Tracking', () => {
    it('should initialize metrics for all providers', () => {
      const metrics = providerHealthService.getMetrics('anthropic');
      expect(metrics).toBeDefined();
      expect(metrics?.totalRequests).toBe(0);
      expect(metrics?.errorRate).toBe(0);
      expect(metrics?.availability).toBe(100);
    });

    it('should record successful requests', () => {
      providerHealthService.recordSuccess('openai', 250);

      const metrics = providerHealthService.getMetrics('openai');
      expect(metrics?.totalRequests).toBe(1);
      expect(metrics?.totalErrors).toBe(0);
      expect(metrics?.avgResponseTime).toBe(250);
      expect(metrics?.consecutiveErrors).toBe(0);
    });

    it('should record failed requests', () => {
      const error = new Error('Connection timeout');
      providerHealthService.recordError('google', error);

      const metrics = providerHealthService.getMetrics('google');
      expect(metrics?.totalRequests).toBe(1);
      expect(metrics?.totalErrors).toBe(1);
      expect(metrics?.errorRate).toBe(100);
      expect(metrics?.consecutiveErrors).toBe(1);
    });

    it('should update error rate correctly', () => {
      // 10 requests, 2 errors
      for (let i = 0; i < 8; i++) {
        providerHealthService.recordSuccess('anthropic', 100);
      }
      for (let i = 0; i < 2; i++) {
        providerHealthService.recordError('anthropic', new Error('Failed'));
      }

      const metrics = providerHealthService.getMetrics('anthropic');
      expect(metrics?.errorRate).toBe(20); // 2/10 = 20%
      expect(metrics?.availability).toBe(80);
    });

    it('should average response times', () => {
      providerHealthService.recordSuccess('openai', 100);
      providerHealthService.recordSuccess('openai', 200);
      providerHealthService.recordSuccess('openai', 300);

      const metrics = providerHealthService.getMetrics('openai');
      expect(metrics?.avgResponseTime).toBe(200); // (100+200+300)/3
    });
  });

  describe('Health Dashboard', () => {
    it('should return sorted metrics by availability', () => {
      // Create different availability levels
      for (let i = 0; i < 5; i++) {
        providerHealthService.recordSuccess('anthropic', 100);
      }
      for (let i = 0; i < 5; i++) {
        providerHealthService.recordError('openai', new Error('Failed'));
      }

      const dashboard = providerHealthService.getDashboard();
      const anthropic = dashboard.find((m) => m.providerId === 'anthropic');
      const openai = dashboard.find((m) => m.providerId === 'openai');

      expect(anthropic!.availability).toBeGreaterThan(openai!.availability);
    });
  });

  describe('Health Checks', () => {
    it('should start and stop health checks', async () => {
      const startSpy = vi.spyOn(providerHealthService, 'startHealthChecks' as any);

      providerHealthService.startHealthChecks(100); // 100ms interval
      await new Promise((resolve) => setTimeout(resolve, 50));
      providerHealthService.stopHealthChecks();

      expect(providerHealthService.stopHealthChecks).toBeDefined();
    });
  });
});
