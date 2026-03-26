import {
  GoogleGenerativeAI,
} from '@google/generative-ai';
import type {
  Content,
  Part,
} from '@google/generative-ai';
import type {
  AIProvider,
  ChatCompletionOptions,
  ChatCompletionResponse,
  ChatCompletionChunk,
  Message,
} from '../types';

export class GeminiProvider implements AIProvider {
  id = 'google';
  name = 'Google Gemini';
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  private mapMessagesToGemini(messages: Message[]): Content[] {
    const filteredMessages = messages.filter((m) => m.role !== 'system');
    const result: Content[] = [];

    for (const m of filteredMessages) {
      const role = m.role === 'assistant' ? 'model' : 'user';
      let parts: Part[] = [];

      if (m.role === 'tool') {
        parts.push({
          functionResponse: {
            name: m.tool_call_id || 'unknown',
            response: { result: m.content },
          },
        });
      } else if (m.tool_calls && m.tool_calls.length > 0) {
        parts = m.tool_calls.map((tc) => {
          let parsedArgs: Record<string, unknown> = {};
          try {
            parsedArgs = JSON.parse(tc.function.arguments) as Record<string, unknown>;
          } catch {
            parsedArgs = {};
          }
          return {
            functionCall: {
              name: tc.function.name,
              args: parsedArgs,
            },
          };
        });
        if (typeof m.content === 'string' && m.content) {
          parts.unshift({ text: m.content });
        }
      } else if (typeof m.content === 'string') {
        parts.push({ text: m.content });
      } else {
        parts = m.content.map((c) => {
          if (c.type === 'text') {
            return { text: c.text || '' };
          } else if (c.type === 'image' && c.image) {
            return {
              inlineData: {
                data: c.image.inlineData.data,
                mimeType: c.image.inlineData.mimeType,
              },
            };
          }
          return { text: '' };
        });
      }

      const lastContent = result[result.length - 1];
      if (lastContent && lastContent.role === role) {
        lastContent.parts.push(...parts);
      } else {
        result.push({ role, parts });
      }
    }

    return result;
  }

  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const model = this.genAI.getGenerativeModel({
      model: options.model,
      systemInstruction: options.systemPrompt,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tools: options.tools ? [{ functionDeclarations: options.tools.map(t => t.function) }] as any : undefined,
    });

    const geminiMessages = this.mapMessagesToGemini(options.messages);
    const lastMessage = geminiMessages.pop();
    const history = geminiMessages;

    const chatSession = model.startChat({
      history,
      generationConfig: {
        temperature: options.temperature,
        topP: options.topP,
        maxOutputTokens: options.maxTokens,
      },
    });

    if (!lastMessage) {
      throw new Error('No messages provided');
    }

    const result = await chatSession.sendMessage(lastMessage.parts);
    const response = await result.response;
    const text = response.text();
    const functionCalls = response.functionCalls();

    const usage = response.usageMetadata ? {
      prompt_tokens: response.usageMetadata.promptTokenCount,
      completion_tokens: response.usageMetadata.candidatesTokenCount,
      total_tokens: response.usageMetadata.totalTokenCount,
    } : undefined;

    const tool_calls = functionCalls && functionCalls.length > 0 
      ? functionCalls.map(fc => ({
          id: `call_${Math.random().toString(36).substring(7)}`,
          type: 'function' as const,
          function: {
            name: fc.name,
            arguments: JSON.stringify(fc.args),
          },
        }))
      : undefined;

    return {
      id: `gemini-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      content: text,
      finish_reason: tool_calls ? 'tool_calls' : 'stop',
      tool_calls,
      usage,
    };
  }

  async *streamChat(
    options: ChatCompletionOptions
  ): AsyncGenerator<ChatCompletionChunk> {
    const model = this.genAI.getGenerativeModel({
      model: options.model,
      systemInstruction: options.systemPrompt,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tools: options.tools ? [{ functionDeclarations: options.tools.map(t => t.function) }] as any : undefined,
    });

    const geminiMessages = this.mapMessagesToGemini(options.messages);
    const lastMessage = geminiMessages.pop();
    const history = geminiMessages;

    const chatSession = model.startChat({
      history,
      generationConfig: {
        temperature: options.temperature,
        topP: options.topP,
        maxOutputTokens: options.maxTokens,
      },
    });

    if (!lastMessage) {
      throw new Error('No messages provided');
    }

    const result = await chatSession.sendMessageStream(lastMessage.parts);
    const id = `gemini-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const toolCallsMap = new Map<string, { id: string; name: string; arguments: string }>();
    let hasYieldedToolCalls = false;

    for await (const chunk of result.stream) {
      // Check for text content first
      try {
        const chunkText = chunk.text();
        if (chunkText) {
          yield {
            id,
            choices: [
              {
                delta: {
                  content: chunkText,
                },
                finish_reason: null,
              },
            ],
          };
        }
      } catch {
        // Not a text chunk — check for function calls or other content types
        const chunkFunctionCalls = chunk.functionCalls();
        if (chunkFunctionCalls && chunkFunctionCalls.length > 0) {
          // Yield tool calls as they appear during stream instead of batching at end
          const tool_calls = chunkFunctionCalls.map(fc => {
            const callId = `call_${Math.random().toString(36).substring(7)}`;
            toolCallsMap.set(fc.name, {
              id: callId,
              name: fc.name,
              arguments: JSON.stringify(fc.args),
            });
            return {
              id: callId,
              type: 'function' as const,
              function: {
                name: fc.name,
                arguments: JSON.stringify(fc.args),
              },
            };
          });

          if (tool_calls.length > 0) {
            yield {
              id,
              choices: [
                {
                  delta: {
                    tool_calls,
                  },
                  finish_reason: null,
                },
              ],
            };
            hasYieldedToolCalls = true;
          }
        } else {
          // Unexpected chunk type with no text or function calls
          console.warn(`[Gemini] Unexpected chunk type in stream:`, chunk);
        }
      }
    }

    const response = await result.response;
    const functionCalls = response.functionCalls();

    const usage = response.usageMetadata ? {
      prompt_tokens: response.usageMetadata.promptTokenCount,
      completion_tokens: response.usageMetadata.candidatesTokenCount,
      total_tokens: response.usageMetadata.totalTokenCount,
    } : undefined;

    // Only yield tool calls in final chunk if they weren't already yielded during stream
    const tool_calls = !hasYieldedToolCalls && functionCalls && functionCalls.length > 0
      ? functionCalls.map(fc => ({
          id: `call_${Math.random().toString(36).substring(7)}`,
          type: 'function' as const,
          function: {
            name: fc.name,
            arguments: JSON.stringify(fc.args),
          },
        }))
      : undefined;

    // Determine finish reason: if tool calls were present (streamed or final), use 'tool_calls'
    const hasToolCalls = hasYieldedToolCalls || (functionCalls && functionCalls.length > 0);
    const finish_reason = hasToolCalls ? 'tool_calls' : 'stop';

    yield {
      id,
      choices: [
        {
          delta: {
            tool_calls,
          },
          finish_reason,
        },
      ],
      usage,
    };
  }
}
