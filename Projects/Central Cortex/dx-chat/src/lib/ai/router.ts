import { GeminiProvider } from './providers/gemini';
import { ClaudeProvider } from './providers/claude';
import { OpenAIProvider } from './providers/openai';
import type { AIProvider, ChatCompletionOptions, ChatCompletionChunk, ChatCompletionResponse } from './types';
import { useConfigStore } from './config';
import { providerRegistry, type ProviderType } from './provider-registry';

class ModelRouter implements AIProvider {
  id = 'router';
  name = 'Model Router';

  private getProvider(model: string): AIProvider {
    const config = useConfigStore.getState().config;

    // Use registry to find provider by model prefix
    const providerConfig = providerRegistry.getProviderByModel(model);
    if (!providerConfig) {
      throw new Error(`No provider found for model: ${model}. Please check the provider registry.`);
    }

    // Get API key for this provider
    const apiKey = this.getApiKeyForProvider(providerConfig.id);
    if (!apiKey) {
      throw new Error(`API key not configured for provider: ${providerConfig.name}`);
    }

    // Instantiate the appropriate provider implementation
    if (providerConfig.id === 'google') {
      return new GeminiProvider(apiKey);
    }

    if (providerConfig.id === 'anthropic') {
      return new ClaudeProvider(apiKey);
    }

    // For OpenAI-compatible APIs (OpenAI, xAI, OpenRouter, etc.)
    return new OpenAIProvider(apiKey, providerConfig.baseUrl);
  }

  private getApiKeyForProvider(providerId: ProviderType): string | undefined {
    const config = useConfigStore.getState().config;

    switch (providerId) {
      case 'anthropic':
        return config.anthropicKey;
      case 'openai':
        return config.openaiKey;
      case 'xai':
        return config.xaiKey;
      case 'google':
        return config.googleKey;
      case 'openrouter':
        return config.openRouterKey;
      // TODO: Add config keys for additional providers
      case 'minimax':
      case 'cohere':
      case 'mistral':
      case 'deepseek':
      case 'ollama':
        return undefined;
      default:
        return undefined;
    }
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
