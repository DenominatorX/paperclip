import React, { useCallback } from 'react';
import { X, Download, RefreshCw } from 'lucide-react';
import { useAgentStore } from '../lib/agents/store';
import { useUsageStore, type AgentUsageSummary } from '../lib/usage/store';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function fmtCost(usd: number): string {
  if (usd < 0.01) return `$${usd.toFixed(5)}`;
  return `$${usd.toFixed(4)}`;
}

function BudgetBar({ used, limit, throttleAt }: { used: number; limit: number; throttleAt: number }) {
  if (!limit) return <span className="text-[10px] text-aim-text-muted">No limit</span>;
  const pct = Math.min((used / limit) * 100, 100);
  const throttlePct = Math.min(throttleAt, 100);
  const color = pct >= throttleAt ? 'var(--color-aim-red)' : pct >= throttleAt * 0.75 ? 'var(--color-aim-yellow)' : 'var(--color-aim-green)';
  return (
    <div className="flex items-center gap-1.5 min-w-[100px]">
      <div className="relative flex-1 h-2 bg-aim-bg-surface rounded-full overflow-hidden">
        <div className="absolute h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
        {/* Throttle marker */}
        <div className="absolute top-0 bottom-0 w-px bg-aim-border" style={{ left: `${throttlePct}%` }} />
      </div>
      <span className="text-[10px] text-aim-text-muted whitespace-nowrap">{pct.toFixed(0)}%</span>
    </div>
  );
}

