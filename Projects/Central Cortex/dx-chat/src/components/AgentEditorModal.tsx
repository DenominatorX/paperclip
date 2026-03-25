import React, { useState, useEffect } from 'react';
import { type AgentProfile, useAgentStore } from '../lib/agents/store';
import { X, Save, Trash2, Bot, Brain } from 'lucide-react';
import { listMemories, clearAgentMemories, deleteMemory, type AgentMemory } from '../lib/memory/store';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  agentId: string | null;
}

interface FormState extends Omit<AgentProfile, 'id'> {
  personalityString: string;
}

type Tab = 'profile' | 'memory';

export const AgentEditorModal: React.FC<Props> = ({ isOpen, onClose, agentId }) => {
  const { agents, updateAgent, addAgent, deleteAgent } = useAgentStore();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [memories, setMemories] = useState<AgentMemory[]>([]);
  const [formData, setFormData] = useState<FormState>({
    name: '',
    role: '',
    soul: '',
    personality: [],
    defaultModel: '',
    systemPrompt: '',
    status: 'online',
    personalityString: '',
    avatar: '',
    modelParams: {
      temperature: 0.7,
      topP: 0.95,
      maxTokens: 2048,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('profile');
    if (agentId) {
      const agent = agents.find(a => a.id === agentId);
      if (agent) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormData({
          ...agent,
          personalityString: agent.personality.join(', '),
          modelParams: agent.modelParams || {
            temperature: 0.7,
            topP: 0.95,
            maxTokens: 2048,
          },
        });
      }
      listMemories(agentId).then(setMemories).catch(() => setMemories([]));
    } else {
      setFormData({
        name: 'New Agent',
        role: 'Assistant',
        soul: '',
        personality: [],
        defaultModel: 'gemini-1.5-pro',
        systemPrompt: 'You are a helpful AI assistant.',
        status: 'online',
        personalityString: 'helpful, concise',
        avatar: '',
        modelParams: {
          temperature: 0.7,
          topP: 0.95,
          maxTokens: 2048,
        },
      });
      setMemories([]);
    }
  }, [agentId, agents, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const personality = formData.personalityString
      ? formData.personalityString.split(',').map(s => s.trim())
      : [];
    
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { personalityString: _, ...finalData } = formData;
    const savePayload = { ...finalData, personality };

    if (agentId) {
      updateAgent(agentId, savePayload);
    } else {
      addAgent(savePayload);
    }
    onClose();
  };

  const handleDelete = () => {
    if (agentId && confirm('Are you sure you want to delete this agent?')) {
      deleteAgent(agentId);
      onClose();
    }
  };

  const handleClearMemories = async () => {
    if (!agentId) return;
    if (!confirm(`Clear all ${memories.length} memories for this agent? This cannot be undone.`)) return;
    await clearAgentMemories(agentId);
    setMemories([]);
  };

  const handleDeleteMemory = async (id: string) => {
    await deleteMemory(id);
    setMemories(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#2d2d2d] w-[600px] rounded-lg shadow-xl border border-[#444] flex flex-col max-h-[95vh]">
        <div className="p-4 border-b border-[#444] flex justify-between items-center">
          <h2 className="font-bold">{agentId ? 'Edit Agent Profile' : 'Create New Agent'}</h2>
          <button onClick={onClose} className="hover:bg-[#444] p-1 rounded">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#444]">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'profile' ? 'text-[#007acc] border-b-2 border-[#007acc]' : 'text-[#888] hover:text-white'}`}
          >
            Profile
          </button>
          {agentId && (
            <button
              onClick={() => setActiveTab('memory')}
              className={`px-4 py-2 text-sm font-medium flex items-center gap-1.5 transition-colors ${activeTab === 'memory' ? 'text-[#007acc] border-b-2 border-[#007acc]' : 'text-[#888] hover:text-white'}`}
            >
              <Brain size={14} />
              Memory
              {memories.length > 0 && (
                <span className="bg-[#007acc]/20 text-[#007acc] text-xs px-1.5 py-0.5 rounded-full">{memories.length}</span>
              )}
            </button>
          )}
        </div>

        {/* Memory Tab */}
        {activeTab === 'memory' && agentId && (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm text-[#888]">
                {memories.length === 0 ? 'No memories yet.' : `${memories.length} memories stored`}
              </div>
              {memories.length > 0 && (
                <button
                  onClick={handleClearMemories}
                  className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2 py-1 rounded transition-colors"
                >
                  <Trash2 size={12} /> Clear All
                </button>
              )}
            </div>

            {memories.length === 0 ? (
              <div className="text-center py-8 text-[#555]">
                <Brain size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Memories are created automatically after each conversation.</p>
                <p className="text-xs mt-1">Requires a Google or OpenAI API key for embeddings.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {memories.map(m => (
                  <div key={m.id} className="group bg-[#3c3c3c] rounded p-3 relative">
                    <p className="text-xs text-[#ccc] whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-[#555]">
                        {new Date(m.createdAt).toLocaleString()}
                      </span>
                      <button
                        onClick={() => handleDeleteMemory(m.id)}
                        className="opacity-0 group-hover:opacity-100 text-[#555] hover:text-red-400 transition-all"
                        title="Delete memory"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex gap-4">
            <div className="w-24 h-24 bg-[#3c3c3c] rounded-full flex-shrink-0 flex items-center justify-center border-2 border-[#555] overflow-hidden">
              {formData.avatar ? (
                <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <Bot size={40} className="text-[#666]" />
              )}
            </div>
            <div className="flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#888] mb-1">Name</label>
                  <input
                    className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#888] mb-1">Role / Title</label>
                  <input
                    className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. Senior Researcher"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#888] mb-1">Avatar URL</label>
                <input
                  className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                  value={formData.avatar || ''}
                  onChange={e => setFormData({ ...formData, avatar: e.target.value })}
                  placeholder="https://example.com/avatar.png"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#888] mb-1">Soul / Backstory</label>
            <textarea
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc] h-20 resize-none"
              value={formData.soul}
              onChange={e => setFormData({ ...formData, soul: e.target.value })}
              placeholder="Who is this agent? What is their origin?"
            />
          </div>

          <div>
            <label className="block text-xs text-[#888] mb-1">Personality Traits (comma-separated)</label>
            <input
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
              value={formData.personalityString}
              onChange={e => setFormData({ ...formData, personalityString: e.target.value })}
              placeholder="analytical, sarcastic, supportive"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#888] mb-1">Primary Model</label>
              <input
                className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                value={formData.defaultModel}
                onChange={e => setFormData({ ...formData, defaultModel: e.target.value })}
                placeholder="gemini-1.5-pro"
              />
            </div>
            <div>
              <label className="block text-xs text-[#888] mb-1">Fallback Model</label>
              <input
                className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc]"
                value={formData.fallbackModel || ''}
                onChange={e => setFormData({ ...formData, fallbackModel: e.target.value })}
                placeholder="gemini-1.5-flash"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[#444] pt-4">
            <div>
              <label className="block text-xs text-[#888] mb-1">Temperature ({formData.modelParams?.temperature})</label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                className="w-full h-1.5 bg-[#3c3c3c] rounded-lg appearance-none cursor-pointer accent-[#007acc]"
                value={formData.modelParams?.temperature ?? 0.7}
                onChange={e => setFormData({ ...formData, modelParams: { ...formData.modelParams, temperature: parseFloat(e.target.value) } })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#888] mb-1">Top P ({formData.modelParams?.topP})</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                className="w-full h-1.5 bg-[#3c3c3c] rounded-lg appearance-none cursor-pointer accent-[#007acc]"
                value={formData.modelParams?.topP ?? 0.95}
                onChange={e => setFormData({ ...formData, modelParams: { ...formData.modelParams, topP: parseFloat(e.target.value) } })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#888] mb-1">Max Tokens ({formData.modelParams?.maxTokens})</label>
              <input
                type="number"
                className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-1 text-sm focus:outline-none focus:border-[#007acc]"
                value={formData.modelParams?.maxTokens ?? 2048}
                onChange={e => setFormData({ ...formData, modelParams: { ...formData.modelParams, maxTokens: parseInt(e.target.value) } })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#888] mb-1">System Prompt</label>
            <textarea
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc] h-24 resize-none font-mono"
              value={formData.systemPrompt}
              onChange={e => setFormData({ ...formData, systemPrompt: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs text-[#888] mb-1">Custom Instructions (Optional)</label>
            <textarea
              className="w-full bg-[#3c3c3c] border border-[#555] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#007acc] h-20 resize-none"
              value={formData.customInstructions || ''}
              onChange={e => setFormData({ ...formData, customInstructions: e.target.value })}
            />
          </div>
        </div>
        )}

        <div className="p-4 bg-[#252526] rounded-b-lg flex justify-between">
          <div>
            {agentId && (
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 text-red-500 hover:bg-red-500/10 px-3 py-2 rounded text-sm font-medium transition-colors"
              >
                <Trash2 size={16} /> Delete
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded text-sm font-medium hover:bg-[#333] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 bg-[#007acc] hover:bg-[#0062a3] px-4 py-2 rounded text-sm font-medium transition-colors"
            >
              <Save size={16} /> Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
