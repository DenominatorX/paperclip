/**
 * Skill registry — built-in DX-Chat skills (OpenClaw-compatible).
 * Skills follow the OpenAI function-calling tool format so they work with all providers.
 */

import type { Skill, SkillHandler } from './types';
import { useAgentStore } from '../agents/store';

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
