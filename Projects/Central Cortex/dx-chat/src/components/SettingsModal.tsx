import React, { useState } from 'react';
import { useConfigStore } from '../lib/ai/config';
import { useAgentStore } from '../lib/agents/store';
import type { SyncResult } from '../lib/agents/store';
import { X, RefreshCw, Zap } from 'lucide-react';

export const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { config, setConfig } = useConfigStore();
  const { syncAgentsFromPaperclip } = useAgentStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [syncReplaceAll, setSyncReplaceAll] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedName, setDetectedName] = useState<string | null>(null);

  const handleDetectCompany = async () => {
    const url = (config.paperclipUrl || 'http://127.0.0.1:3100').replace(/\/$/, '');
    setIsDetecting(true);
    setDetectedName(null);
    try {
      const res = await fetch(`${url}/api/companies`);
      if (!res.ok) throw new Error(`${res.status}`);
      const companies: Array<{ id: string; name: string; status: string; issuePrefix: string }> = await res.json();
      const active = companies.filter((c) => c.status === 'active');
      if (active.length === 0) throw new Error('No active workspace found');
      // Prefer the company with the most issues / most recent (first active)
      const pick = active[active.length - 1];
      setConfig({ paperclipCompanyId: pick.id });
      setDetectedName(`${pick.name} (${pick.issuePrefix})`);
    } catch (err) {
      setDetectedName(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
    setIsDetecting(false);
  };

  const handleSync = async () => {
    const url = config.paperclipUrl || 'http://127.0.0.1:3100';
    const companyId = config.paperclipCompanyId || '';
    if (!companyId) {
      setSyncResult({ added: 0, updated: 0, skipped: 0, error: 'Workspace ID required — click Detect first' });
      return;
    }
    setIsSyncing(true);
    setSyncResult(null);
    const result = await syncAgentsFromPaperclip(url, companyId, syncReplaceAll);
    setSyncResult(result);
    setIsSyncing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2d2d2d] w-[420px] max-h-[calc(100vh-2rem)] rounded-lg shadow-xl border border-[#444] flex flex-col">

        {/* Fixed header */}
        <div className="p-4 border-b border-[#444] flex justify-between items-center flex-shrink-0">
          <h2 className="font-bold text-[#e0e0e0]">Settings</h2>
          <button onClick={onClose} className="hover:bg-[#444] p-1 rounded text-[#888] hover:text-[#e0e0e0] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 p-4 space-y-5">

          {/* ── Your Profile ── */}
          <section>
            <p className="text-[11px] font-semibold text-[#888] mb-3 uppercase tracking-wider">Your Profile</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#999] mb-1">Your Name <span className="text-[#555]">(shown to all agents)</span></label>
                <input
                  type="text"
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm text-[#e0e0e0] placeholder:text-[#555] focus:outline-none focus:border-[#007acc] transition-colors"
                  value={config.userName || ''}
                  onChange={(e) => setConfig({ userName: e.target.value })}
                  placeholder="e.g. DX-1"
                />
              </div>
              <div>
                <label className="block text-xs text-[#999] mb-1">About You <span className="text-[#555]">(optional context for agents)</span></label>
                <textarea
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm text-[#e0e0e0] placeholder:text-[#555] focus:outline-none focus:border-[#007acc] resize-none h-16 transition-colors"
                  value={config.userContext || ''}
                  onChange={(e) => setConfig({ userContext: e.target.value })}
                  placeholder="e.g. I am the founder. I have final say on all decisions."
                />
              </div>
            </div>
          </section>

          <div className="border-t border-[#3a3a3a]" />

          {/* ── OpenClaw Sync ── */}
          <section>
            <p className="text-[11px] font-semibold text-[#888] mb-1 uppercase tracking-wider">OpenClaw Agent Sync</p>
            <p className="text-[11px] text-[#555] mb-3">Pull your workspace agents into the buddy list.</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#999] mb-1">Paperclip URL</label>
                <input
                  type="text"
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm text-[#e0e0e0] placeholder:text-[#555] focus:outline-none focus:border-[#007acc] transition-colors"
                  value={config.paperclipUrl || ''}
                  onChange={(e) => setConfig({ paperclipUrl: e.target.value })}
                  placeholder="http://127.0.0.1:3100"
                />
              </div>
              <div>
                <label className="block text-xs text-[#999] mb-1">
                  Workspace ID
                  <span className="text-[#555] ml-1 font-normal normal-case tracking-normal">(your Paperclip company)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm text-[#e0e0e0] placeholder:text-[#555] focus:outline-none focus:border-[#007acc] transition-colors font-mono text-[11px]"
                    value={config.paperclipCompanyId || ''}
                    onChange={(e) => setConfig({ paperclipCompanyId: e.target.value })}
                    placeholder="auto-detect or paste UUID"
                  />
                  <button
                    onClick={handleDetectCompany}
                    disabled={isDetecting}
                    className="flex items-center gap-1.5 bg-[#1a2a3a] hover:bg-[#1e3248] border border-[#2a4a6a] text-[#60a5fa] px-3 py-2 rounded text-xs font-medium transition-colors disabled:opacity-50 flex-shrink-0"
                    title="Auto-detect workspace from Paperclip URL"
                  >
                    <Zap size={12} className={isDetecting ? 'animate-pulse' : ''} />
                    {isDetecting ? '…' : 'Detect'}
                  </button>
                </div>
                {detectedName && (
                  <p className={`text-[11px] mt-1 ${detectedName.startsWith('Error') ? 'text-red-400' : 'text-green-400'}`}>
                    {detectedName.startsWith('Error') ? detectedName : `✓ ${detectedName}`}
                  </p>
                )}
              </div>
              <label className="flex items-center gap-2 text-xs text-[#888] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={syncReplaceAll}
                  onChange={(e) => setSyncReplaceAll(e.target.checked)}
                  className="accent-[#007acc]"
                />
                <span>Replace all existing agents <span className="text-[#555]">(removes defaults)</span></span>
              </label>
              <button
                onClick={handleSync}
                disabled={isSyncing}
                className="w-full flex items-center justify-center gap-2 bg-[#1a3a1a] hover:bg-[#1e4a1e] border border-[#2a5a2a] text-[#4ade80] px-3 py-2 rounded text-sm font-medium transition-colors disabled:opacity-50"
              >
                <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
                {isSyncing ? 'Syncing agents…' : 'Sync Agents from OpenClaw'}
              </button>
              {syncResult && (
                <p className={`text-[11px] ${syncResult.error ? 'text-red-400' : 'text-green-400'}`}>
                  {syncResult.error
                    ? `Error: ${syncResult.error}`
                    : `✓ ${syncResult.added} added · ${syncResult.updated} updated · ${syncResult.skipped} skipped`}
                </p>
              )}
            </div>
          </section>

          <div className="border-t border-[#3a3a3a]" />

          {/* ── API Keys ── */}
          <section>
            <p className="text-[11px] font-semibold text-[#888] mb-3 uppercase tracking-wider">API Keys</p>
            <div className="space-y-3">
              {[
                { label: 'Anthropic', key: 'anthropicKey' as const, placeholder: 'sk-ant-…' },
                { label: 'OpenAI', key: 'openaiKey' as const, placeholder: 'sk-…' },
                { label: 'Google AI', key: 'googleKey' as const, placeholder: 'AIza…' },
                { label: 'xAI (Grok)', key: 'xaiKey' as const, placeholder: 'xai-…' },
                { label: 'OpenRouter', key: 'openRouterKey' as const, placeholder: 'sk-or-…' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs text-[#999] mb-1">{label}</label>
                  <input
                    type="password"
                    className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm text-[#e0e0e0] placeholder:text-[#555] focus:outline-none focus:border-[#007acc] transition-colors"
                    value={config[key] || ''}
                    onChange={(e) => setConfig({ [key]: e.target.value })}
                    placeholder={placeholder}
                  />
                </div>
              ))}
              <p className="text-[11px] text-[#555] pt-1">
                Keys save to browser local storage and never leave your device.
              </p>
            </div>
          </section>

        </div>

        {/* Fixed footer */}
        <div className="p-3 border-t border-[#444] bg-[#252526] rounded-b-lg flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="bg-[#007acc] hover:bg-[#0062a3] px-4 py-2 rounded text-sm font-medium transition-colors text-white"
          >
            Save & Close
          </button>
        </div>

      </div>
    </div>
  );
};
