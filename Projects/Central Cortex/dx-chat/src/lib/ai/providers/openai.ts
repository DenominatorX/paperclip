import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
  Message,
} from '../types';

export class OpenAIProvider implements AIProvider {
  id = 'openai';
  name = 'OpenAI';
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string = 'https://api.openai.com/v1') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  private mapMessagesToOpenAI(messages: Message[], systemPrompt?: string) {
    const mapped = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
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
      }));

    if (systemPrompt) {
      mapped.unshift({
        role: 'system',
        content: systemPrompt,
        tool_calls: undefined,
        tool_call_id: undefined,
      });
    }

    return mapped;
  }

  private isReasoningModel(model: string): boolean {
    return model.startsWith('o1') || model.startsWith('o3') || model.startsWith('o4');
  }

  private buildRequestBody(options: ChatCompletionOptions, stream?: boolean) {
    const reasoning = this.isReasoningModel(options.model);
    const body: Record<string, unknown> = {
      model: options.model,
      messages: this.mapMessagesToOpenAI(options.messages, options.systemPrompt),
      tools: options.tools,
    };

    if (reasoning) {
      // Reasoning models use max_completion_tokens; temperature/top_p are not supported
      if (options.maxTokens !== undefined) body.max_completion_tokens = options.maxTokens;
    } else {
      if (options.temperature !== undefined) body.temperature = options.temperature;
      if (options.topP !== undefined) body.top_p = options.topP;
      if (options.maxTokens !== undefined) body.max_tokens = options.maxTokens;
    }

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
      throw new Error(`OpenAI API error: ${JSON.stringify(error)}`);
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
      throw new Error(`OpenAI API error: ${JSON.stringify(error)}`);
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
          console.error('Error parsing OpenAI stream chunk:', e);
        }
      }
    }
  }
}
