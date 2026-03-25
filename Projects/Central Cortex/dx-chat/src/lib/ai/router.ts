import { GeminiProvider } from './providers/gemini';
import { ClaudeProvider } from './providers/claude';
import { OpenAIProvider } from './providers/openai';
import type { AIProvider, ChatCompletionOptions, ChatCompletionChunk, ChatCompletionResponse } from './types';
import { useConfigStore } from './config';

class ModelRouter implements AIProvider {
  id = 'router';
  name = 'Model Router';

  private getProvider(model: string): AIProvider {
    const config = useConfigStore.getState().config;

    if (model.startsWith('openrouter/')) {
      if (!config.openRouterKey) {
        throw new Error('OpenRouter API key not configured');
      }
      return new OpenAIProvider(config.openRouterKey, 'https://openrouter.ai/api/v1');
    }

    if (model.startsWith('gemini-')) {
      if (!config.googleKey) {
        throw new Error('Google API key not configured');
      }
      return new GeminiProvider(config.googleKey);
    }

    if (model.startsWith('claude-')) {
      if (!config.anthropicKey) {
        throw new Error('Anthropic API key not configured');
      }
      return new ClaudeProvider(config.anthropicKey);
    }

    if (model.startsWith('grok-')) {
      if (!config.xaiKey) {
        throw new Error('xAI API key not configured');
      }
      return new OpenAIProvider(config.xaiKey, 'https://api.x.ai/v1');
    }

    if (
      model.startsWith('gpt-') ||
      model.startsWith('codex-') ||
      model.startsWith('o1') ||
      model.startsWith('o3') ||
      model.startsWith('o4')
    ) {
      if (!config.openaiKey) {
        throw new Error('OpenAI API key not configured');
      }
      return new OpenAIProvider(config.openaiKey);
    }

    // Default to OpenRouter if no other match and key exists
    if (config.openRouterKey) {
      return new OpenAIProvider(config.openRouterKey, 'https://openrouter.ai/api/v1');
    }

    throw new Error(`No provider found for model: ${model}. Please configure API keys.`);
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    try {
      const provider = this.getProvider(options.model);
      return await provider.chat(options);
    } catch (error) {
      if (options.fallbackModel) {
        console.warn(`Falling back from ${options.model} to ${options.fallbackModel} due to error:`, error);
        const provider = this.getProvider(options.fallbackModel);
        return await provider.chat({ ...options, model: options.fallbackModel, fallbackModel: undefined });
      }
      throw error;
    }
  }

  async *streamChat(options: ChatCompletionOptions): AsyncGenerator<ChatCompletionChunk> {
    try {
      const provider = this.getProvider(options.model);
      yield* provider.streamChat(options);
    } catch (error) {
      if (options.fallbackModel) {
        console.warn(`Falling back from ${options.model} to ${options.fallbackModel} due to error:`, error);
        const provider = this.getProvider(options.fallbackModel);
        yield* provider.streamChat({ ...options, model: options.fallbackModel, fallbackModel: undefined });
      } else {
        throw error;
      }
    }
  }
}

export const aiRouter = new ModelRouter();
