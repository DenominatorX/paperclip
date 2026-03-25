import { spawn } from "node:child_process";
import type { Agent } from "@agentic/core";
import { AdapterError } from "@agentic/core";

export interface AdapterConfig {
  cwd?: string;
  model?: string;
  timeoutSec?: number;
  env?: Record<string, string>;
}

const MAX_STDERR_LINES = 50;

/**
 * Spawns an adapter subprocess (e.g. claude CLI, codex CLI) with the
 * standard PAPERCLIP_* env vars injected. The adapter is responsible for
 * reading its assignments and doing work within the heartbeat window.
 */
export class AdapterRunner {
  constructor(
    private readonly apiUrl: string,
    private readonly apiKey: string,
  ) {}

  async execute(agent: Agent, runId: string): Promise<void> {
    const config = agent.adapterConfig as AdapterConfig;
    const timeout = (config.timeoutSec ?? 300) * 1000;

    const env = this.buildEnv(agent, runId, config);
    const command = this.resolveCommand(agent.adapterType, config);

    return new Promise((resolve, reject) => {
      const stderrLines: string[] = [];

      const child = spawn(command.cmd, command.args, {
        cwd: config.cwd ?? process.cwd(),
        env: { ...process.env, ...env },
        stdio: "pipe",
      });

      let timedOut = false;
      const timer = timeout > 0
        ? setTimeout(() => {
            timedOut = true;
            child.kill("SIGTERM");
          }, timeout)
        : null;

      child.stdout?.on("data", (data: Buffer) => {
        process.stdout.write(`[agent:${agent.name}] ${data.toString()}`);
      });

      child.stderr?.on("data", (data: Buffer) => {
        const text = data.toString();
        process.stderr.write(`[agent:${agent.name}] ${text}`);
        // Keep last N lines of stderr for error context
        const lines = text.split("\n").filter((l) => l.length > 0);
        stderrLines.push(...lines);
        if (stderrLines.length > MAX_STDERR_LINES) {
          stderrLines.splice(0, stderrLines.length - MAX_STDERR_LINES);
        }
      });

      child.on("error", (err) => {
        if (timer) clearTimeout(timer);
        reject(
          new AdapterError({
            message: `Failed to spawn adapter: ${err.message}`,
            errorCode: "spawn_error",
            stderr: stderrLines.join("\n"),
          }),
        );
      });

      child.on("close", (code, signal) => {
        if (timer) clearTimeout(timer);
        if (timedOut) {
          reject(
            new AdapterError({
              message: `Adapter timed out after ${timeout}ms`,
              errorCode: "adapter_timeout",
              exitCode: code,
              signal: signal ?? "SIGTERM",
              stderr: stderrLines.join("\n"),
              timedOut: true,
            }),
          );
        } else if (code === 0 || code === null) {
          resolve();
        } else {
          reject(
            new AdapterError({
              message: `Adapter exited with code ${code}${signal ? ` (signal: ${signal})` : ""}`,
              errorCode: "adapter_crash",
              exitCode: code,
              signal,
              stderr: stderrLines.join("\n"),
            }),
          );
        }
      });
    });
  }

  private buildEnv(
    agent: Agent,
    runId: string,
    config: AdapterConfig,
  ): Record<string, string> {
    return {
      PAPERCLIP_AGENT_ID: agent.id,
      PAPERCLIP_COMPANY_ID: agent.companyId,
      PAPERCLIP_API_URL: this.apiUrl,
      PAPERCLIP_API_KEY: this.apiKey,
      PAPERCLIP_RUN_ID: runId,
      ...(config.env ?? {}),
    };
  }

  private resolveCommand(
    adapterType: string,
    config: AdapterConfig,
  ): { cmd: string; args: string[] } {
    switch (adapterType) {
      case "claude_local":
        return {
          cmd: "claude",
          args: [
            "--model",
            config.model ?? "claude-sonnet-4-6",
            "--print",
            "Continue your Paperclip work.",
          ],
        };

      case "codex_local":
        return {
          cmd: "codex",
          args: ["--quiet", "Continue your Paperclip work."],
        };

      case "gemini_local":
        return {
          cmd: "gemini",
          args: [
            "--model",
            config.model ?? "gemini-2.5-pro",
            "--approval-mode",
            "yolo",
            "--prompt",
            "Continue your Paperclip work.",
          ],
        };

      default:
        throw new Error(`Unknown adapter type: ${adapterType}`);
    }
  }
}
