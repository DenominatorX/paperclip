/**
 * Tool execution engine for the DX-Chat skill pipeline.
 * Supports parallel and sequential execution with live progress callbacks.
 */

import type { ToolCall } from '../ai/types';
import type { ToolCallProgress } from './types';
import { getHandler } from './registry';

export interface ToolResult {
  tool_call_id: string;
  content: string;
}

/** Execute a single tool call. Never throws — errors are returned as content strings. */
export async function executeTool(call: ToolCall): Promise<ToolResult> {
  const handler = getHandler(call.function.name);
  if (!handler) {
    return {
      tool_call_id: call.id,
      content: `Error: unknown skill "${call.function.name}". Available skills can be listed with list_dx_agents.`,
    };
  }
  try {
    let args: Record<string, unknown> = {};
    if (call.function.arguments?.trim()) {
      args = JSON.parse(call.function.arguments);
    }
    const result = await handler(args);
    return { tool_call_id: call.id, content: result };
  } catch (err) {
    return {
      tool_call_id: call.id,
      content: `Error: ${(err as Error).message}`,
    };
  }
}

function isError(content: string): boolean {
  return content.startsWith('Error:');
}

function toProgress(call: ToolCall, content?: string): ToolCallProgress {
  if (content === undefined) {
    return { id: call.id, name: call.function.name, status: 'running' };
  }
  if (isError(content)) {
    return { id: call.id, name: call.function.name, status: 'error', error: content };
  }
  return { id: call.id, name: call.function.name, status: 'done', result: content };
}

/**
 * Execute all tool calls in parallel (default).
 * Progress callback is called after each tool completes.
 */
export async function executeParallel(
  calls: ToolCall[],
  onProgress?: (progress: ToolCallProgress[]) => void,
): Promise<ToolResult[]> {
  // Initialize all as running
  const progress: ToolCallProgress[] = calls.map((c) => toProgress(c));
  onProgress?.(progress);

  const results = await Promise.all(
    calls.map(async (call, i) => {
      const result = await executeTool(call);
      progress[i] = toProgress(call, result.content);
      onProgress?.([...progress]);
      return result;
    }),
  );

  return results;
}

/**
 * Execute tool calls one at a time in order (for tools that depend on previous results).
 * Progress callback is called before each tool starts and after it completes.
 */
export async function executeSequential(
  calls: ToolCall[],
  onProgress?: (progress: ToolCallProgress[]) => void,
): Promise<ToolResult[]> {
  const progress: ToolCallProgress[] = calls.map((c) => ({ ...toProgress(c), status: 'running' as const }));
  const results: ToolResult[] = [];

  for (let i = 0; i < calls.length; i++) {
    progress[i] = toProgress(calls[i]);
    onProgress?.([...progress]);

    const result = await executeTool(calls[i]);
    progress[i] = toProgress(calls[i], result.content);
    onProgress?.([...progress]);
    results.push(result);
  }

  return results;
}
