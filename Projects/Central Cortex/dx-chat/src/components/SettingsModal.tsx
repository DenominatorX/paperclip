import React from 'react';
import { useConfigStore } from '../lib/ai/config';
import { X } from 'lucide-react';

export const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { config, setConfig } = useConfigStore();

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
