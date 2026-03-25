/**
 * GroupChatModal — select 2+ agents to start a group room
 */

import React, { useState } from 'react';
import { X, Users, Check } from 'lucide-react';
import type { AgentProfile } from '../lib/agents/store';
import { Avatar } from '../lib/design-system';

interface Props {
  isOpen: boolean;
  agents: AgentProfile[];
  onClose: () => void;
  onCreate: (agentIds: string[]) => void;
}

export const GroupChatModal: React.FC<Props> = ({ isOpen, agents, onClose, onCreate }) => {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCreate = () => {
    if (selected.size < 2) return;
    onCreate(Array.from(selected));
    setSelected(new Set());
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-aim-bg-secondary border border-aim-border rounded-[--radius-lg] w-80 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-aim-border">
          <div className="flex items-center gap-2">
            <Users size={15} className="text-aim-accent" />
            <span className="font-semibold text-[length:--font-size-sm] text-aim-text-primary">New Group Chat</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-aim-bg-surface text-aim-text-muted hover:text-aim-text-primary transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Agent list */}
        <div className="overflow-y-auto max-h-72 py-1">
          {agents.map((agent) => {
            const isSelected = selected.has(agent.id);
            return (
              <button
                key={agent.id}
                onClick={() => toggle(agent.id)}
                className={`w-full flex items-center gap-3 px-4 py-2 hover:bg-aim-bg-surface transition-colors ${
                  isSelected ? 'bg-aim-accent-subtle' : ''
                }`}
              >
                <Avatar src={agent.avatar} alt={agent.name} size="sm" status={agent.status} />
                <div className="flex-1 text-left min-w-0">
                  <div className="text-[length:--font-size-xs] font-medium text-aim-text-primary truncate">{agent.name}</div>
                  <div className="text-[10px] text-aim-text-muted truncate">{agent.role}</div>
                </div>
                {isSelected && <Check size={14} className="text-aim-accent shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-aim-border flex items-center justify-between">
          <span className="text-[length:--font-size-xs] text-aim-text-muted">
            {selected.size === 0
              ? 'Select 2 or more agents'
              : `${selected.size} agent${selected.size !== 1 ? 's' : ''} selected`}
          </span>
          <button
            onClick={handleCreate}
            disabled={selected.size < 2}
            className="px-3 py-1.5 bg-aim-accent hover:bg-aim-accent-hover text-aim-text-inverse text-[length:--font-size-xs] font-medium rounded-[--radius-md] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Start Chat
          </button>
        </div>
      </div>
    </div>
  );
};
