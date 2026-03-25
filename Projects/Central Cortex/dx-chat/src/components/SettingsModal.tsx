import React, { useState } from 'react';
import { useConfigStore } from '../lib/ai/config';
import { useAgentStore } from '../lib/agents/store';
import type { SyncResult } from '../lib/agents/store';
import { X, RefreshCw } from 'lucide-react';

export const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { config, setConfig } = useConfigStore();
  const { syncAgentsFromPaperclip } = useAgentStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const [syncReplaceAll, setSyncReplaceAll] = useState(false);

  const handleSync = async () => {
    const url = config.paperclipUrl || 'http://127.0.0.1:3100';
    const companyId = config.paperclipCompanyId || '';
    if (!companyId) { setSyncResult({ added: 0, updated: 0, skipped: 0, error: 'Company ID required' }); return; }
    setIsSyncing(true);
    setSyncResult(null);
    const result = await syncAgentsFromPaperclip(url, companyId, syncReplaceAll);
    setSyncResult(result);
    setIsSyncing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#2d2d2d] w-96 rounded-lg shadow-xl border border-[#444]">
        <div className="p-4 border-b border-[#444] flex justify-between items-center">
          <h2 className="font-bold">AI Provider Settings</h2>
          <button onClick={onClose} className="hover:bg-[#444] p-1 rounded">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 space-y-4">

          {/* User Profile */}
          <div className="pb-3 border-b border-[#444]">
            <p className="text-xs font-semibold text-[#aaa] mb-3 uppercase tracking-wide">Your Profile</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#888] mb-1">Your Name <span className="text-[#555]">(shown to all agents)</span></label>
                <input
                  type="text"
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                  value={config.userName || ''}
                  onChange={(e) => setConfig({ userName: e.target.value })}
                  placeholder="e.g. Max"
                />
              </div>
              <div>
                <label className="block text-xs text-[#888] mb-1">About You <span className="text-[#555]">(optional context for agents)</span></label>
                <textarea
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc] resize-none h-16"
                  value={config.userContext || ''}
                  onChange={(e) => setConfig({ userContext: e.target.value })}
                  placeholder="e.g. I am the founder and CEO. I have final say on all decisions."
                />
              </div>
            </div>
          </div>

          {/* OpenClaw / Paperclip Sync */}
          <div className="pb-3 border-b border-[#444]">
            <p className="text-xs font-semibold text-[#aaa] mb-3 uppercase tracking-wide">OpenClaw Agent Sync</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#888] mb-1">Paperclip URL <span className="text-[#555]">(default: http://127.0.0.1:3100)</span></label>
                <input
                  type="text"
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                  value={config.paperclipUrl || ''}
                  onChange={(e) => setConfig({ paperclipUrl: e.target.value })}
                  placeholder="http://127.0.0.1:3100"
                />
              </div>
              <div>
                <label className="block text-xs text-[#888] mb-1">Company ID</label>
                <input
                  type="text"
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                  value={config.paperclipCompanyId || ''}
                  onChange={(e) => setConfig({ paperclipCompanyId: e.target.value })}
                  placeholder="3b28e38d-dd9e-..."
                />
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
                <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
                {isSyncing ? 'Syncing agents…' : 'Sync Agents from OpenClaw'}
              </button>
              {syncResult && (
                <p className={`text-xs ${syncResult.error ? 'text-red-400' : 'text-green-400'}`}>
                  {syncResult.error
                    ? `Error: ${syncResult.error}`
                    : `Done — ${syncResult.added} added, ${syncResult.updated} updated, ${syncResult.skipped} skipped`}
                </p>
              )}
            </div>
          </div>

          <p className="text-xs font-semibold text-[#aaa] uppercase tracking-wide">API Keys</p>
          <div>
            <label className="block text-xs text-[#888] mb-1">Google AI API Key</label>
            <input
              type="password"
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
              value={config.googleKey || ''}
              onChange={(e) => setConfig({ googleKey: e.target.value })}
              placeholder="AIza..."
            />
          </div>
          <div>
            <label className="block text-xs text-[#888] mb-1">Anthropic API Key</label>
            <input
              type="password"
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
              value={config.anthropicKey || ''}
              onChange={(e) => setConfig({ anthropicKey: e.target.value })}
              placeholder="sk-ant-..."
            />
          </div>
          <div>
            <label className="block text-xs text-[#888] mb-1">OpenAI API Key</label>
            <input
              type="password"
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
              value={config.openaiKey || ''}
              onChange={(e) => setConfig({ openaiKey: e.target.value })}
              placeholder="sk-..."
            />
          </div>
          <div>
            <label className="block text-xs text-[#888] mb-1">xAI API Key (Grok models)</label>
            <input
              type="password"
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
              value={config.xaiKey || ''}
              onChange={(e) => setConfig({ xaiKey: e.target.value })}
              placeholder="xai-..."
            />
          </div>
          <div>
            <label className="block text-xs text-[#888] mb-1">OpenRouter API Key (Optional)</label>
            <input
              type="password"
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
              value={config.openRouterKey || ''}
              onChange={(e) => setConfig({ openRouterKey: e.target.value })}
              placeholder="sk-or-..."
            />
          </div>
          <p className="text-[11px] text-[#666] pt-1">
            Keys save automatically to your browser&apos;s local storage (<code className="text-[#888]">ai-config-storage</code>). They never leave your device.
          </p>
        </div>
        <div className="p-4 bg-[#252526] rounded-b-lg flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#007acc] hover:bg-[#0062a3] px-4 py-2 rounded text-sm font-medium transition-colors"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
