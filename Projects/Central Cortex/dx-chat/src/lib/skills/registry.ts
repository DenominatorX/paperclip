/**
 * Skill registry — built-in DX-Chat skills (OpenClaw-compatible).
 * Skills follow the OpenAI function-calling tool format so they work with all providers.
 */

import type { Skill, SkillHandler } from './types';
import { useAgentStore } from '../agents/store';
import { useConfigStore } from '../ai/config';
import { searchMessages } from '../db/messages';

const _handlers = new Map<string, SkillHandler>();
const _skills: Skill[] = [];

function register(skill: Skill, handler: SkillHandler): void {
  _skills.push(skill);
  _handlers.set(skill.function.name, handler);
}

// ─── Built-in Skills ──────────────────────────────────────────────────────────

register(
  {
    type: 'function',
    function: {
      name: 'get_current_time',
      description: 'Returns the current date and time in both local and ISO formats.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  async () => {
    const now = new Date();
    return `Current time: ${now.toLocaleString()} (ISO: ${now.toISOString()})`;
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'calculate',
      description:
        'Evaluates a safe mathematical expression and returns the numeric result. ' +
        'Supports +, -, *, /, %, ** (power), and parentheses.',
      parameters: {
        type: 'object',
        properties: {
          expression: {
            type: 'string',
            description: 'Math expression to evaluate, e.g. "2 + 2 * 5" or "(10 / 3) ** 2"',
          },
        },
        required: ['expression'],
      },
    },
  },
  async (args) => {
    const expr = String(args.expression ?? '').trim();
    if (!expr) throw new Error('expression is required');
    // Allow only safe numeric / arithmetic characters
    if (!/^[0-9+\-*/().%^ \t\n]+$/.test(expr)) {
      throw new Error('Invalid expression: only numeric operators and parentheses are allowed');
    }
    // Replace ^ with ** for power operator support
    const normalized = expr.replace(/\^/g, '**');
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${normalized})`)();
    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error(`Expression returned a non-finite result: ${result}`);
    }
    return `${expr} = ${result}`;
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'list_dx_agents',
      description: 'Lists all AI agents currently configured in DX-Chat, including their names, models, and roles.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  async () => {
    const agents = useAgentStore.getState().agents;
    if (agents.length === 0) return 'No agents are currently configured in DX-Chat.';
    return (
      'DX-Chat agents:\n' +
      agents
        .map((a) => `- **${a.name}** (${a.defaultModel}): ${a.soul || a.role || 'no description'}`)
        .join('\n')
    );
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'convert_units',
      description:
        'Converts a value between common units. Supported categories: length (m, km, ft, mi, in, cm), ' +
        'weight (kg, g, lb, oz), temperature (C, F, K), and data (B, KB, MB, GB, TB).',
      parameters: {
        type: 'object',
        properties: {
          value: { type: 'number', description: 'The numeric value to convert' },
          from: { type: 'string', description: 'Source unit (e.g. "km", "F", "MB")' },
          to: { type: 'string', description: 'Target unit (e.g. "mi", "C", "GB")' },
        },
        required: ['value', 'from', 'to'],
      },
    },
  },
  async (args) => {
    const value = Number(args.value);
    const from = String(args.from ?? '').toLowerCase();
    const to = String(args.to ?? '').toLowerCase();
    if (isNaN(value)) throw new Error('"value" must be a number');

    // Temperature special case
    const tempConversions: Record<string, Record<string, (v: number) => number>> = {
      c: {
        f: (v) => v * 9 / 5 + 32,
        k: (v) => v + 273.15,
      },
      f: {
        c: (v) => (v - 32) * 5 / 9,
        k: (v) => (v - 32) * 5 / 9 + 273.15,
      },
      k: {
        c: (v) => v - 273.15,
        f: (v) => (v - 273.15) * 9 / 5 + 32,
      },
    };
    if (tempConversions[from]?.[to]) {
      const result = tempConversions[from][to](value);
      return `${value}°${from.toUpperCase()} = ${result.toFixed(4)}°${to.toUpperCase()}`;
    }

    // Factor-based conversions (convert to base unit first)
    const toBase: Record<string, number> = {
      // Length → meters
      m: 1, km: 1000, cm: 0.01, mm: 0.001,
      ft: 0.3048, mi: 1609.344, 'in': 0.0254, yd: 0.9144,
      // Weight → kg
      kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495,
      // Data → bytes
      b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4,
    };
    if (toBase[from] === undefined || toBase[to] === undefined) {
      throw new Error(`Unsupported unit: "${args.from}" or "${args.to}"`);
    }
    const result = (value * toBase[from]) / toBase[to];
    return `${value} ${args.from} = ${result.toFixed(6)} ${args.to}`;
  },
);

// ─── Paperclip Skills ────────────────────────────────────────────────────────

function getPaperclipConfig() {
  const { config } = useConfigStore.getState();
  const url = (config.paperclipUrl || 'http://127.0.0.1:3100').replace(/\/$/, '');
  const companyId = config.paperclipCompanyId || '';
  const apiKey = config.paperclipApiKey || '';
  return { url, companyId, apiKey };
}

async function paperclipFetch(path: string, options?: RequestInit): Promise<unknown> {
  const { url, apiKey } = getPaperclipConfig();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
  const res = await fetch(`${url}${path}`, { ...options, headers: { ...headers, ...(options?.headers as Record<string, string> ?? {}) } });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Paperclip API error ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

register(
  {
    type: 'function',
    function: {
      name: 'paperclip_list_issues',
      description: 'List issues from the Paperclip workspace. Optionally filter by status or assignee.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', description: 'Filter by status: todo, in_progress, blocked, done, backlog, cancelled' },
          limit: { type: 'number', description: 'Max results (default 20)' },
        },
        required: [],
      },
    },
  },
  async (args) => {
    const { companyId } = getPaperclipConfig();
    if (!companyId) throw new Error('Paperclip workspace ID not configured. Set it in Settings.');
    const params = new URLSearchParams();
    if (args.status) params.set('status', String(args.status));
    params.set('limit', String(args.limit ?? 20));
    const data = await paperclipFetch(`/api/companies/${companyId}/issues?${params}`) as any[];
    if (!data.length) return 'No issues found.';
    return data.map((i: any) => `[${i.identifier}] ${i.title} (${i.status}, ${i.priority})`).join('\n');
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'paperclip_get_issue',
      description: 'Get full details and comment thread for a specific Paperclip issue.',
      parameters: {
        type: 'object',
        properties: {
          issue_id: { type: 'string', description: 'Issue ID or identifier (e.g. BAC-109)' },
        },
        required: ['issue_id'],
      },
    },
  },
  async (args) => {
    const id = String(args.issue_id ?? '');
    if (!id) throw new Error('issue_id is required');
    const issue = await paperclipFetch(`/api/issues/${id}`) as any;
    const comments = await paperclipFetch(`/api/issues/${id}/comments`) as any[];
    const commentText = comments.length
      ? '\n\nComments:\n' + comments.map((c: any) => `[${c.authorAgentId ?? c.authorUserId ?? 'system'}]: ${c.body}`).join('\n---\n')
      : '';
    return `${issue.identifier}: ${issue.title}\nStatus: ${issue.status} | Priority: ${issue.priority}\n\n${issue.description || '(no description)'}${commentText}`;
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'paperclip_create_issue',
      description: 'Create a new issue in the Paperclip workspace.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Issue title' },
          description: { type: 'string', description: 'Issue description (markdown)' },
          status: { type: 'string', description: 'Initial status: todo (default), backlog' },
          priority: { type: 'string', description: 'Priority: low, medium (default), high, critical' },
          assignee_agent_id: { type: 'string', description: 'Agent ID to assign the issue to' },
        },
        required: ['title'],
      },
    },
  },
  async (args) => {
    const { companyId } = getPaperclipConfig();
    if (!companyId) throw new Error('Paperclip workspace ID not configured.');
    const body: Record<string, unknown> = {
      title: String(args.title ?? ''),
      status: String(args.status ?? 'todo'),
      priority: String(args.priority ?? 'medium'),
    };
    if (args.description) body.description = String(args.description);
    if (args.assignee_agent_id) body.assigneeAgentId = String(args.assignee_agent_id);
    const issue = await paperclipFetch(`/api/companies/${companyId}/issues`, {
      method: 'POST',
      body: JSON.stringify(body),
    }) as any;
    return `Created [${issue.identifier}]: ${issue.title} (status: ${issue.status})`;
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'paperclip_update_issue',
      description: 'Update a Paperclip issue — status, title, description, priority, or assignee.',
      parameters: {
        type: 'object',
        properties: {
          issue_id: { type: 'string', description: 'Issue ID or identifier' },
          status: { type: 'string', description: 'New status' },
          title: { type: 'string', description: 'New title' },
          description: { type: 'string', description: 'New description' },
          priority: { type: 'string', description: 'New priority' },
          assignee_agent_id: { type: 'string', description: 'Reassign to this agent ID' },
        },
        required: ['issue_id'],
      },
    },
  },
  async (args) => {
    const id = String(args.issue_id ?? '');
    if (!id) throw new Error('issue_id is required');
    const body: Record<string, unknown> = {};
    if (args.status) body.status = String(args.status);
    if (args.title) body.title = String(args.title);
    if (args.description) body.description = String(args.description);
    if (args.priority) body.priority = String(args.priority);
    if (args.assignee_agent_id) body.assigneeAgentId = String(args.assignee_agent_id);
    const issue = await paperclipFetch(`/api/issues/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }) as any;
    return `Updated [${issue.identifier}]: status=${issue.status}, priority=${issue.priority}`;
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'paperclip_add_comment',
      description: 'Post a comment on a Paperclip issue.',
      parameters: {
        type: 'object',
        properties: {
          issue_id: { type: 'string', description: 'Issue ID or identifier' },
          body: { type: 'string', description: 'Comment body (markdown)' },
        },
        required: ['issue_id', 'body'],
      },
    },
  },
  async (args) => {
    const id = String(args.issue_id ?? '');
    const body = String(args.body ?? '');
    if (!id || !body) throw new Error('issue_id and body are required');
    await paperclipFetch(`/api/issues/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
    return `Comment posted on ${id}.`;
  },
);

register(
  {
    type: 'function',
    function: {
      name: 'paperclip_list_agents',
      description: 'List all agents in the Paperclip workspace.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  async () => {
    const { companyId } = getPaperclipConfig();
    if (!companyId) throw new Error('Paperclip workspace ID not configured.');
    const agents = await paperclipFetch(`/api/companies/${companyId}/agents`) as any[];
    if (!agents.length) return 'No agents found.';
    return agents.map((a: any) => `[${a.urlKey}] ${a.name} (${a.role}) — ${a.title || 'no title'}`).join('\n');
  },
);

// ─── History Skill ────────────────────────────────────────────────────────────

register(
  {
    type: 'function',
    function: {
      name: 'search_my_chat_history',
      description:
        'Search your own past chat conversations in DX-Chat for a keyword or phrase. ' +
        'Use this when asked about previous discussions, past decisions, or earlier conversations.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Search query — a keyword, phrase, or topic to look for in past messages',
          },
        },
        required: ['query'],
      },
    },
  },
  async (args) => {
    const query = String(args.query ?? '').trim();
    if (!query) throw new Error('query is required');
    const activeAgentId = useAgentStore.getState().activeAgentId;
    const all = await searchMessages(query);
    // Scope to this agent's threads if possible
    const scoped = activeAgentId ? all.filter((r) => r.agentId === activeAgentId) : all;
    const results = scoped.slice(0, 20);
    if (results.length === 0) return `No chat history found matching "${query}".`;
    return (
      `Found ${results.length} message(s) matching "${query}":\n` +
      results
        .map((r) => {
          const date = new Date(r.createdAt).toLocaleString();
          const text =
            typeof r.content === 'string'
              ? r.content.slice(0, 200)
              : JSON.stringify(r.content).slice(0, 200);
          return `[${date}] (${r.role}) in "${r.threadTitle}": ${text}`;
        })
        .join('\n---\n')
    );
  },
);

// ─── Public API ───────────────────────────────────────────────────────────────

/** Returns all registered skill definitions (for passing to AI providers as tools). */
export function getSkills(): Skill[] {
  return [..._skills];
}

/** Returns the handler for a named skill, or undefined if not found. */
export function getHandler(name: string): SkillHandler | undefined {
  return _handlers.get(name);
}

/** Register a custom skill at runtime (e.g. from ClawHub). */
export function registerSkill(skill: Skill, handler: SkillHandler): void {
  // Replace existing skill with same name if present
  const idx = _skills.findIndex((s) => s.function.name === skill.function.name);
  if (idx !== -1) _skills.splice(idx, 1);
  _handlers.delete(skill.function.name);
  register(skill, handler);
}
