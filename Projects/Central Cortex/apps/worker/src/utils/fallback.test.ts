/**
 * Fallback Chain Utility Tests
 */

import { describe, it, expect, vi } from "vitest";
import {
  tryWithFallback,
  assertModelAllowed,
  AllModelsFailedError,
  ModelNotAllowedError,
} from "./fallback";

describe("tryWithFallback", () => {
  it("returns result from first model on success", async () => {
    const fn = vi.fn().mockResolvedValue("ok");
    const result = await tryWithFallback(["claude-opus-4-6", "claude-sonnet-4-6"], fn);
    expect(result.result).toBe("ok");
    expect(result.modelId).toBe("claude-opus-4-6");
    expect(result.usedFallback).toBe(false);
    expect(result.attemptCount).toBe(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("falls back to second model when first fails", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error("model unavailable"))
      .mockResolvedValueOnce("fallback-ok");

    const result = await tryWithFallback(["model-a", "model-b"], fn);
    expect(result.result).toBe("fallback-ok");
    expect(result.modelId).toBe("model-b");
    expect(result.usedFallback).toBe(true);
    expect(result.attemptCount).toBe(2);
  });

  it("throws AllModelsFailedError when all models fail", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("down"));

    await expect(tryWithFallback(["m1", "m2", "m3"], fn)).rejects.toThrow(AllModelsFailedError);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("AllModelsFailedError contains errors for each model", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("timeout"));

    try {
      await tryWithFallback(["m1", "m2"], fn);
      expect.fail("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(AllModelsFailedError);
      const e = err as AllModelsFailedError;
      expect(e.errors).toHaveLength(2);
      expect(e.errors[0]!.modelId).toBe("m1");
      expect(e.errors[1]!.modelId).toBe("m2");
    }
  });

  it("throws when given empty models array", async () => {
    await expect(tryWithFallback([], async () => "ok")).rejects.toThrow(
      "models array must not be empty"
    );
  });
});

describe("assertModelAllowed", () => {
  it("passes for a model in the allowlist", () => {
    expect(() =>
      assertModelAllowed("claude-opus-4-6", ["claude-opus-4-6", "claude-sonnet-4-6"])
    ).not.toThrow();
  });

  it("throws ModelNotAllowedError for a model not in the allowlist", () => {
    expect(() =>
      assertModelAllowed("gpt-4o", ["claude-opus-4-6"])
    ).toThrow(ModelNotAllowedError);
  });

  it("passes for any model when allowlist is empty", () => {
    expect(() => assertModelAllowed("gpt-4o", [])).not.toThrow();
  });

  it("ModelNotAllowedError contains modelId and allowedModels", () => {
    try {
      assertModelAllowed("bad-model", ["claude-opus-4-6"]);
      expect.fail("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ModelNotAllowedError);
      const e = err as ModelNotAllowedError;
      expect(e.modelId).toBe("bad-model");
      expect(e.allowedModels).toEqual(["claude-opus-4-6"]);
    }
  });
});
