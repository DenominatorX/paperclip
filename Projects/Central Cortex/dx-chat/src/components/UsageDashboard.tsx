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
  if (!limit) return <span className="text-[10px] text-[#666]">No limit</span>;
  const pct = Math.min((used / limit) * 100, 100);
  const throttlePct = Math.min(throttleAt, 100);
  const color = pct >= throttleAt ? '#ef4444' : pct >= throttleAt * 0.75 ? '#f59e0b' : '#22c55e';
  return (
    <div className="flex items-center gap-1.5 min-w-[100px]">
      <div className="relative flex-1 h-2 bg-[#3a3a3a] rounded-full overflow-hidden">
        <div className="absolute h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
        {/* Throttle marker */}
        <div className="absolute top-0 bottom-0 w-px bg-[#888]" style={{ left: `${throttlePct}%` }} />
      </div>
      <span className="text-[10px] text-[#aaa] whitespace-nowrap">{pct.toFixed(0)}%</span>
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
      <div className="bg-[#1e1e1e] w-full max-w-3xl rounded-lg shadow-2xl border border-[#333] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-[#333] flex items-center justify-between flex-shrink-0">
          <h2 className="font-bold text-white">Usage Dashboard — Current Month</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={refresh}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#2a2a2a] hover:bg-[#333] text-[#aaa] hover:text-white rounded text-xs transition-colors"
              title="Refresh stats"
            >
              <RefreshCw size={12} /> Refresh
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#2a2a2a] hover:bg-[#333] text-[#aaa] hover:text-white rounded text-xs transition-colors"
            >
              <Download size={12} /> CSV
            </button>
            <button
              onClick={() => handleExport('json')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#2a2a2a] hover:bg-[#333] text-[#aaa] hover:text-white rounded text-xs transition-colors"
            >
              <Download size={12} /> JSON
            </button>
            <button onClick={onClose} className="p-1.5 hover:bg-[#333] rounded text-[#888] hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-[#252525] text-[#888] border-b border-[#333]">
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
                  <tr key={agent.id} className="border-b border-[#2a2a2a] hover:bg-[#252525] transition-colors">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-white">{agent.name}</div>
                      <div className="text-[#666] text-[10px]">{agent.defaultModel}</div>
                    </td>
                    <td className="text-right px-3 py-2.5 text-[#ccc]">{s.callCount}</td>
                    <td className="text-right px-3 py-2.5 text-[#ccc]">{fmt(s.inputTokens)}</td>
                    <td className="text-right px-3 py-2.5 text-[#ccc]">{fmt(s.outputTokens)}</td>
                    <td className="text-right px-3 py-2.5 text-[#22c55e] font-medium">{fmtCost(s.costUsd)}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        <span className="text-[#888]">$</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={budget.monthlyLimitUsd || ''}
                          placeholder="—"
                          onChange={(e) => setBudget(agent.id, { monthlyLimitUsd: parseFloat(e.target.value) || 0 })}
                          className="w-16 bg-[#2a2a2a] border border-[#3a3a3a] rounded px-1.5 py-0.5 text-white text-xs focus:outline-none focus:border-[#555]"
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
                            className="w-12 bg-[#2a2a2a] border border-[#3a3a3a] rounded px-1.5 py-0.5 text-white text-xs focus:outline-none focus:border-[#555]"
                          />
                          <span className="text-[#666]">%</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Totals row */}
            <tfoot>
              <tr className="border-t-2 border-[#444] bg-[#252525]">
                <td className="px-4 py-2.5 font-semibold text-[#aaa]">Total</td>
                <td className="text-right px-3 py-2.5 text-[#aaa]">{totals.callCount}</td>
                <td className="text-right px-3 py-2.5 text-[#aaa]">{fmt(totals.inputTokens)}</td>
                <td className="text-right px-3 py-2.5 text-[#aaa]">{fmt(totals.outputTokens)}</td>
                <td className="text-right px-3 py-2.5 text-white font-bold">{fmtCost(totals.costUsd)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>

          {agents.length === 0 && (
            <div className="p-8 text-center text-[#555] text-sm">No agents configured.</div>
          )}
        </div>

        {/* Usage chart area */}
        {Object.keys(stats).length > 0 && (
          <div className="p-4 border-t border-[#333] flex-shrink-0">
            <p className="text-[#666] text-[11px] mb-2 font-medium uppercase tracking-wider">Cost Distribution</p>
            <div className="flex gap-2 items-end h-16">
              {agents
                .filter((a) => stats[a.id]?.costUsd > 0)
                .map((agent) => {
                  const s = stats[agent.id];
                  const pct = totals.costUsd > 0 ? (s.costUsd / totals.costUsd) * 100 : 0;
                  return (
                    <div key={agent.id} className="flex flex-col items-center gap-1 flex-1 min-w-0" title={`${agent.name}: ${fmtCost(s.costUsd)}`}>
                      <span className="text-[10px] text-[#888] truncate w-full text-center">{fmtCost(s.costUsd)}</span>
                      <div
                        className="w-full rounded-t bg-[#3b82f6] opacity-80 hover:opacity-100 transition-opacity"
                        style={{ height: `${Math.max(pct, 4)}%`, minHeight: 4 }}
                      />
                      <span className="text-[10px] text-[#666] truncate w-full text-center">{agent.name}</span>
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
