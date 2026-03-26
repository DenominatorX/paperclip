import { create } from 'zustand';
import * as db from '../db/messages';
import type { Message, ToolCall } from '../ai/types';

export interface ChatThread {
  id: string;
  agentId: string;
  agentIds?: string[]; // Group chat: all participant agent IDs
  messages: Message[];
  title: string;
  createdAt: number;
  hasMore: boolean;
  currentPage: number;
}

interface MessageState {
  threads: ChatThread[];
  archivedThreads: ChatThread[];
  activeThreadId: string | null;
  isLoaded: boolean;

  loadThreads: () => Promise<void>;
  addThread: (thread: Omit<ChatThread, 'id' | 'createdAt' | 'hasMore' | 'currentPage'>) => Promise<string>;
  archiveThread: (threadId: string) => Promise<void>;
  deleteThread: (threadId: string) => Promise<void>;
  loadArchivedThreads: () => Promise<void>;
  setActiveThread: (id: string | null) => void;

  addMessage: (threadId: string, message: Message) => Promise<string>;
  /** In-memory only — call every streaming chunk. */
  updateLastMessage: (threadId: string, content: string) => void;
  /** Flush final assistant message (content only) to DB after streaming completes. */
  persistLastMessage: (threadId: string) => Promise<void>;
  /**
   * Finalize an assistant message that ends with tool_calls.
   * Updates in-memory content + tool_calls and flushes both to DB.
   */
  finalizeAssistantMessage: (threadId: string, content: string, toolCalls: ToolCall[]) => Promise<void>;

  loadMoreMessages: (threadId: string) => Promise<void>;
  searchMessages: (query: string) => Promise<db.SearchResult[]>;
  exportThread: (threadId: string, format: 'json' | 'markdown') => Promise<string>;
  /** Replace all messages in a thread (compact-and-continue). */
  replaceThreadMessages: (threadId: string, messages: Message[]) => Promise<void>;
}

function randomId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export const useMessageStore = create<MessageState>((set, get) => ({
  threads: [],
  archivedThreads: [],
  activeThreadId: null,
  isLoaded: false,

  loadThreads: async () => {
    const dbThreads = await db.getAllThreads();
    const threads: ChatThread[] = await Promise.all(
      dbThreads.map(async (t) => {
        const msgs = await db.getThreadMessages(t.id, 0);
        return {
          id: t.id,
          agentId: t.agentId,
          agentIds: t.agentIds,
          title: t.title,
          createdAt: t.createdAt,
          messages: msgs.map((m) => ({
            role: m.role as Message['role'],
            content: m.content,
            ...(m.toolCalls ? { tool_calls: m.toolCalls as ToolCall[] } : {}),
            ...(m.toolCallId ? { tool_call_id: m.toolCallId } : {}),
            ...(m.agentId ? { agentId: m.agentId } : {}),
          })),
          hasMore: msgs.length === db.PAGE_SIZE,
          currentPage: 0,
        };
      }),
    );
    set({ threads, isLoaded: true });
  },

  addThread: async (thread) => {
    const id = randomId();
    await db.createThread({ id, agentId: thread.agentId, title: thread.title, agentIds: thread.agentIds });
    const newThread: ChatThread = {
      ...thread,
      id,
      createdAt: Date.now(),
      hasMore: false,
      currentPage: 0,
    };
    set((state) => ({ threads: [newThread, ...state.threads] }));
    return id;
  },

  archiveThread: async (threadId) => {
    await db.archiveThread(threadId);
    set((state) => ({
      threads: state.threads.filter((t) => t.id !== threadId),
      activeThreadId: state.activeThreadId === threadId ? null : state.activeThreadId,
    }));
  },

  deleteThread: async (threadId) => {
    await db.deleteThread(threadId);
    set((state) => ({
      threads: state.threads.filter((t) => t.id !== threadId),
      archivedThreads: state.archivedThreads.filter((t) => t.id !== threadId),
      activeThreadId: state.activeThreadId === threadId ? null : state.activeThreadId,
    }));
  },

  loadArchivedThreads: async () => {
    const dbThreads = await db.getArchivedThreads();
    const archivedThreads: ChatThread[] = dbThreads.map((t) => ({
      id: t.id,
      agentId: t.agentId,
      agentIds: t.agentIds,
      title: t.title,
      createdAt: t.createdAt,
      messages: [],
      hasMore: false,
      currentPage: 0,
    }));
    set({ archivedThreads });
  },

  setActiveThread: (id) => set({ activeThreadId: id }),

  addMessage: async (threadId, message) => {
    const id = randomId();
    await db.addMessage(threadId, { ...message, id });
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId ? { ...t, messages: [...t.messages, message] } : t,
      ),
    }));
    return id;
  },

  updateLastMessage: (threadId, content) => {
    set((state) => ({
      threads: state.threads.map((t) => {
        if (t.id !== threadId) return t;
        const messages = [...t.messages];
        const last = messages[messages.length - 1];
        if (last?.role === 'assistant') {
          messages[messages.length - 1] = { ...last, content };
        }
        return { ...t, messages };
      }),
    }));
  },

  persistLastMessage: async (threadId) => {
    const thread = get().threads.find((t) => t.id === threadId);
    if (!thread) return;
    const last = thread.messages[thread.messages.length - 1];
    if (last?.role === 'assistant' && typeof last.content === 'string') {
      await db.persistLastAssistantMessage(threadId, last.content);
    }
  },

  finalizeAssistantMessage: async (threadId, content, toolCalls) => {
    // Update in-memory
    set((state) => ({
      threads: state.threads.map((t) => {
        if (t.id !== threadId) return t;
        const messages = [...t.messages];
        const last = messages[messages.length - 1];
        if (last?.role === 'assistant') {
          messages[messages.length - 1] = { ...last, content, tool_calls: toolCalls };
        }
        return { ...t, messages };
      }),
    }));
    // Persist to DB with tool_calls
    await db.persistLastAssistantMessageWithTools(threadId, content, toolCalls);
  },

  loadMoreMessages: async (threadId) => {
    const thread = get().threads.find((t) => t.id === threadId);
    if (!thread?.hasMore) return;
    const nextPage = thread.currentPage + 1;
    const msgs = await db.getThreadMessages(threadId, nextPage);
    set((state) => ({
      threads: state.threads.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          messages: [
            ...msgs.map((m) => ({ role: m.role as Message['role'], content: m.content })),
            ...t.messages,
          ],
          hasMore: msgs.length === db.PAGE_SIZE,
          currentPage: nextPage,
        };
      }),
    }));
  },

  searchMessages: (query) => db.searchMessages(query),

  exportThread: (threadId, format) => db.exportThread(threadId, format),

  replaceThreadMessages: async (threadId, messages) => {
    const withIds = messages.map((m, i) => ({
      id: `compact_${Date.now()}_${i}`,
      role: m.role,
      content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
    }));
    await db.replaceThreadMessages(threadId, withIds);
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === threadId
          ? { ...t, messages, hasMore: false, currentPage: 0 }
          : t,
      ),
    }));
  },
}));
