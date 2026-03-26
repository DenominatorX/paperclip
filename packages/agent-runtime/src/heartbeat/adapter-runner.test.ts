import { describe, it, beforeEach } from "node:test";
import assert from "node:assert";
import { AdapterRunner } from "./adapter-runner.js";
import type { Agent } from "@agentic/core";

describe("AdapterRunner", () => {
  let runner: AdapterRunner;

  beforeEach(() => {
    runner = new AdapterRunner("http://localhost:3000", "test-api-key");
  });

  it("should resolve the command for claude_local", () => {
    const agent: Partial<Agent> = {
      adapterType: "claude_local",
      adapterConfig: {},
    };
    const command = (runner as any).resolveCommand(
      agent.adapterType,
      agent.adapterConfig
    );
    assert.deepStrictEqual(command, {
      cmd: "claude",
      args: [
        "--model",
        "claude-sonnet-4-6",
        "--print",
        "Continue your Paperclip work.",
      ],
    });
  });

  it("should resolve the command for claude_local with a custom model", () => {
    const agent: Partial<Agent> = {
      adapterType: "claude_local",
      adapterConfig: { model: "claude-opus-4-7" },
    };
    const command = (runner as any).resolveCommand(
      agent.adapterType,
      agent.adapterConfig
    );
    assert.deepStrictEqual(command, {
      cmd: "claude",
      args: [
        "--model",
        "claude-opus-4-7",
        "--print",
        "Continue your Paperclip work.",
      ],
    });
  });

  it("should resolve the. command for codex_local", () => {
    const agent: Partial<Agent> = {
      adapterType: "codex_local",
      adapterConfig: {},
    };
    const command = (runner as any).resolveCommand(
      agent.adapterType,
      agent.adapterConfig
    );
    assert.deepStrictEqual(command, {
      cmd: "codex",
      args: ["--quiet", "Continue your Paperclip work."],
    });
  });

  it("should resolve the command for gemini_local", () => {
    const agent: Partial<Agent> = {
      adapterType: "gemini_local",
      adapterConfig: {},
    };
    const command = (runner as any).resolveCommand(
      agent.adapterType,
      agent.adapterConfig
    );
    assert.deepStrictEqual(command, {
      cmd: "gemini",
      args: ["--model", "gemini-1.5-flash"],
    });
  });

  it("should resolve the command for gemini_local with a custom model", () => {
    const agent: Partial<Agent> = {
      adapterType: "gemini_local",
      adapterConfig: { model: "gemini-2.5-pro" },
    };
    const command = (runner as any).resolveCommand(
      agent.adapterType,
      agent.adapterConfig
    );
    assert.deepStrictEqual(command, {
      cmd: "gemini",
      args: ["--model", "gemini-2.5-pro"],
    });
  });

  it("should throw an error for an unknown adapter type", () => {
    const agent: Partial<Agent> = {
      adapterType: "unknown_adapter",
      adapterConfig: {},
    };
    assert.throws(
      () => (runner as any).resolveCommand(agent.adapterType, agent.adapterConfig),
      new Error("Unknown adapter type: unknown_adapter")
    );
  });
});
