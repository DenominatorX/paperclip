import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAgentStore, type AgentProfile } from '../lib/agents/store';
import { Avatar } from '../lib/design-system';
import {
  Search, Plus, Settings, Bell, ChevronRight, ChevronDown, ChevronLeft,
  MessageSquare, UserCircle, Edit2, Archive, Bot, MoreHorizontal, Palette, BarChart2,
  Circle, Clock, WifiOff, Users,
} from 'lucide-react';

interface BuddyGroup {
  name: string;
  agents: AgentProfile[];
}

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  agentId: string | null;
}

// User's own presence status (cosmetic, persisted in localStorage)
type PresenceStatus = 'online' | 'away' | 'offline';
const PRESENCE_KEY = 'dx-chat-my-status';

function loadMyStatus(): PresenceStatus {
  try { return (localStorage.getItem(PRESENCE_KEY) as PresenceStatus) || 'online'; } catch { return 'online'; }
}
function saveMyStatus(s: PresenceStatus) {
  try { localStorage.setItem(PRESENCE_KEY, s); } catch { /* noop */ }
}

// Buddy list width persistence
const WIDTH_KEY = 'dx-chat-buddy-width';
const MIN_WIDTH = 180;
const MAX_WIDTH = 360;
const DEFAULT_WIDTH = 256;

function loadWidth(): number {
  try { return parseInt(localStorage.getItem(WIDTH_KEY) || String(DEFAULT_WIDTH), 10); } catch { return DEFAULT_WIDTH; }
}

interface Props {
  onSelectAgent: (id: string) => void;
  onDoubleClickAgent?: (id: string) => void;
  onEditAgent: (id: string) => void;
  onNewAgent: () => void;
  onNewGroupChat: () => void;
  onOpenSettings: () => void;
  onOpenNotifSettings: () => void;
  onOpenSkins: () => void;
  onOpenUsage: () => void;
  activeAgentId: string | null;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const BuddyList: React.FC<Props> = ({
  onSelectAgent,
  onDoubleClickAgent,
  onEditAgent,
  onNewAgent,
  onNewGroupChat,
  onOpenSettings,
  onOpenNotifSettings,
  onOpenSkins,
  onOpenUsage,
  activeAgentId,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const { agents, updateAgent } = useAgentStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false, x: 0, y: 0, agentId: null,
  });
  const [myStatus, setMyStatus] = useState<PresenceStatus>(loadMyStatus);
  const [sidebarWidth, setSidebarWidth] = useState(loadWidth);
  const isResizing = useRef(false);
  const contextRef = useRef<HTMLDivElement>(null);

