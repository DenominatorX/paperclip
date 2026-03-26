import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GeminiProvider } from './gemini';

// Mock the Google AI SDK
vi.mock('@google/generative-ai', () => {
  const sendMessageMock = vi.fn().mockResolvedValue({
    response: {
      text: () => 'Hello, I am Gemini!',
      functionCalls: () => [],
    },
  });

  const sendMessageStreamMock = vi.fn().mockResolvedValue({
    stream: [
      { text: () => 'Hello,' },
      { text: () => ' I am' },
      { text: () => ' Gemini!' },
    ],
    response: Promise.resolve({
      functionCalls: () => [],
    }),
  });

  const startChatMock = vi.fn().mockReturnValue({
    sendMessage: sendMessageMock,
    sendMessageStream: sendMessageStreamMock,
  });

  const getGenerativeModelMock = vi.fn().mockReturnValue({
    startChat: startChatMock,
  });

  return {
    GoogleGenerativeAI: vi.fn().mockImplementation(function() {
      return {
        getGenerativeModel: getGenerativeModelMock,
      };
    }),
    HarmCategory: {},
    HarmBlockThreshold: {},
  };
});

describe('GeminiProvider', () => {
  let provider: GeminiProvider;

  beforeEach(() => {
    provider = new GeminiProvider('fake-api-key');
  });

  it('should call chat and return a response', async () => {
    const response = await provider.chat({
      model: 'gemini-1.5-pro',
      messages: [{ role: 'user', content: 'Hello' }],
    });

    expect(response.content).toBe('Hello, I am Gemini!');
  });

  it('should call streamChat and yield chunks', async () => {
    const chunks = [];
    for await (const chunk of provider.streamChat({
      model: 'gemini-1.5-pro',
      messages: [{ role: 'user', content: 'Hello' }],
    })) {
      chunks.push(chunk);
    }

    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks[0].choices[0].delta.content).toBe('Hello,');
    expect(chunks[chunks.length - 1].choices[0].finish_reason).toBe('stop');
  });

  it('should yield tool call chunks during streaming (not just at end)', async () => {
    // Mock chunks where some throw on text() but have functionCalls()
    const sendMessageStreamMockWithTools = vi.fn().mockResolvedValue({
      stream: [
        { text: () => 'Calling', functionCalls: () => null },
        {
          text: () => { throw new Error('No text content'); },
          functionCalls: () => [{ name: 'search', args: { query: 'test' } }]
        },
        { text: () => ' tool', functionCalls: () => null },
      ],
      response: Promise.resolve({
        functionCalls: () => [{ name: 'search', args: { query: 'test' } }],
      }),
    });

    // Replace the mock for this test
    const originalMock = (provider as any).genAI.getGenerativeModel().startChat;
    (provider as any).genAI.getGenerativeModel().startChat = vi.fn().mockReturnValue({
      sendMessage: vi.fn(),
      sendMessageStream: sendMessageStreamMockWithTools,
    });

    const chunks = [];
    for await (const chunk of provider.streamChat({
      model: 'gemini-1.5-pro',
      messages: [{ role: 'user', content: 'Call a tool' }],
    })) {
      chunks.push(chunk);
    }

    // Should have yielded text chunks and tool calls during stream (not waiting until end)
    expect(chunks.length).toBeGreaterThan(0);

    // Text chunks streamed
    expect(chunks.some(c => c.choices[0].delta.content === 'Calling')).toBe(true);
    expect(chunks.some(c => c.choices[0].delta.content === ' tool')).toBe(true);

    // Tool calls should be yielded during stream, not just in final chunk
    const toolCallChunks = chunks.filter(c => c.choices[0].delta.tool_calls);
    expect(toolCallChunks.length).toBeGreaterThan(0);

    // Verify tool call content
    const hasSearchToolCall = toolCallChunks.some(chunk =>
      chunk.choices[0].delta.tool_calls?.some(tc => tc.function.name === 'search')
    );
    expect(hasSearchToolCall).toBe(true);

    // Final chunk should have finish_reason of 'tool_calls'
    const finalChunk = chunks[chunks.length - 1];
    expect(finalChunk.choices[0].finish_reason).toBe('tool_calls');
  });

  it('should handle tool messages in role mapping', () => {
    const messages = [
      { role: 'user' as const, content: 'Call tool' },
      {
        role: 'assistant' as const,
        content: '',
        tool_calls: [{ function: { name: 'get_weather', arguments: '{"location": "London"}' } }]
      },
      {
        role: 'tool' as const,
        content: 'Sunny, 20°C',
        tool_call_id: 'get_weather'
      }
    ];

    // @ts-expect-error - accessing private method for testing
    const mapped = provider['mapMessagesToGemini'](messages);

    expect(mapped[0].role).toBe('user');
    expect(mapped[1].role).toBe('model');
    expect(mapped[1].parts[0].functionCall).toBeDefined();
    expect(mapped[1].parts[0].functionCall!.name).toBe('get_weather');
    
    expect(mapped[2].role).toBe('user');
    expect(mapped[2].parts[0].functionResponse).toBeDefined();
    expect(mapped[2].parts[0].functionResponse!.name).toBe('get_weather');
    expect((mapped[2].parts[0].functionResponse!.response as any).result).toBe('Sunny, 20°C');
  });

  it('should handle multimodal content', () => {
    const messages = [
      {
        role: 'user' as const,
        content: [
          { type: 'text' as const, text: 'What is this?' },
          { 
            type: 'image' as const, 
            image: { 
              inlineData: { data: 'base64-data', mimeType: 'image/png' } 
            } 
          }
        ]
      }
    ];

    const mapped = (provider as unknown as { mapMessagesToGemini: (m: unknown[]) => unknown[] })['mapMessagesToGemini'](messages);

    expect((mapped[0] as { role: string }).role).toBe('user');
    expect((mapped[0] as { parts: unknown[] }).parts.length).toBe(2);
    expect((mapped[0] as { parts: Array<{text?: string}> }).parts[0].text).toBe('What is this?');
    const part1 = (mapped[0] as { parts: Array<{inlineData?: {mimeType: string}}>  }).parts[1];
    expect(part1.inlineData).toBeDefined();
    expect(part1.inlineData!.mimeType).toBe('image/png');
  });

  it('should handle consecutive messages from the same role by merging them', () => {
    const messages = [
      { role: 'user' as const, content: 'Message 1' },
      { role: 'user' as const, content: 'Message 2' },
      { role: 'assistant' as const, content: 'Response' }
    ];

    const mapped2 = (provider as unknown as { mapMessagesToGemini: (m: unknown[]) => Array<{role: string; parts: Array<{text?: string}>}> })['mapMessagesToGemini'](messages);

    // If it doesn't merge, this will be 3. If it merges, it should be 2.
    // The current implementation returns 3.
    expect(mapped2.length).toBe(2);
    expect(mapped2[0].role).toBe('user');
    expect(mapped2[0].parts.length).toBe(2);
    expect(mapped2[0].parts[0].text).toBe('Message 1');
    expect(mapped2[0].parts[1].text).toBe('Message 2');
    expect(mapped2[1].role).toBe('model');
    expect(mapped2[1].parts[0].text).toBe('Response');
  });
});
