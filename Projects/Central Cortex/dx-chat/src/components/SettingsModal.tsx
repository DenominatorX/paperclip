import React, { useState } from 'react';
import { useConfigStore } from '../lib/ai/config';
import { useAgentStore } from '../lib/agents/store';
import type { SyncResult } from '../lib/agents/store';
import { pushToCloud, pullFromCloud } from '../lib/sync/service';
import { X, RefreshCw, Zap, Cloud } from 'lucide-react';

export const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { config, setConfig } = useConfigStore();
  const { syncAgentsFromPaperclip } = useAgentStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [syncReplaceAll, setSyncReplaceAll] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectedName, setDetectedName] = useState<string | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [cloudSyncResult, setCloudSyncResult] = useState<string | null>(null);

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
      <div className="bg-aim-bg-secondary w-[420px] max-h-[calc(100vh-2rem)] rounded-[--radius-lg] shadow-xl border border-aim-border flex flex-col">

        {/* Fixed header */}
        <div className="p-4 border-b border-aim-border flex justify-between items-center flex-shrink-0">
          <h2 className="font-bold text-aim-text-primary">Settings</h2>
          <button onClick={onClose} className="hover:bg-aim-bg-surface p-1 rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 p-4 space-y-5">

          {/* ── Your Profile ── */}
          <section>
            <p className="text-[11px] font-semibold text-aim-text-muted mb-3 uppercase tracking-wider">Your Profile</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-aim-text-muted mb-1">Your Name <span className="text-aim-text-muted opacity-60">(shown to all agents)</span></label>
                <input
                  type="text"
                  className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors"
                  value={config.userName || ''}
                  onChange={(e) => setConfig({ userName: e.target.value })}
                  placeholder="e.g. DX-1"
                />
              </div>
              <div>
                <label className="block text-xs text-aim-text-muted mb-1">About You <span className="text-aim-text-muted opacity-60">(optional context for agents)</span></label>
                <textarea
                  className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus resize-none h-16 transition-colors"
                  value={config.userContext || ''}
                  onChange={(e) => setConfig({ userContext: e.target.value })}
                  placeholder="e.g. I am the founder. I have final say on all decisions."
                />
              </div>
            </div>
          </section>

          <div className="border-t border-aim-border-subtle" />

          {/* ── OpenClaw Sync ── */}
          <section>
            <p className="text-[11px] font-semibold text-aim-text-muted mb-1 uppercase tracking-wider">OpenClaw Agent Sync</p>
            <p className="text-[11px] text-aim-text-muted opacity-60 mb-3">Pull your workspace agents into the buddy list.</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-aim-text-muted mb-1">Paperclip URL</label>
                <input
                  type="text"
                  className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors"
                  value={config.paperclipUrl || ''}
                  onChange={(e) => setConfig({ paperclipUrl: e.target.value })}
                  placeholder="http://127.0.0.1:3100"
                />
              </div>
              <div>
                <label className="block text-xs text-aim-text-muted mb-1">
                  Agent API Key
                  <span className="text-aim-text-muted opacity-60 ml-1 font-normal normal-case tracking-normal">(for Paperclip tool calls from chat)</span>
                </label>
                <input
                  type="password"
                  className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors"
                  value={config.paperclipApiKey || ''}
                  onChange={(e) => setConfig({ paperclipApiKey: e.target.value })}
                  placeholder="pk-…"
                />
              </div>
              <div>
                <label className="block text-xs text-aim-text-muted mb-1">
                  Workspace ID
                  <span className="text-aim-text-muted opacity-60 ml-1 font-normal normal-case tracking-normal">(your Paperclip company)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors font-mono text-[11px]"
                    value={config.paperclipCompanyId || ''}
                    onChange={(e) => setConfig({ paperclipCompanyId: e.target.value })}
                    placeholder="auto-detect or paste UUID"
                  />
                  <button
                    onClick={handleDetectCompany}
                    disabled={isDetecting}
                    className="flex items-center gap-1.5 bg-aim-accent-subtle hover:bg-aim-accent/20 border border-aim-accent/40 text-aim-accent px-3 py-2 rounded-[--radius-md] text-xs font-medium transition-colors disabled:opacity-50 flex-shrink-0"
                    title="Auto-detect workspace from Paperclip URL"
                  >
                    <Zap size={12} className={isDetecting ? 'animate-pulse' : ''} />
                    {isDetecting ? '…' : 'Detect'}
                  </button>
                </div>
                {detectedName && (
                  <p className={`text-[11px] mt-1 ${detectedName.startsWith('Error') ? 'text-aim-red' : 'text-aim-green'}`}>
                    {detectedName.startsWith('Error') ? detectedName : `✓ ${detectedName}`}
                  </p>
                )}
              </div>
              <label className="flex items-center gap-2 text-xs text-aim-text-muted cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={syncReplaceAll}
                  onChange={(e) => setSyncReplaceAll(e.target.checked)}
                  className="accent-[var(--color-aim-accent)]"
                />
                <span>Replace all existing agents <span className="text-aim-text-muted opacity-60">(removes defaults)</span></span>
              </label>
              <button
                onClick={handleSync}
                disabled={isSyncing}
                className="w-full flex items-center justify-center gap-2 bg-aim-green/10 hover:bg-aim-green/20 border border-aim-green/30 text-aim-green px-3 py-2 rounded-[--radius-md] text-sm font-medium transition-colors disabled:opacity-50"
              >
                <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
                {isSyncing ? 'Syncing agents…' : 'Sync Agents from OpenClaw'}
              </button>
              {syncResult && (
                <p className={`text-[11px] ${syncResult.error ? 'text-aim-red' : 'text-aim-green'}`}>
                  {syncResult.error
                    ? `Error: ${syncResult.error}`
                    : `✓ ${syncResult.added} added · ${syncResult.updated} updated · ${syncResult.skipped} skipped`}
                </p>
              )}
            </div>
          </section>

          <div className="border-t border-aim-border-subtle" />

          {/* ── Cloud Sync ── */}
          <section>
            <p className="text-[11px] font-semibold text-aim-text-muted mb-1 uppercase tracking-wider">Cloud Sync</p>
            <p className="text-[11px] text-aim-text-muted opacity-60 mb-3">Store conversations in Cloudflare D1 for cross-device access.</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-aim-text-muted mb-1">Worker URL</label>
                <input
                  type="text"
                  className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors"
                  value={config.cloudflareWorkerUrl || ''}
                  onChange={(e) => setConfig({ cloudflareWorkerUrl: e.target.value })}
                  placeholder="https://dx-chat-sync.your-subdomain.workers.dev"
                />
              </div>
              <div>
                <label className="block text-xs text-aim-text-muted mb-1">Sync Token</label>
                <input
                  type="password"
                  className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors"
                  value={config.cloudflareWorkerToken || ''}
                  onChange={(e) => setConfig({ cloudflareWorkerToken: e.target.value })}
                  placeholder="your-sync-token"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    const url = config.cloudflareWorkerUrl?.trim();
                    const token = config.cloudflareWorkerToken?.trim();
                    if (!url || !token) { setCloudSyncResult('Error: Worker URL and token required'); return; }
                    setIsSyncingCloud(true);
                    setCloudSyncResult(null);
                    try {
                      await pushToCloud(url, token);
                      setCloudSyncResult('✓ Pushed local changes');
                    } catch (err) {
                      setCloudSyncResult(`Error: ${err instanceof Error ? err.message : String(err)}`);
                    }
                    setIsSyncingCloud(false);
                  }}
                  disabled={isSyncingCloud}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-aim-accent-subtle hover:bg-aim-accent/20 border border-aim-accent/40 text-aim-accent px-3 py-2 rounded-[--radius-md] text-xs font-medium transition-colors disabled:opacity-50"
                >
                  <Cloud size={12} className={isSyncingCloud ? 'animate-pulse' : ''} />
                  Push
                </button>
                <button
                  onClick={async () => {
                    const url = config.cloudflareWorkerUrl?.trim();
                    const token = config.cloudflareWorkerToken?.trim();
                    if (!url || !token) { setCloudSyncResult('Error: Worker URL and token required'); return; }
                    setIsSyncingCloud(true);
                    setCloudSyncResult(null);
                    try {
                      const result = await pullFromCloud(url, token);
                      setCloudSyncResult(`✓ Pulled ${result.threads} threads, ${result.messages} messages`);
                    } catch (err) {
                      setCloudSyncResult(`Error: ${err instanceof Error ? err.message : String(err)}`);
                    }
                    setIsSyncingCloud(false);
                  }}
                  disabled={isSyncingCloud}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-aim-green/10 hover:bg-aim-green/20 border border-aim-green/30 text-aim-green px-3 py-2 rounded-[--radius-md] text-xs font-medium transition-colors disabled:opacity-50"
                >
                  <RefreshCw size={12} className={isSyncingCloud ? 'animate-spin' : ''} />
                  Pull
                </button>
              </div>
              {cloudSyncResult && (
                <p className={`text-[11px] ${cloudSyncResult.startsWith('Error') ? 'text-aim-red' : 'text-aim-green'}`}>
                  {cloudSyncResult}
                </p>
              )}
              <p className="text-[11px] text-aim-text-muted opacity-60">
                Only encrypted content is sent. Deploy the Worker from <code className="font-mono">cloudflare/sync-worker/</code> first.
              </p>
            </div>
          </section>

          <div className="border-t border-aim-border-subtle" />

          {/* ── API Keys ── */}
          <section>
            <p className="text-[11px] font-semibold text-aim-text-muted mb-3 uppercase tracking-wider">API Keys</p>
            <div className="space-y-3">
              {[
                { label: 'Anthropic', key: 'anthropicKey' as const, placeholder: 'sk-ant-…' },
                { label: 'OpenAI', key: 'openaiKey' as const, placeholder: 'sk-…' },
                { label: 'Google AI', key: 'googleKey' as const, placeholder: 'AIza…' },
                { label: 'xAI (Grok)', key: 'xaiKey' as const, placeholder: 'xai-…' },
                { label: 'OpenRouter', key: 'openRouterKey' as const, placeholder: 'sk-or-…' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs text-aim-text-muted mb-1">{label}</label>
                  <input
                    type="password"
                    className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] px-3 py-2 text-sm text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors"
                    value={config[key] || ''}
                    onChange={(e) => setConfig({ [key]: e.target.value })}
                    placeholder={placeholder}
                  />
                </div>
              ))}
              <p className="text-[11px] text-aim-text-muted opacity-60 pt-1">
                Keys save to browser local storage and never leave your device.
              </p>
            </div>
          </section>

        </div>

        {/* Fixed footer */}
        <div className="p-3 border-t border-aim-border bg-aim-bg-tertiary/20 rounded-b-[--radius-lg] flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="bg-aim-accent hover:bg-aim-accent-hover px-4 py-2 rounded-[--radius-md] text-sm font-medium transition-colors text-aim-text-inverse"
          >
            Save & Close
          </button>
        </div>

      </div>
    </div>
  );
};
