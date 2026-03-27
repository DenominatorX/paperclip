import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
} from '../types';

/**
 * Cohere provider implementation
 * Uses Cohere's chat API with streaming support
 */
export class CohereProvider implements AIProvider {
  id = 'cohere';
  name = 'Cohere';
  private apiKey: string;
  private baseUrl: string = 'https://api.cohere.com/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private buildRequestBody(options: ChatCompletionOptions, stream?: boolean) {
    const chatHistory = options.messages
      .filter((m) => m.role !== 'system')
      .slice(0, -1) // Exclude the last message which becomes the query
      .map((m) => ({
        role: m.role === 'assistant' ? 'CHATBOT' : 'USER',
        message: typeof m.content === 'string' ? m.content : m.content.map((c) => {
          if (c.type === 'text') return c.text;
          return '';
        }).join(''),
      }));

    const lastMessage = options.messages[options.messages.length - 1];
    const query = typeof lastMessage.content === 'string'
      ? lastMessage.content
      : lastMessage.content.map((c) => {
        if (c.type === 'text') return c.text;
        return '';
      }).join('');

    const body: Record<string, unknown> = {
      model: options.model,
      message: query,
      chat_history: chatHistory,
    };

    if (options.systemPrompt) {
      body.system_prompt = options.systemPrompt;
    }

    if (options.temperature !== undefined) body.temperature = options.temperature;
    if (options.topP !== undefined) body.p = options.topP;
    if (options.maxTokens !== undefined) body.max_tokens = options.maxTokens;

    return body;
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const response = await fetch(`${this.baseUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(this.buildRequestBody(options)),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Cohere API error: ${JSON.stringify(error)}`);
    }

    const data = await response.json();
    return {
      id: data.generation_id || 'cohere-' + Date.now(),
      content: data.text || '',
      finish_reason: 'stop',
      usage: data.token_count ? {
        prompt_tokens: data.token_count.prompt_tokens || 0,
        completion_tokens: data.token_count.completion_tokens || 0,
        total_tokens: (data.token_count.prompt_tokens || 0) + (data.token_count.completion_tokens || 0),
      } : undefined,
    };
  }

  async *streamChat(
    options: ChatCompletionOptions
  ): AsyncGenerator<ChatCompletionChunk> {
    const chatHistory = options.messages
      .filter((m) => m.role !== 'system')
      .slice(0, -1)
      .map((m) => ({
        role: m.role === 'assistant' ? 'CHATBOT' : 'USER',
        message: typeof m.content === 'string' ? m.content : m.content.map((c) => {
          if (c.type === 'text') return c.text;
          return '';
        }).join(''),
      }));

    const lastMessage = options.messages[options.messages.length - 1];
    const query = typeof lastMessage.content === 'string'
      ? lastMessage.content
      : lastMessage.content.map((c) => {
        if (c.type === 'text') return c.text;
        return '';
      }).join('');

    const body: Record<string, unknown> = {
      model: options.model,
      message: query,
      chat_history: chatHistory,
      stream: true,
    };

    if (options.systemPrompt) {
      body.system_prompt = options.systemPrompt;
    }

    if (options.temperature !== undefined) body.temperature = options.temperature;
    if (options.topP !== undefined) body.p = options.topP;
    if (options.maxTokens !== undefined) body.max_tokens = options.maxTokens;

    const response = await fetch(`${this.baseUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Cohere API error: ${JSON.stringify(error)}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('Failed to get response reader');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.trim()) continue;

        try {
          const data = JSON.parse(line);
          if (data.text) {
            yield {
              id: data.generation_id || 'cohere-stream',
              choices: [{
                delta: { content: data.text },
                finish_reason: data.finish_reason || null,
              }],
            };
          }
        } catch (e) {
          console.error('Error parsing Cohere stream chunk:', e);
        }
      }
    }
  }
}
