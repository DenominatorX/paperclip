import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
} from '../types';

/**
 * xAI (Grok) provider implementation
 * Uses OpenAI-compatible API format
 */
export class XAIProvider implements AIProvider {
  id = 'xai';
  name = 'xAI (Grok)';
  private apiKey: string;
  private baseUrl: string = 'https://api.x.ai/v1';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private buildRequestBody(options: ChatCompletionOptions, stream?: boolean) {
    const body: Record<string, unknown> = {
      model: options.model,
      messages: options.messages.map((m) => ({
        role: m.role,
        content: typeof m.content === 'string' ? m.content : m.content.map((c) => {
          if (c.type === 'text') return { type: 'text', text: c.text };
          if (c.type === 'image' && c.image) {
            return {
              type: 'image_url',
              image_url: {
                url: `data:${c.image.inlineData.mimeType};base64,${c.image.inlineData.data}`
              }
            };
          }
          return { type: 'text', text: '' };
        }),
        tool_calls: m.tool_calls,
        tool_call_id: m.tool_call_id,
      })),
      tools: options.tools,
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
      body.stream_options = { include_usage: true };
    }

    return body;
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(this.buildRequestBody(options)),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`xAI API error: ${JSON.stringify(error)}`);
    }

    const data = await response.json();
    return {
      id: data.id,
      content: data.choices[0].message.content,
      finish_reason: data.choices[0].finish_reason,
      tool_calls: data.choices[0].message.tool_calls,
      usage: data.usage ? {
        prompt_tokens: data.usage.prompt_tokens,
        completion_tokens: data.usage.completion_tokens,
        total_tokens: data.usage.total_tokens,
      } : undefined,
    };
  }

  async *streamChat(
    options: ChatCompletionOptions
  ): AsyncGenerator<ChatCompletionChunk> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(this.buildRequestBody(options, true)),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`xAI API error: ${JSON.stringify(error)}`);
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
        if (!line.trim() || line.startsWith('event:')) continue;
        if (!line.startsWith('data: ')) continue;
        const json = line.slice(6);
        if (json === '[DONE]') break;

        try {
          const data = JSON.parse(json);
          yield {
            id: data.id,
            choices: data.choices,
            usage: data.usage,
          };
        } catch (e) {
          console.error('Error parsing xAI stream chunk:', e);
        }
      }
    }
  }
}
