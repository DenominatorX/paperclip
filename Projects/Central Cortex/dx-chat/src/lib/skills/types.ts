/** OpenClaw-compatible skill type definitions for the DX-Chat skill execution pipeline. */

export interface SkillParameter {
  type: string;
  description?: string;
  enum?: string[];
  items?: { type: string };
}

export interface SkillFunction {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, SkillParameter>;
    required?: string[];
  };
}

/** OpenClaw-compatible skill definition (mirrors OpenAI tool format). */
export interface Skill {
  type: 'function';
  function: SkillFunction;
}

export type ToolCallStatus = 'running' | 'done' | 'error';

/** Live progress state for a single tool call (used for UI updates). */
export interface ToolCallProgress {
  id: string;
  name: string;
  status: ToolCallStatus;
  result?: string;
  error?: string;
}

/** Handler function that implements a skill. Receives parsed args, returns result string. */
export type SkillHandler = (args: Record<string, unknown>) => Promise<string>;
