/**
 * Chat Tabs — Multi-window support
 * Allows opening multiple simultaneous chat conversations in tabs.
 * Group threads show stacked mini-avatars.
 */

import React from 'react';
import { X, Plus, Users } from 'lucide-react';
import type { ChatThread } from '../lib/messages/store';
import type { AgentProfile } from '../lib/agents/store';

interface Props {
  threads: ChatThread[];
  openTabIds: string[];
  activeTabId: string | null;
  agents: AgentProfile[];
  onSelectTab: (threadId: string) => void;
  onCloseTab: (threadId: string) => void;
  onNewTab: () => void;
}

export const ChatTabs: React.FC<Props> = ({
  threads,
  openTabIds,
  activeTabId,
  agents,
  onSelectTab,
  onCloseTab,
  onNewTab,
}) => {
  if (openTabIds.length <= 1) return null;

  return (
    <div className="flex items-center bg-aim-bg-secondary border-b border-aim-border overflow-x-auto">
      {openTabIds.map((tabId) => {
        const thread = threads.find((t) => t.id === tabId);
        if (!thread) return null;
        const isActive = tabId === activeTabId;
        const isGroup = thread.agentIds && thread.agentIds.length > 0;

        return (
          <div
            key={tabId}
            className={`flex items-center gap-2 px-3 py-2 cursor-pointer border-r border-aim-border-subtle min-w-0 max-w-[200px] group transition-colors ${
              isActive
                ? 'bg-aim-bg-primary text-aim-text-primary border-b-2 border-b-aim-accent'
                : 'text-aim-text-muted hover:bg-aim-bg-surface hover:text-aim-text-secondary'
            }`}
            onClick={() => onSelectTab(tabId)}
          >
            {isGroup ? (
              /* Group: stacked mini-avatar indicators */
              <div className="relative w-4 h-4 shrink-0">
                <Users size={14} className="text-aim-accent" />
              </div>
            ) : (
              /* Single agent: status dot */
              <div className={`w-2 h-2 rounded-full shrink-0 ${
                agents.find((a) => a.id === thread.agentId)?.status === 'online'
                  ? 'bg-aim-online'
                  : 'bg-aim-offline'
              }`} />
            )}

            {/* Tab title */}
            <span className="text-[length:--font-size-xs] truncate">
              {thread.title}
            </span>

            {/* Close button */}
            <button
              className="shrink-0 p-0.5 rounded hover:bg-aim-bg-elevated opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tabId);
              }}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}

      {/* New tab button */}
      <button
        className="p-2 text-aim-text-muted hover:text-aim-text-primary hover:bg-aim-bg-surface transition-colors shrink-0"
        onClick={onNewTab}
        title="New chat"
      >
        <Plus size={14} />
      </button>
    </div>
  );
};
