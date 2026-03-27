import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
} from '../types';

/**
 * Ollama provider implementation
 * Connects to a local Ollama instance (default: http://localhost:11434)
 * No API key required, uses base URL instead
 */
export class OllamaProvider implements AIProvider {
  id = 'ollama';
  name = 'Ollama (Local)';
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:11434') {
    this.baseUrl = baseUrl;
  }

  private buildRequestBody(options: ChatCompletionOptions, stream?: boolean) {
    const body: Record<string, unknown> = {
      model: options.model,
      messages: options.messages.map((m) => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content : m.content.map((c) => {
          if (c.type === 'text') return c.text;
          return '';
        }).join(''),
      })),
    };

    if (options.temperature !== undefined) body.temperature = options.temperature;
    if (options.topP !== undefined) body.top_p = options.topP;
    if (options.maxTokens !== undefined) body.num_predict = options.maxTokens;

    if (stream) {
      body.stream = true;
    }

    return body;
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(this.buildRequestBody(options)),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Ollama API error: ${JSON.stringify(error)}`);
    }

    const data = await response.json();
    return {
      id: 'ollama-' + Date.now(),
      content: data.message?.content || '',
      finish_reason: 'stop',
      usage: undefined, // Ollama doesn't return token counts in non-stream mode
    };
  }

  async *streamChat(
    options: ChatCompletionOptions
  ): AsyncGenerator<ChatCompletionChunk> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(this.buildRequestBody(options, true)),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Ollama API error: ${JSON.stringify(error)}`);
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
          if (data.message?.content) {
            yield {
              id: 'ollama-stream',
              choices: [{
                delta: { content: data.message.content },
                finish_reason: data.done ? 'stop' : null,
              }],
            };
          }
        } catch (e) {
          console.error('Error parsing Ollama stream chunk:', e);
        }
      }
    }
  }
}
