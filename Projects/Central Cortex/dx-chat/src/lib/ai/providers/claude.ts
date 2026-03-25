import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
  Message,
} from '../types';

export class ClaudeProvider implements AIProvider {
  id = 'anthropic';
  name = 'Anthropic Claude';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private mapMessagesToClaude(messages: Message[]) {
    return messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'assistant' as const : 'user' as const,
        content: typeof m.content === 'string' ? m.content : m.content.map(c => {
        if (c.type === 'text') return { type: 'text' as const, text: c.text || '' };
        if (c.type === 'image' && c.image) {
          return {
            type: 'image' as const,
            source: {
              type: 'base64' as const,
              media_type: c.image.inlineData.mimeType,
              data: c.image.inlineData.data,
            }
          };
        }
        return { type: 'text' as const, text: '' };
      })
    }));
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'dangerously-allow-browser': 'true'
      },
      body: JSON.stringify({
        model: options.model,
        messages: this.mapMessagesToClaude(options.messages),
        system: options.systemPrompt,
        max_tokens: options.maxTokens || 4096,
        temperature: options.temperature,
        top_p: options.topP,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Claude API error: ${JSON.stringify(error)}`);
    }

    const data = await response.json();
    return {
      id: data.id,
      content: data.content[0].text,
      finish_reason: data.stop_reason === 'end_turn' ? 'stop' : data.stop_reason,
    };
  }

  async *streamChat(
    options: ChatCompletionOptions
  ): AsyncGenerator<ChatCompletionChunk> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'dangerously-allow-browser': 'true'
      },
      body: JSON.stringify({
        model: options.model,
        messages: this.mapMessagesToClaude(options.messages),
        system: options.systemPrompt,
        max_tokens: options.maxTokens || 4096,
        temperature: options.temperature,
        top_p: options.topP,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Claude API error: ${JSON.stringify(error)}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('Failed to get response reader');

    const decoder = new TextDecoder();
    let buffer = '';
    let inputTokens = 0;
    let outputTokens = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const json = line.slice(6);
        if (json === '[DONE]') break;

        try {
          const data = JSON.parse(json);
          if (data.type === 'message_start') {
            inputTokens = data.message?.usage?.input_tokens ?? 0;
          } else if (data.type === 'content_block_delta') {
            yield {
              id: 'claude-stream',
              choices: [{ delta: { content: data.delta.text }, finish_reason: null }],
            };
          } else if (data.type === 'message_delta') {
            outputTokens = data.usage?.output_tokens ?? 0;
          } else if (data.type === 'message_stop') {
            yield {
              id: 'claude-stream',
              choices: [{ delta: {}, finish_reason: 'stop' }],
              usage: { prompt_tokens: inputTokens, completion_tokens: outputTokens, total_tokens: inputTokens + outputTokens },
            };
          }
        } catch (e) {
          console.error('Error parsing Claude stream chunk:', e);
        }
      }
    }
  }
}
