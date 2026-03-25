import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { logUsage, getUsageSince, getAllUsageSince, type UsageLogEntry } from '../db/usage';
import { calculateCost } from './costs';

export interface AgentUsageSummary {
  agentId: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  costUsd: number;
  callCount: number;
}

export interface AgentBudget {
  monthlyLimitUsd: number; // 0 = unlimited
  throttleAtPct: number;   // 0–100, default 90 — pause new requests at this % of budget
}

const DEFAULT_BUDGET: AgentBudget = { monthlyLimitUsd: 0, throttleAtPct: 90 };

interface UsageState {
  /** Per-agent budget settings (persisted to localStorage). */
  budgets: Record<string, AgentBudget>;
  /** Aggregated current-month stats (in-memory; refreshed from DB). */
  stats: Record<string, AgentUsageSummary>;

  // Actions
  setBudget: (agentId: string, budget: Partial<AgentBudget>) => void;
  recordUsage: (agentId: string, model: string, inputTokens: number, outputTokens: number) => Promise<void>;
  loadStats: () => Promise<void>;
  isThrottled: (agentId: string) => boolean;
  exportCsv: () => Promise<string>;
  exportJson: () => Promise<string>;
}

function monthStart(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
}

function randomId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function mergeEntry(summary: AgentUsageSummary, entry: UsageLogEntry): AgentUsageSummary {
  return {
    agentId: summary.agentId,
    inputTokens: summary.inputTokens + entry.inputTokens,
    outputTokens: summary.outputTokens + entry.outputTokens,
    totalTokens: summary.totalTokens + entry.inputTokens + entry.outputTokens,
    costUsd: summary.costUsd + entry.costUsd,
    callCount: summary.callCount + 1,
  };
}

function emptySummary(agentId: string): AgentUsageSummary {
  return { agentId, inputTokens: 0, outputTokens: 0, totalTokens: 0, costUsd: 0, callCount: 0 };
}

export const useUsageStore = create<UsageState>()(
  persist(
    (set, get) => ({
      budgets: {},
      stats: {},

      setBudget: (agentId, budget) =>
        set((state) => ({
          budgets: {
            ...state.budgets,
            [agentId]: { ...DEFAULT_BUDGET, ...state.budgets[agentId], ...budget },
          },
        })),

      recordUsage: async (agentId, model, inputTokens, outputTokens) => {
        const costUsd = calculateCost(model, inputTokens, outputTokens);
        const entry: UsageLogEntry = {
          id: randomId(),
          agentId,
          model,
          inputTokens,
          outputTokens,
          costUsd,
          createdAt: Date.now(),
        };

        try {
          await logUsage(entry);
        } catch (err) {
          console.warn('[usage] Failed to persist usage log:', err);
        }

        set((state) => {
          const prev = state.stats[agentId] ?? emptySummary(agentId);
          return { stats: { ...state.stats, [agentId]: mergeEntry(prev, entry) } };
        });
      },

      loadStats: async () => {
        try {
          const since = monthStart();
          const entries = await getAllUsageSince(since);
          const aggregated: Record<string, AgentUsageSummary> = {};
          for (const entry of entries) {
            const prev = aggregated[entry.agentId] ?? emptySummary(entry.agentId);
            aggregated[entry.agentId] = mergeEntry(prev, entry);
          }
          set({ stats: aggregated });
        } catch (err) {
          console.warn('[usage] Failed to load stats:', err);
        }
      },

      isThrottled: (agentId) => {
        const budget = get().budgets[agentId] ?? DEFAULT_BUDGET;
        if (!budget.monthlyLimitUsd) return false; // no limit
        const stat = get().stats[agentId];
        if (!stat) return false;
        const usedPct = (stat.costUsd / budget.monthlyLimitUsd) * 100;
        return usedPct >= budget.throttleAtPct;
      },

      exportCsv: async () => {
        const entries = await getAllUsageSince(monthStart());
        const header = 'agent_id,model,input_tokens,output_tokens,cost_usd,created_at';
        const rows = entries.map((e) =>
          `${e.agentId},${e.model},${e.inputTokens},${e.outputTokens},${e.costUsd.toFixed(8)},${new Date(e.createdAt).toISOString()}`,
        );
        return [header, ...rows].join('\n');
      },

      exportJson: async () => {
        const entries = await getAllUsageSince(monthStart());
        return JSON.stringify(entries, null, 2);
      },
    }),
    {
      name: 'dx-usage-budgets',
      // Only persist budgets, not in-memory stats
      partialize: (state) => ({ budgets: state.budgets }),
    },
  ),
);
