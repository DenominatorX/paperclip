import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
} from '../types';

/**
 * Minimax provider implementation
 * Uses custom Minimax API format with streaming support
 */
export class MinimaxProvider implements AIProvider {
  id = 'minimax';
  name = 'Minimax';
  private apiKey: string;
  private baseUrl: string = 'https://api.minimax.chat/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private buildRequestBody(options: ChatCompletionOptions, stream?: boolean) {
    const body: Record<string, unknown> = {
      model: options.model,
      messages: options.messages.map((m) => ({
        role: m.role === 'tool' ? 'user' : m.role,
        content: typeof m.content === 'string' ? m.content : m.content.map((c) => {
          if (c.type === 'text') return c.text;
          if (c.type === 'image' && c.image) {
            return {
              type: 'image_url',
              image_url: `data:${c.image.inlineData.mimeType};base64,${c.image.inlineData.data}`
            };
          }
          return '';
        }).filter(Boolean),
      })),
    };

    if (options.systemPrompt) {
      (body.messages as Array<Record<string, unknown>>).unshift({
        role: 'system',
        content: options.systemPrompt,
      });
    }

    if (options.temperature !== undefined) body.temperature = options.temperature;
    if (options.topP !== undefined) body.top_p = options.topP;
    if (options.maxTokens !== undefined) body.max_tokens = options.maxTokens;

    if (stream) {
      body.stream = true;
    }

    return body;
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const response = await fetch(`${this.baseUrl}/text/chatcompletion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(this.buildRequestBody(options)),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Minimax API error: ${JSON.stringify(error)}`);
    }

    const data = await response.json();
    return {
      id: data.id || 'minimax-' + Date.now(),
      content: data.choices?.[0]?.message?.content || '',
      finish_reason: data.finish_reason || 'stop',
      usage: data.usage ? {
        prompt_tokens: data.usage.prompt_tokens || 0,
        completion_tokens: data.usage.completion_tokens || 0,
        total_tokens: (data.usage.prompt_tokens || 0) + (data.usage.completion_tokens || 0),
      } : undefined,
    };
  }

  async *streamChat(
    options: ChatCompletionOptions
  ): AsyncGenerator<ChatCompletionChunk> {
    const response = await fetch(`${this.baseUrl}/text/chatcompletion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(this.buildRequestBody(options, true)),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Minimax API error: ${JSON.stringify(error)}`);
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
        if (!line.startsWith('data: ')) continue;
        const json = line.slice(6);

        try {
          const data = JSON.parse(json);
          if (data.choices?.[0]) {
            yield {
              id: data.id || 'minimax-stream',
              choices: [{
                delta: { content: data.choices[0].delta?.content || '' },
                finish_reason: data.choices[0].finish_reason || null,
              }],
            };
          }
        } catch (e) {
          console.error('Error parsing Minimax stream chunk:', e);
        }
      }
    }
  }
}
