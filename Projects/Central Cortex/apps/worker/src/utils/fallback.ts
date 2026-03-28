/**
 * Fallback Chain Execution Utility
 *
 * Tries each model in the given list in order. If the primary model fails,
 * it falls back to the next one. Returns the first successful result.
 *
 * Usage:
 *   const result = await tryWithFallback(["claude-opus-4-6", "claude-sonnet-4-6"], async (modelId) => {
 *     return await callModel(modelId, prompt)
 *   })
 */

export interface FallbackResult<T> {
  result: T;
  modelId: string;
  attemptCount: number;
  usedFallback: boolean;
}

export interface FallbackError {
  modelId: string;
  error: string;
}

/**
 * Execute fn with each modelId in sequence until one succeeds.
 * Throws an AggregatedFallbackError if all models fail.
 */
export async function tryWithFallback<T>(
  models: string[],
  fn: (modelId: string) => Promise<T>
): Promise<FallbackResult<T>> {
  if (models.length === 0) {
    throw new Error("tryWithFallback: models array must not be empty");
  }

  const errors: FallbackError[] = [];

  for (let i = 0; i < models.length; i++) {
    const modelId = models[i]!;
    try {
      const result = await fn(modelId);
      return {
        result,
        modelId,
        attemptCount: i + 1,
        usedFallback: i > 0,
      };
    } catch (err) {
      errors.push({ modelId, error: String(err) });
    }
  }

  throw new AllModelsFailedError(errors);
}

export class AllModelsFailedError extends Error {
  readonly errors: FallbackError[];

  constructor(errors: FallbackError[]) {
    super(`All models failed: ${errors.map((e) => `${e.modelId}: ${e.error}`).join("; ")}`);
    this.name = "AllModelsFailedError";
    this.errors = errors;
  }
}

/**
 * Validate that a model is in the allowlist for a phase.
 * Returns the model if valid; throws if not allowed.
 */
export function assertModelAllowed(modelId: string, allowedModels: string[]): void {
  if (allowedModels.length === 0) return; // empty allowlist = all models allowed
  if (!allowedModels.includes(modelId)) {
    throw new ModelNotAllowedError(modelId, allowedModels);
  }
}

export class ModelNotAllowedError extends Error {
  readonly modelId: string;
  readonly allowedModels: string[];

  constructor(modelId: string, allowedModels: string[]) {
    super(`Model "${modelId}" is not in the phase allowlist: [${allowedModels.join(", ")}]`);
    this.name = "ModelNotAllowedError";
    this.modelId = modelId;
    this.allowedModels = allowedModels;
  }
}
