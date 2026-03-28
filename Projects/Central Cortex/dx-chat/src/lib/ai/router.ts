import { GeminiProvider } from './providers/gemini';
import { ClaudeProvider } from './providers/claude';
import { OpenAIProvider } from './providers/openai';
import { MinimaxProvider } from './providers/minimax';
import { CohereProvider } from './providers/cohere';
import { MistralProvider } from './providers/mistral';
import { DeepSeekProvider } from './providers/deepseek';
import { OllamaProvider } from './providers/ollama';
import type { AIProvider, ChatCompletionOptions, ChatCompletionChunk, ChatCompletionResponse } from './types';
import { useConfigStore } from './config';
import { providerRegistry, type ProviderType } from './provider-registry';

class ModelRouter implements AIProvider {
  id = 'router';
  name = 'Model Router';

  private getProvider(model: string): AIProvider {
// eslint-disable-next-line @typescript-eslint/no-unused-vars
    const config = useConfigStore.getState().config;

    // Use registry to find provider by model prefix
    const providerConfig = providerRegistry.getProviderByModel(model);
    if (!providerConfig) {
      throw new Error(`No provider found for model: ${model}. Please check the provider registry.`);
    }

    // Get API key/URL for this provider
    const apiKeyOrUrl = this.getApiKeyForProvider(providerConfig.id);
    if (!apiKeyOrUrl) {
      const keyMissingMessages: Record<string, string> = {
        anthropic: 'Anthropic API key not configured',
        openai: 'OpenAI API key not configured',
        google: 'Google API key not configured',
        xai: 'xAI API key not configured',
        openrouter: 'OpenRouter API key not configured',
        minimax: 'Minimax API key not configured',
        cohere: 'Cohere API key not configured',
        mistral: 'Mistral API key not configured',
        deepseek: 'DeepSeek API key not configured',
      };
      throw new Error(keyMissingMessages[providerConfig.id] ?? `API key not configured for provider: ${providerConfig.name}`);
    }

    // Instantiate the appropriate provider implementation
    switch (providerConfig.id) {
      case 'google':
        return new GeminiProvider(apiKeyOrUrl);
      case 'anthropic':
        return new ClaudeProvider(apiKeyOrUrl);
      case 'xai':
        // xAI uses OpenAI-compatible API
        return new OpenAIProvider(apiKeyOrUrl, 'https://api.x.ai/v1');
      case 'minimax':
        return new MinimaxProvider(apiKeyOrUrl);
      case 'cohere':
        return new CohereProvider(apiKeyOrUrl);
      case 'mistral':
        return new MistralProvider(apiKeyOrUrl);
      case 'deepseek':
        return new DeepSeekProvider(apiKeyOrUrl);
      case 'ollama':
        return new OllamaProvider(apiKeyOrUrl);
      case 'openai':
      case 'openrouter':
      default:
        // For OpenAI-compatible APIs
        return new OpenAIProvider(apiKeyOrUrl, providerConfig.baseUrl);
    }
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
      case 'minimax':
        return config.minimaxKey;
      case 'cohere':
        return config.cohereKey;
      case 'mistral':
        return config.mistralKey;
      case 'deepseek':
        return config.deepseekKey;
      case 'ollama':
        return config.ollamaUrl || 'http://localhost:11434';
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