export const UsageDashboard: React.FC<Props> = ({ isOpen, onClose }) => {
  const { agents } = useAgentStore();
  const { stats, budgets, setBudget, loadStats, exportCsv, exportJson } = useUsageStore();

  const refresh = useCallback(() => { loadStats(); }, [loadStats]);

  const handleExport = useCallback(async (format: 'csv' | 'json') => {
    const content = format === 'csv' ? await exportCsv() : await exportJson();
    const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dx-chat-usage-${new Date().toISOString().slice(0, 10)}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }, [exportCsv, exportJson]);

  const totals: AgentUsageSummary = Object.values(stats).reduce(
    (acc, s) => ({
      agentId: 'total',
      inputTokens: acc.inputTokens + s.inputTokens,
      outputTokens: acc.outputTokens + s.outputTokens,
      totalTokens: acc.totalTokens + s.totalTokens,
      costUsd: acc.costUsd + s.costUsd,
      callCount: acc.callCount + s.callCount,
    }),
    { agentId: 'total', inputTokens: 0, outputTokens: 0, totalTokens: 0, costUsd: 0, callCount: 0 },
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-aim-bg-secondary w-full max-w-3xl rounded-[--radius-lg] shadow-2xl border border-aim-border flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-aim-border flex items-center justify-between flex-shrink-0">
          <h2 className="font-bold text-aim-text-primary">Usage Dashboard — Current Month</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={refresh}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-aim-bg-surface hover:bg-aim-bg-elevated text-aim-text-muted hover:text-aim-text-primary rounded-[--radius-sm] text-xs transition-colors border border-aim-border"
              title="Refresh stats"
            >
              <RefreshCw size={12} /> Refresh
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-aim-bg-surface hover:bg-aim-bg-elevated text-aim-text-muted hover:text-aim-text-primary rounded-[--radius-sm] text-xs transition-colors border border-aim-border"
            >
              <Download size={12} /> CSV
            </button>
            <button
              onClick={() => handleExport('json')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-aim-bg-surface hover:bg-aim-bg-elevated text-aim-text-muted hover:text-aim-text-primary rounded-[--radius-sm] text-xs transition-colors border border-aim-border"
            >
              <Download size={12} /> JSON
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-aim-bg-primary text-aim-text-muted border-b border-aim-border">
              <tr>
                <th className="text-left px-4 py-2 font-medium">Agent</th>
                <th className="text-right px-3 py-2 font-medium">Calls</th>
                <th className="text-right px-3 py-2 font-medium">Tokens In</th>
                <th className="text-right px-3 py-2 font-medium">Tokens Out</th>
                <th className="text-right px-3 py-2 font-medium">Cost</th>
                <th className="px-3 py-2 font-medium">Budget</th>
                <th className="px-3 py-2 font-medium">Throttle %</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => {
                const s = stats[agent.id] ?? { agentId: agent.id, inputTokens: 0, outputTokens: 0, totalTokens: 0, costUsd: 0, callCount: 0 };
                const budget = budgets[agent.id] ?? { monthlyLimitUsd: 0, throttleAtPct: 90 };
                return (
                  <tr key={agent.id} className="border-b border-aim-border-subtle hover:bg-aim-bg-surface transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-aim-text-primary">{agent.name}</div>
                      <div className="text-aim-text-muted text-[10px]">{agent.defaultModel}</div>
                    </td>
                    <td className="text-right px-3 py-2.5 text-aim-text-secondary">{s.callCount}</td>
                    <td className="text-right px-3 py-2.5 text-aim-text-secondary">{fmt(s.inputTokens)}</td>
                    <td className="text-right px-3 py-2.5 text-aim-text-secondary">{fmt(s.outputTokens)}</td>
                    <td className="text-right px-3 py-2.5 text-aim-green font-medium">{fmtCost(s.costUsd)}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        <span className="text-aim-text-muted">$</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={budget.monthlyLimitUsd || ''}
                          placeholder="—"
                          onChange={(e) => setBudget(agent.id, { monthlyLimitUsd: parseFloat(e.target.value) || 0 })}
                          className="w-16 bg-aim-bg-input border border-aim-border rounded-[--radius-sm] px-1.5 py-0.5 text-aim-text-primary text-xs focus:outline-none focus:border-aim-border-focus"
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="space-y-1">
                        <BudgetBar used={s.costUsd} limit={budget.monthlyLimitUsd} throttleAt={budget.throttleAtPct} />
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={budget.throttleAtPct}
                            onChange={(e) => setBudget(agent.id, { throttleAtPct: Math.min(100, Math.max(1, parseInt(e.target.value) || 90)) })}
                            className="w-12 bg-aim-bg-input border border-aim-border rounded-[--radius-sm] px-1.5 py-0.5 text-aim-text-primary text-xs focus:outline-none focus:border-aim-border-focus"
                          />
                          <span className="text-aim-text-muted">%</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Totals row */}
            <tfoot>
              <tr className="border-t-2 border-aim-border bg-aim-bg-primary">
                <td className="px-4 py-2.5 font-semibold text-aim-text-secondary">Total</td>
                <td className="text-right px-3 py-2.5 text-aim-text-secondary">{totals.callCount}</td>
                <td className="text-right px-3 py-2.5 text-aim-text-secondary">{fmt(totals.inputTokens)}</td>
                <td className="text-right px-3 py-2.5 text-aim-text-secondary">{fmt(totals.outputTokens)}</td>
                <td className="text-right px-3 py-2.5 text-aim-text-primary font-bold">{fmtCost(totals.costUsd)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>

          {agents.length === 0 && (
            <div className="p-8 text-center text-aim-text-muted text-sm">No agents configured.</div>
          )}
        </div>

        {/* Usage chart area */}
        {Object.keys(stats).length > 0 && (
          <div className="p-4 border-t border-aim-border flex-shrink-0">
            <p className="text-aim-text-muted text-[11px] mb-2 font-medium uppercase tracking-wider">Cost Distribution</p>
            <div className="flex gap-2 items-end h-16">
              {agents
                .filter((a) => stats[a.id]?.costUsd > 0)
                .map((agent) => {
                  const s = stats[agent.id];
                  const pct = totals.costUsd > 0 ? (s.costUsd / totals.costUsd) * 100 : 0;
                  return (
                    <div key={agent.id} className="flex flex-col items-center gap-1 flex-1 min-w-0" title={`${agent.name}: ${fmtCost(s.costUsd)}`}>
                      <span className="text-[10px] text-aim-text-muted truncate w-full text-center">{fmtCost(s.costUsd)}</span>
                      <div
                        className="w-full rounded-t bg-aim-accent opacity-80 hover:opacity-100 transition-opacity"
                        style={{ height: `${Math.max(pct, 4)}%`, minHeight: 4 }}
                      />
                      <span className="text-[10px] text-aim-text-muted truncate w-full text-center">{agent.name}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
