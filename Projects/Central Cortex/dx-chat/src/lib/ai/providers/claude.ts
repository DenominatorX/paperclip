import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
  Message,
  ToolCall,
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
      .map((m) => {
        // Tool result messages
        if (m.role === 'tool') {
          return {
            role: 'user' as const,
            content: [{
              type: 'tool_result',
              tool_use_id: m.tool_call_id || 'unknown',
              content: typeof m.content === 'string' ? m.content : '',
            }],
          };
        }

        // Assistant messages with tool calls
        if (m.role === 'assistant' && m.tool_calls && m.tool_calls.length > 0) {
          const content: unknown[] = [];
          if (m.content && typeof m.content === 'string' && m.content.trim()) {
            content.push({ type: 'text', text: m.content });
          }
          for (const tc of m.tool_calls) {
            let inputArgs: Record<string, unknown> = {};
            try {
              if (tc.function.arguments?.trim()) {
                inputArgs = JSON.parse(tc.function.arguments);
              }
            } catch { /* ignore */ }
            content.push({
              type: 'tool_use',
              id: tc.id,
              name: tc.function.name,
              input: inputArgs,
            });
          }
          return { role: 'assistant' as const, content };
        }

        return {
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
          }),
        };
      });
  }

  private mapToolsToClaude(tools?: ChatCompletionOptions['tools']) {
    if (!tools || tools.length === 0) return undefined;
    return tools.map((t) => ({
      name: t.function.name,
      description: t.function.description,
      input_schema: t.function.parameters ?? { type: 'object', properties: {}, required: [] },
    }));
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: options.model,
        messages: this.mapMessagesToClaude(options.messages),
        system: options.systemPrompt,
        max_tokens: options.maxTokens || 4096,
        temperature: options.temperature,
        top_p: options.topP,
        tools: this.mapToolsToClaude(options.tools),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Claude API error: ${JSON.stringify(error)}`);
    }

    const data = await response.json();

    // Extract text content and tool_use blocks
    const textBlock = data.content?.find((b: { type: string }) => b.type === 'text');
    const toolUseBlocks: Array<{ type: string; id: string; name: string; input: Record<string, unknown> }> =
      data.content?.filter((b: { type: string }) => b.type === 'tool_use') ?? [];

    const tool_calls: ToolCall[] | undefined = toolUseBlocks.length > 0
      ? toolUseBlocks.map((b) => ({
          id: b.id,
          type: 'function' as const,
          function: {
            name: b.name,
            arguments: JSON.stringify(b.input ?? {}),
          },
        }))
      : undefined;

    return {
      id: data.id,
      content: textBlock?.text ?? '',
      finish_reason: data.stop_reason === 'tool_use' ? 'tool_calls' : (data.stop_reason === 'end_turn' ? 'stop' : data.stop_reason),
      tool_calls,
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
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: options.model,
        messages: this.mapMessagesToClaude(options.messages),
        system: options.systemPrompt,
        max_tokens: options.maxTokens || 4096,
        temperature: options.temperature,
        top_p: options.topP,
        tools: this.mapToolsToClaude(options.tools),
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

    // Track tool_use blocks being built during stream
    const toolUseBlocks = new Map<number, { id: string; name: string; inputJson: string }>();
    let currentBlockIndex = -1;
    let currentBlockType = '';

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

          } else if (data.type === 'content_block_start') {
            currentBlockIndex = data.index ?? 0;
            currentBlockType = data.content_block?.type ?? '';
            if (currentBlockType === 'tool_use') {
              toolUseBlocks.set(currentBlockIndex, {
                id: data.content_block.id,
                name: data.content_block.name,
                inputJson: '',
              });
            }

          } else if (data.type === 'content_block_delta') {
            if (data.delta?.type === 'text_delta') {
              yield {
                id: 'claude-stream',
                choices: [{ delta: { content: data.delta.text }, finish_reason: null }],
              };
            } else if (data.delta?.type === 'input_json_delta') {
              const block = toolUseBlocks.get(data.index ?? currentBlockIndex);
              if (block) block.inputJson += data.delta.partial_json ?? '';
            }

          } else if (data.type === 'message_delta') {
            outputTokens = data.usage?.output_tokens ?? 0;
            const stopReason = data.delta?.stop_reason;

            if (stopReason === 'tool_use' && toolUseBlocks.size > 0) {
              const tool_calls: ToolCall[] = Array.from(toolUseBlocks.values()).map((b) => {
                let parsedInput: Record<string, unknown> = {};
                try { parsedInput = JSON.parse(b.inputJson || '{}'); } catch { /* ignore */ }
                return {
                  id: b.id,
                  type: 'function' as const,
                  function: { name: b.name, arguments: JSON.stringify(parsedInput) },
                };
              });
              yield {
                id: 'claude-stream',
                choices: [{ delta: { tool_calls }, finish_reason: 'tool_calls' }],
                usage: { prompt_tokens: inputTokens, completion_tokens: outputTokens, total_tokens: inputTokens + outputTokens },
              };
            }

          } else if (data.type === 'message_stop') {
            if (toolUseBlocks.size === 0) {
              yield {
                id: 'claude-stream',
                choices: [{ delta: {}, finish_reason: 'stop' }],
                usage: { prompt_tokens: inputTokens, completion_tokens: outputTokens, total_tokens: inputTokens + outputTokens },
              };
            }
          }
        } catch (e) {
          console.error('Error parsing Claude stream chunk:', e);
        }
      }
    }
  }
}
