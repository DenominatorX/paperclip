export type MessageRole = 'user' | 'assistant' | 'system' | 'tool';

export interface MessageContent {
  type: 'text' | 'image';
  text?: string;
  image?: {
    inlineData: {
      data: string;
      mimeType: string;
    };
  };
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface Tool {
  type: 'function';
  function: {
    name: string;
    description?: string;
    parameters?: Record<string, any>;
  };
}

export interface Message {
  role: MessageRole;
  content: string | MessageContent[];
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  /** For group chats: which agent authored this assistant message */
  agentId?: string;
}

export interface ChatCompletionOptions {
  model: string;
  fallbackModel?: string;
  messages: Message[];
  stream?: boolean;
  systemPrompt?: string;
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  tools?: Tool[];
}

export interface ChatCompletionChunk {
  id: string;
  choices: {
    delta: {
      content?: string;
      tool_calls?: ToolCall[];
    };
    finish_reason: string | null;
  }[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface ChatCompletionResponse {
  id: string;
  content: string;
  finish_reason: string;
  tool_calls?: ToolCall[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface AIProvider {
  id: string;
  name: string;
  chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse>;
  streamChat(options: ChatCompletionOptions): AsyncGenerator<ChatCompletionChunk>;
}
