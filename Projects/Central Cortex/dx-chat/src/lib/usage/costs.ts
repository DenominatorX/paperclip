/** Per-million-token costs in USD for known models. */
const MODEL_COSTS: Record<string, { input: number; output: number }> = {
  // Gemini
  'gemini-2.5-pro': { input: 1.25, output: 10.0 },
  'gemini-2.5-flash': { input: 0.075, output: 0.30 },
  'gemini-2.0-flash': { input: 0.10, output: 0.40 },
  'gemini-2.0-flash-lite': { input: 0.075, output: 0.30 },
  'gemini-1.5-pro': { input: 1.25, output: 5.0 },
  'gemini-1.5-flash': { input: 0.075, output: 0.30 },
  // Anthropic Claude
  'claude-opus-4-6': { input: 15, output: 75 },
  'claude-sonnet-4-6': { input: 3, output: 15 },
  'claude-3-5-sonnet-20241022': { input: 3, output: 15 },
  'claude-3-5-sonnet-20240620': { input: 3, output: 15 },
  'claude-3-5-haiku-20241022': { input: 0.80, output: 4.0 },
  'claude-haiku-4-5-20251001': { input: 0.25, output: 1.25 },
  'claude-3-opus-20240229': { input: 15, output: 75 },
  // OpenAI GPT
  'gpt-4o': { input: 2.50, output: 10.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.60 },
  'gpt-4-turbo': { input: 10, output: 30 },
  'gpt-4': { input: 30, output: 60 },
  'gpt-3.5-turbo': { input: 0.50, output: 1.50 },
  // OpenAI Reasoning
  'o1': { input: 15, output: 60 },
  'o1-mini': { input: 3, output: 12 },
  'o3': { input: 2, output: 8 },
  'o3-mini': { input: 1.10, output: 4.40 },
  'o4-mini': { input: 1.10, output: 4.40 },
  // OpenAI Codex
  'codex-mini-latest': { input: 1.50, output: 6.0 },
  // xAI Grok
  'grok-3': { input: 3.0, output: 15.0 },
  'grok-3-fast': { input: 5.0, output: 25.0 },
  'grok-3-mini': { input: 0.30, output: 0.50 },
  'grok-3-mini-fast': { input: 0.60, output: 4.0 },
  'grok-2-1212': { input: 2.0, output: 10.0 },
  'grok-2-vision-1212': { input: 2.0, output: 10.0 },
};

export function calculateCost(model: string, inputTokens: number, outputTokens: number): number {
  let rates = MODEL_COSTS[model];
  if (!rates) {
    // Prefix-based fallback
    for (const key of Object.keys(MODEL_COSTS)) {
      if (model.startsWith(key)) {
        rates = MODEL_COSTS[key];
        break;
      }
    }
  }
  if (!rates) rates = { input: 1.0, output: 3.0 }; // conservative unknown fallback
  return (inputTokens * rates.input + outputTokens * rates.output) / 1_000_000;
}