  // Close context menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (contextRef.current && !contextRef.current.contains(e.target as Node)) {
        setContextMenu((s) => ({ ...s, visible: false }));
      }
    };
    if (contextMenu.visible) {
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
    }
  }, [contextMenu.visible]);

  // Resizable sidebar drag handlers
  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    const startX = e.clientX;
    const startW = sidebarWidth;
    const onMove = (ev: MouseEvent) => {
      if (!isResizing.current) return;
      const newW = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startW + ev.clientX - startX));
      setSidebarWidth(newW);
      localStorage.setItem(WIDTH_KEY, String(newW));
    };
    const onUp = () => {
      isResizing.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [sidebarWidth]);

  // Cycle my status: online → away → offline → online
  const cycleMyStatus = useCallback(() => {
    setMyStatus((prev) => {
      const next: PresenceStatus = prev === 'online' ? 'away' : prev === 'away' ? 'offline' : 'online';
      saveMyStatus(next);
      return next;
    });
  }, []);

  // Filter agents by search
  const filtered = agents.filter((a) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.name.toLowerCase().includes(q) ||
      a.role.toLowerCase().includes(q) ||
      a.personality.some((p) => p.toLowerCase().includes(q))
    );
  });

  // Group agents by status
  const groups: BuddyGroup[] = [
    { name: 'Online', agents: filtered.filter((a) => a.status === 'online') },
    { name: 'Away', agents: filtered.filter((a) => a.status === 'away') },
    { name: 'Offline', agents: filtered.filter((a) => a.status === 'offline') },
  ].filter((g) => g.agents.length > 0);

  const toggleGroup = (name: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const handleContextMenu = (e: React.MouseEvent, agentId: string) => {
    e.preventDefault();
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY, agentId });
  };

  const closeContextMenu = () => setContextMenu((s) => ({ ...s, visible: false }));

  const contextAgent = agents.find((a) => a.id === contextMenu.agentId);

  // Collapsed view: thin strip with just a toggle button
  if (isCollapsed) {
    return (
      <div className="relative border-r border-aim-border flex flex-col bg-aim-bg-secondary h-full shrink-0 transition-all duration-200" style={{ width: 40 }}>
        <button
          className="flex items-center justify-center w-full h-10 text-aim-text-muted hover:text-aim-accent hover:bg-aim-bg-surface transition-colors border-b border-aim-border"
          onClick={onToggleCollapse}
          title="Expand buddy list"
        >
          <ChevronRight size={16} />
        </button>
        {/* Agent status dots */}
        <div className="flex-1 overflow-hidden py-2 flex flex-col items-center gap-1.5">
          {agents.slice(0, 12).map((agent) => (
            <button
              key={agent.id}
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                activeAgentId === agent.id ? 'ring-2 ring-aim-accent' : ''
              }`}
              style={{ background: 'var(--color-aim-bg-surface)' }}
              title={agent.name}
              onClick={() => onSelectAgent(agent.id)}
            >
              {agent.avatar
                ? <img src={agent.avatar} alt={agent.name} className="w-6 h-6 rounded-full object-cover" />
                : <span className="text-aim-text-muted">{agent.name[0]}</span>
              }
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative border-r border-aim-border flex flex-col bg-aim-bg-secondary h-full shrink-0 transition-all duration-200"
      style={{ width: sidebarWidth }}
    >
      {/* Resize handle */}
      <div
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-aim-accent/30 z-10 transition-colors"
        onMouseDown={startResize}
      />
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-aim-border flex justify-between items-center gap-2 bg-aim-bg-tertiary/30">
        <span className="font-bold text-aim-text-primary text-[length:--font-size-sm] whitespace-nowrap tracking-wide">Buddy List</span>
        <div className="flex gap-0.5 shrink-0">
          <button
            className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
            onClick={onNewAgent}
            title="Add Agent"
          >
            <Plus size={14} />
          </button>
          <button
            className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
            onClick={onNewGroupChat}
            title="New Group Chat"
          >
            <Users size={14} />
          </button>
          <button
            className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
            onClick={onOpenNotifSettings}
            title="Sounds & Notifications"
          >
            <Bell size={14} />
          </button>
          <button
            className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
            onClick={onOpenSkins}
            title="Skins & Themes"
          >
            <Palette size={14} />
          </button>
          <button
            className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
            onClick={onOpenUsage}
            title="Usage Dashboard"
          >
            <BarChart2 size={14} />
          </button>
          <button
            className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
            onClick={onOpenSettings}
            title="Settings"
          >
            <Settings size={14} />
          </button>
          {onToggleCollapse && (
            <button
              className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
              onClick={onToggleCollapse}
              title="Collapse sidebar (Cmd+B)"
            >
              <ChevronLeft size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-aim-border-subtle">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-aim-text-muted" />
          <input
            type="text"
            placeholder="Search buddies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-md] pl-8 pr-3 py-1.5 text-[length:--font-size-xs] text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:border-aim-border-focus transition-colors"
          />
        </div>
      </div>

      {/* Agent Groups */}
      <div className="flex-1 overflow-y-auto">
        {groups.map((group) => {
          const isCollapsed = collapsedGroups.has(group.name);
          return (
            <div key={group.name}>
              {/* Group Header */}
              <button
                className="w-full flex items-center gap-1.5 px-3 py-1 text-[length:--font-size-xs] text-aim-text-muted hover:text-aim-text-secondary font-semibold uppercase tracking-widest mt-1"
                onClick={() => toggleGroup(group.name)}
              >
                {isCollapsed ? <ChevronRight size={10} /> : <ChevronDown size={10} />}
                <span>{group.name}</span>
                <span className="ml-auto bg-aim-bg-surface text-aim-text-muted font-normal px-1.5 py-0.5 rounded-full text-[10px]">{group.agents.length}</span>
              </button>

              {/* Agent Items */}
              {!isCollapsed &&
                group.agents.map((agent) => (
                  <div
                    key={agent.id}
                    className={`px-3 py-2 flex items-center gap-2.5 cursor-pointer group transition-colors ${
                      activeAgentId === agent.id
                        ? 'bg-aim-accent-subtle border-l-2 border-aim-accent'
                        : 'hover:bg-aim-bg-surface border-l-2 border-transparent'
                    }`}
                    onClick={() => onSelectAgent(agent.id)}
                    onDoubleClick={() => onDoubleClickAgent?.(agent.id)}
                    onContextMenu={(e) => handleContextMenu(e, agent.id)}
                  >
                    <Avatar
                      src={agent.avatar}
                      alt={agent.name}
                      size="lg"
                      status={agent.status}
                      fallback={<Bot size={18} className="text-aim-text-muted" />}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-[length:--font-size-sm] text-aim-text-primary truncate">
                        {agent.name}
                      </div>
                      <div className="text-[length:--font-size-xs] text-aim-text-muted truncate">
                        {agent.role}
                      </div>
                    </div>
                    <button
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-aim-bg-elevated rounded-[--radius-sm] transition-opacity text-aim-text-muted hover:text-aim-text-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleContextMenu(e as unknown as React.MouseEvent, agent.id);
                      }}
                    >
                      <MoreHorizontal size={14} />
                    </button>
                  </div>
                ))}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-3 p-6 text-center">
            <div className="w-10 h-10 rounded-full bg-aim-bg-surface flex items-center justify-center text-aim-text-muted">
              <Bot size={20} />
            </div>
            <div>
              <div className="text-[length:--font-size-xs] font-medium text-aim-text-secondary mb-1">
                {searchQuery ? 'No agents match your search' : 'Your buddy list is empty'}
              </div>
              {!searchQuery && (
                <div className="text-[10px] text-aim-text-muted mb-3">Add an agent to get started</div>
              )}
            </div>
            {!searchQuery && (
              <button
                onClick={onNewAgent}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[--radius-md] bg-aim-accent/10 hover:bg-aim-accent/20 text-aim-accent text-[length:--font-size-xs] font-medium transition-colors"
              >
                <Plus size={13} />
                Add Agent
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom status bar — click to cycle own presence */}
      <button
        className="px-3 py-2 border-t border-aim-border bg-aim-bg-tertiary/20 flex items-center gap-2 w-full hover:bg-aim-bg-surface transition-colors group"
        onClick={cycleMyStatus}
        title="Click to change your status"
      >
        <div className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
          myStatus === 'online' ? 'bg-aim-online' : myStatus === 'away' ? 'bg-aim-yellow' : 'bg-aim-offline'
        }`} />
        <span className="text-[length:--font-size-xs] text-aim-text-muted truncate flex-1 text-left">
          {myStatus === 'online' && <>
            {agents.filter(a => a.status === 'online').length} online
            {agents.filter(a => a.status === 'away').length > 0 && ` · ${agents.filter(a => a.status === 'away').length} away`}
          </>}
          {myStatus === 'away' && 'You are away'}
          {myStatus === 'offline' && 'You appear offline'}
        </span>
        <span className="text-[10px] text-aim-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          {myStatus === 'online' ? '→ away' : myStatus === 'away' ? '→ offline' : '→ online'}
        </span>
      </button>

      {/* Right-Click Context Menu */}
      {contextMenu.visible && contextAgent && (
        <div
          ref={contextRef}
          className="fixed z-[100] bg-aim-bg-elevated border border-aim-border rounded-[--radius-md] shadow-lg py-1 min-w-[180px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <ContextMenuItem
            icon={<MessageSquare size={14} />}
            label="Start Chat"
            onClick={() => { onSelectAgent(contextAgent.id); closeContextMenu(); }}
          />
          <ContextMenuItem
            icon={<UserCircle size={14} />}
            label="View Profile"
            onClick={() => { onEditAgent(contextAgent.id); closeContextMenu(); }}
          />
          <ContextMenuItem
            icon={<Edit2 size={14} />}
            label="Edit Agent"
            onClick={() => { onEditAgent(contextAgent.id); closeContextMenu(); }}
          />
          <div className="border-t border-aim-border my-1" />
          {contextAgent.status !== 'online' && (
            <ContextMenuItem
              icon={<Circle size={10} className="fill-aim-online text-aim-online" />}
              label="Set Online"
              onClick={() => { updateAgent(contextAgent.id, { status: 'online' }); closeContextMenu(); }}
            />
          )}
          {contextAgent.status !== 'away' && (
            <ContextMenuItem
              icon={<Clock size={10} className="text-aim-yellow" />}
              label="Set Away"
              onClick={() => { updateAgent(contextAgent.id, { status: 'away' }); closeContextMenu(); }}
            />
          )}
          {contextAgent.status !== 'offline' && (
            <ContextMenuItem
              icon={<WifiOff size={10} className="text-aim-text-muted" />}
              label="Set Offline"
              onClick={() => { updateAgent(contextAgent.id, { status: 'offline' }); closeContextMenu(); }}
            />
          )}
          <div className="border-t border-aim-border my-1" />
          <ContextMenuItem
            icon={<Archive size={14} />}
            label="Archive"
            danger
            onClick={() => {
              updateAgent(contextAgent.id, { status: 'offline' });
              closeContextMenu();
            }}
          />
        </div>
      )}
    </div>
  );
};


/* Context Menu Item */
const ContextMenuItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
  onClick: () => void;
}> = ({ icon, label, danger, onClick }) => (
  <button
    className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-[length:--font-size-xs] transition-colors ${
      danger
        ? 'text-aim-red hover:bg-aim-red-subtle'
        : 'text-aim-text-primary hover:bg-aim-bg-surface'
    }`}
    onClick={onClick}
  >
    <span className="w-4 flex items-center justify-center">{icon}</span>
    {label}
  </button>
);
