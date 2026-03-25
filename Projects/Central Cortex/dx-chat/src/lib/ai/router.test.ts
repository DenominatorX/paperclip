import { describe, it, expect, vi, beforeEach } from 'vitest';
import { aiRouter } from './router';
import { useConfigStore } from './config';

const MOCK_RESPONSE = { id: '1', content: 'Mocked Response', finish_reason: 'stop' };

vi.mock('./providers/claude', () => ({
  ClaudeProvider: class {
    chat = vi.fn().mockResolvedValue(MOCK_RESPONSE);
    async *streamChat() {
      yield { choices: [{ delta: { content: 'Mocked' }, finish_reason: null }] };
      yield { choices: [{ delta: { content: ' Stream' }, finish_reason: 'stop' }] };
    }
  },
}));

vi.mock('./providers/gemini', () => ({
  GeminiProvider: class {
    chat = vi.fn().mockResolvedValue(MOCK_RESPONSE);
    async *streamChat() {
      yield { choices: [{ delta: { content: 'Gemini' }, finish_reason: 'stop' }] };
    }
  },
}));

vi.mock('./providers/openai', () => ({
  OpenAIProvider: class {
    constructor(public _apiKey: string, public _baseUrl?: string) {}
    chat = vi.fn().mockResolvedValue(MOCK_RESPONSE);
    async *streamChat() {
      yield { choices: [{ delta: { content: 'OpenAI' }, finish_reason: 'stop' }] };
    }
  },
}));

function resetConfig() {
  useConfigStore.setState({ config: {} });
}

describe('ModelRouter — provider routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetConfig();
  });

  describe('Claude routing', () => {
    it('routes claude-* models to ClaudeProvider', async () => {
      useConfigStore.getState().setConfig({ anthropicKey: 'sk-ant-test' });
      const result = await aiRouter.chat({ model: 'claude-sonnet-4-6', messages: [] });
      expect(result.content).toBe('Mocked Response');
    });

    it('throws when Anthropic key is missing', async () => {
      await expect(
        aiRouter.chat({ model: 'claude-sonnet-4-6', messages: [] })
      ).rejects.toThrow('Anthropic API key not configured');
    });
  });

  describe('Gemini routing', () => {
    it('routes gemini-* models to GeminiProvider', async () => {
      useConfigStore.getState().setConfig({ googleKey: 'AIza-test' });
      const result = await aiRouter.chat({ model: 'gemini-1.5-pro', messages: [] });
      expect(result.content).toBe('Mocked Response');
    });

    it('throws when Google key is missing', async () => {
      await expect(
        aiRouter.chat({ model: 'gemini-1.5-pro', messages: [] })
      ).rejects.toThrow('Google API key not configured');
    });
  });

  describe('xAI routing', () => {
    it('routes grok-* models to OpenAIProvider', async () => {
      useConfigStore.getState().setConfig({ xaiKey: 'xai-test' });
      const result = await aiRouter.chat({ model: 'grok-3', messages: [] });
      expect(result.content).toBe('Mocked Response');
    });

    it('throws when xAI key is missing', async () => {
      await expect(
        aiRouter.chat({ model: 'grok-3', messages: [] })
      ).rejects.toThrow('xAI API key not configured');
    });
  });

  describe('OpenAI routing', () => {
    it('routes gpt-* models to OpenAIProvider', async () => {
      useConfigStore.getState().setConfig({ openaiKey: 'sk-oai-test' });
      const result = await aiRouter.chat({ model: 'gpt-4o', messages: [] });
      expect(result.content).toBe('Mocked Response');
    });

    it('routes o1-* models to OpenAIProvider', async () => {
      useConfigStore.getState().setConfig({ openaiKey: 'sk-oai-test' });
      const result = await aiRouter.chat({ model: 'o1-preview', messages: [] });
      expect(result.content).toBe('Mocked Response');
    });

    it('throws when OpenAI key is missing', async () => {
      await expect(
        aiRouter.chat({ model: 'gpt-4o', messages: [] })
      ).rejects.toThrow('OpenAI API key not configured');
    });
  });

  describe('OpenRouter routing', () => {
    it('routes openrouter/* models to OpenAIProvider', async () => {
      useConfigStore.getState().setConfig({ openRouterKey: 'sk-or-test' });
      const result = await aiRouter.chat({ model: 'openrouter/auto', messages: [] });
      expect(result.content).toBe('Mocked Response');
    });

    it('throws when OpenRouter key is missing', async () => {
      await expect(
        aiRouter.chat({ model: 'openrouter/auto', messages: [] })
      ).rejects.toThrow('OpenRouter API key not configured');
    });
  });
});

describe('ModelRouter — fallback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetConfig();
  });

  it('falls back to claude-haiku if primary model fails', async () => {
    useConfigStore.getState().setConfig({ anthropicKey: 'valid-key' });
    const result = await aiRouter.chat({
      model: 'unknown-model',
      fallbackModel: 'claude-haiku-4-5-20251001',
      messages: [],
    });
    expect(result.content).toBe('Mocked Response');
  });

  it('falls back in streamChat', async () => {
    useConfigStore.getState().setConfig({ anthropicKey: 'valid-key' });
    const chunks = [];
    for await (const chunk of aiRouter.streamChat({
      model: 'unknown-model',
      fallbackModel: 'claude-haiku-4-5-20251001',
      messages: [],
    })) {
      chunks.push(chunk);
    }
    expect(chunks.length).toBe(2);
    expect(chunks[0].choices[0].delta.content).toBe('Mocked');
  });
});
