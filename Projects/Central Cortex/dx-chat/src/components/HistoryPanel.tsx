import React, { useState } from 'react';
import { X, MessageSquare, Users, Trash2, Archive, ArchiveRestore } from 'lucide-react';
import type { ChatThread } from '../lib/messages/store';
import type { AgentProfile as Agent } from '../lib/agents/store';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  threads: ChatThread[];
  archivedThreads: ChatThread[];
  activeAgent: Agent | undefined;
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onArchiveThread: (id: string) => void;
  onDeleteThread: (id: string) => void;
  onLoadArchived: () => void;
}

export const HistoryPanel: React.FC<Props> = ({
  isOpen,
  onClose,
  threads,
  archivedThreads,
  activeAgent,
  activeThreadId,
  onSelectThread,
  onArchiveThread,
  onDeleteThread,
  onLoadArchived,
}) => {
  const [showArchived, setShowArchived] = useState(false);

  if (!isOpen) return null;

  const filterForAgent = (list: ChatThread[]) =>
    list
      .filter((t) => {
        if (!activeAgent) return false;
        if (t.agentIds && t.agentIds.length > 0) return t.agentIds.includes(activeAgent.id);
        return t.agentId === activeAgent.id;
      })
      .sort((a, b) => b.createdAt - a.createdAt);

  const agentThreads = filterForAgent(threads);
  const agentArchived = filterForAgent(archivedThreads);

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
    if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return d.toLocaleDateString([], { weekday: 'short' });
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const handleToggleArchived = () => {
    if (!showArchived) onLoadArchived();
    setShowArchived((v) => !v);
  };

  const ThreadItem = ({
    t,
    isArchived = false,
  }: {
    t: ChatThread;
    isArchived?: boolean;
  }) => {
    const isGroup = t.agentIds && t.agentIds.length > 0;
    return (
      <li key={t.id} className="group relative">
        <button
          onClick={() => { onSelectThread(t.id); onClose(); }}
          className={`w-full text-left px-4 py-2.5 hover:bg-aim-bg-surface transition-colors flex items-start gap-2 pr-16 ${
            t.id === activeThreadId ? 'bg-aim-accent/10 border-l-2 border-aim-accent' : ''
          }`}
        >
          {isGroup ? (
            <Users size={13} className="text-aim-accent mt-0.5 shrink-0" />
          ) : (
            <MessageSquare size={13} className={`mt-0.5 shrink-0 ${isArchived ? 'text-aim-text-muted opacity-50' : 'text-aim-text-muted'}`} />
          )}
          <div className="min-w-0 flex-1">
            <div className={`text-[length:--font-size-xs] truncate font-medium ${isArchived ? 'text-aim-text-muted' : 'text-aim-text-primary'}`}>
              {t.title}
            </div>
            <div className="flex items-center justify-between mt-0.5">
              <span className="text-[10px] text-aim-text-muted">
                {isGroup
                  ? `${t.agentIds!.length} agents`
                  : `${t.messages.length} msg${t.messages.length !== 1 ? 's' : ''}`}
              </span>
              <span className="text-[10px] text-aim-text-muted">
                {formatDate(t.createdAt)}
              </span>
            </div>
          </div>
        </button>
        {/* Hover action buttons */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-0.5">
          {!isArchived && (
            <button
              className="p-1 rounded hover:bg-aim-bg-elevated text-aim-text-muted hover:text-aim-yellow transition-colors"
              title="Archive conversation"
              onClick={(e) => { e.stopPropagation(); onArchiveThread(t.id); }}
            >
              <Archive size={12} />
            </button>
          )}
          <button
            className="p-1 rounded hover:bg-aim-red-subtle text-aim-text-muted hover:text-aim-red transition-colors"
            title="Delete conversation"
            onClick={(e) => { e.stopPropagation(); onDeleteThread(t.id); }}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className="absolute inset-y-0 right-0 w-72 bg-aim-bg-secondary border-l border-aim-border flex flex-col z-30 shadow-xl">
      <div className="px-4 py-3 border-b border-aim-border flex items-center justify-between">
        <span className="text-[length:--font-size-sm] font-semibold text-aim-text-primary">
          Conversation History
        </span>
        <button
          onClick={onClose}
          className="p-1 hover:bg-aim-bg-surface rounded text-aim-text-muted hover:text-aim-text-primary transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {agentThreads.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-aim-text-muted text-[length:--font-size-xs] gap-2">
            <MessageSquare size={20} />
            <span>No past conversations</span>
          </div>
        ) : (
          <ul className="py-1">
            {agentThreads.map((t) => <ThreadItem key={t.id} t={t} />)}
          </ul>
        )}

        {/* Archived section */}
        <div className="border-t border-aim-border-subtle">
          <button
            className="w-full px-4 py-2 flex items-center gap-2 text-[length:--font-size-xs] text-aim-text-muted hover:text-aim-text-primary hover:bg-aim-bg-surface transition-colors"
            onClick={handleToggleArchived}
          >
            <ArchiveRestore size={13} />
            {showArchived ? 'Hide archived' : 'Show archived'}
          </button>

          {showArchived && agentArchived.length > 0 && (
            <ul className="pb-1">
              {agentArchived.map((t) => <ThreadItem key={t.id} t={t} isArchived />)}
            </ul>
          )}

          {showArchived && agentArchived.length === 0 && (
            <div className="px-4 py-3 text-[10px] text-aim-text-muted">No archived conversations</div>
          )}
        </div>
      </div>
    </div>
  );
};
