/**
 * Enhanced Chat Window Component
 * Features: timestamps, emoji reactions, rich text, scroll-to-bottom, typing indicator,
 *           inline tool call progress cards (D-03 skill execution pipeline)
 */

import React, { useState, useRef, useEffect } from 'react';
import { User, Bot, ArrowDown, Smile, Wrench, CheckCircle, XCircle, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import type { Message } from '../lib/ai/types';
import type { AgentProfile } from '../lib/agents/store';
import type { ToolCallProgress } from '../lib/skills/types';

/* ============================
   Simple Markdown Renderer
   ============================ */

function renderRichText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(```[\s\S]*?```)|(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[([^\]]+)\]\(([^)]+)\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[1]) {
      const code = match[1].slice(3, -3).trim();
      parts.push(
        <pre key={key++} className="bg-aim-bg-primary rounded-[--radius-sm] px-3 py-2 my-1 text-[length:--font-size-xs] overflow-x-auto font-mono">
          {code}
        </pre>
      );
    } else if (match[2]) {
      parts.push(
        <code key={key++} className="bg-aim-bg-primary rounded px-1 py-0.5 text-aim-accent text-[length:--font-size-xs] font-mono">
          {match[2].slice(1, -1)}
        </code>
      );
    } else if (match[3]) {
      parts.push(<strong key={key++}>{match[3].slice(2, -2)}</strong>);
    } else if (match[4]) {
      parts.push(<em key={key++}>{match[4].slice(1, -1)}</em>);
    } else if (match[5]) {
      parts.push(
        <a key={key++} href={match[7]} target="_blank" rel="noopener noreferrer" className="text-aim-accent hover:underline">
          {match[6]}
        </a>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

/* ============================
   Tool Call Card
   ============================ */

interface ToolCallCardProps {
  name: string;
  args: string;
  progress?: ToolCallProgress;
}

const ToolCallCard: React.FC<ToolCallCardProps> = ({ name, args, progress }) => {
  const [expanded, setExpanded] = useState(false);

  const status = progress?.status ?? 'done';
  const hasResult = progress?.result || progress?.error;

  let parsedArgs: Record<string, unknown> | null = null;
  try {
    if (args.trim()) parsedArgs = JSON.parse(args);
  } catch { /* ignore */ }

  const argsDisplay = parsedArgs
    ? Object.entries(parsedArgs).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')
    : args || 'no arguments';

  return (
    <div className="mt-1.5 rounded-[--radius-md] border border-aim-border bg-aim-bg-primary text-[length:--font-size-xs] overflow-hidden">
      {/* Header row */}
      <div
        className={`flex items-center gap-2 px-3 py-2 ${hasResult ? 'cursor-pointer hover:bg-aim-bg-surface' : ''} transition-colors`}
        onClick={hasResult ? () => setExpanded((v) => !v) : undefined}
      >
        <Wrench size={12} className="text-aim-text-muted shrink-0" />
        <span className="font-mono font-semibold text-aim-accent">{name}</span>
        <span className="text-aim-text-muted truncate flex-1">({argsDisplay})</span>

        {/* Status icon */}
        <span className="shrink-0 ml-1">
          {status === 'running' && (
            <Loader2 size={12} className="text-aim-text-muted animate-spin" />
          )}
          {status === 'done' && (
            <CheckCircle size={12} className="text-green-400" />
          )}
          {status === 'error' && (
            <XCircle size={12} className="text-red-400" />
          )}
        </span>

        {/* Expand toggle */}
        {hasResult && (
          <span className="text-aim-text-muted">
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        )}
      </div>

      {/* Result / error (collapsible) */}
      {expanded && hasResult && (
        <div className={`px-3 py-2 border-t border-aim-border font-mono whitespace-pre-wrap break-all ${
          progress?.error ? 'text-red-400' : 'text-aim-text-secondary'
        }`}>
          {progress?.error ?? progress?.result}
        </div>
      )}
    </div>
  );
};

/* ============================
   Emoji Reactions
   ============================ */

const QUICK_REACTIONS = ['👍', '❤️', '😂', '🎉', '🤔', '👀'];

interface Reactions {
  [messageIndex: number]: string[];
}

/* ============================
   Timestamp Helper
   ============================ */

function formatTimestamp(index: number, totalMessages: number): string {
  const now = Date.now();
  const msPerMessage = 60_000;
  const messageTime = now - (totalMessages - index - 1) * msPerMessage;
  const d = new Date(messageTime);
  const hours = d.getHours();
  const mins = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  return `${h}:${mins} ${ampm}`;
}

/* ============================
   Main Component
   ============================ */

interface Props {
  messages: Message[];
  agent: AgentProfile;
  agents?: AgentProfile[]; // For group chats: all agents in the room
  isTyping: boolean;
  toolCallProgress?: ToolCallProgress[];
}

export const ChatWindow: React.FC<Props> = ({ messages, agent, agents, isTyping, toolCallProgress = [] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [reactions, setReactions] = useState<Reactions>({});
  const [reactionPicker, setReactionPicker] = useState<number | null>(null);
  const [hoveredMessage, setHoveredMessage] = useState<number | null>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current && !showScrollBtn) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, toolCallProgress, showScrollBtn]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
  };

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  };

  const toggleReaction = (msgIndex: number, emoji: string) => {
    setReactions((prev) => {
      const current = prev[msgIndex] || [];
      const exists = current.includes(emoji);
      return {
        ...prev,
        [msgIndex]: exists ? current.filter((e) => e !== emoji) : [...current, emoji],
      };
    });
    setReactionPicker(null);
  };

  // Build a flat display list: skip 'tool' role messages (they're context for the AI, not for the user)
  const displayMessages = messages
    .map((m, originalIndex) => ({ m, originalIndex }))
    .filter(({ m }) => m.role !== 'tool' && m.role !== 'system');

  return (
    <div className="relative flex-1 flex flex-col min-h-0">
      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 flex flex-col gap-3"
        ref={scrollRef}
        onScroll={handleScroll}
      >
        {displayMessages.map(({ m, originalIndex }) => {
          const isUser = m.role === 'user';
          const msgReactions = reactions[originalIndex] || [];
          const content = typeof m.content === 'string' ? m.content : '';
          const isImage = typeof m.content !== 'string' && Array.isArray(m.content) &&
            m.content.some((c) => c.type === 'image');

          return (
            <div
              key={originalIndex}
              className={`flex gap-3 group ${isUser ? 'flex-row-reverse' : ''}`}
              onMouseEnter={() => setHoveredMessage(originalIndex)}
              onMouseLeave={() => { setHoveredMessage(null); setReactionPicker(null); }}
            >
              {/* Avatar */}
              {(() => {
                // In group chats, messages may carry agentId for attribution
                const msgAgent = (!isUser && m.agentId && agents)
                  ? agents.find((a) => a.id === m.agentId) ?? agent
                  : agent;
                return (
                  <div className="flex flex-col items-center gap-0.5">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 overflow-hidden ${
                      isUser ? 'bg-aim-accent' : 'bg-aim-bg-elevated'
                    }`}>
                      {isUser ? (
                        <User size={16} className="text-aim-text-inverse" />
                      ) : msgAgent.avatar ? (
                        <img src={msgAgent.avatar} alt={msgAgent.name} className="w-full h-full object-cover" />
                      ) : (
                        <Bot size={16} className="text-aim-text-muted" />
                      )}
                    </div>
                    {/* Agent name badge for group chats */}
                    {!isUser && m.agentId && agents && (
                      <span className="text-[9px] text-aim-text-muted leading-none whitespace-nowrap max-w-[40px] truncate">
                        {msgAgent.name.split(' ')[0]}
                      </span>
                    )}
                  </div>
                );
              })()}

              {/* Message Bubble */}
              <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`p-3 rounded-[--radius-lg] whitespace-pre-wrap text-[length:--font-size-sm] relative ${
                  isUser
                    ? 'bg-aim-bubble-user text-aim-text-primary'
                    : 'bg-aim-bubble-agent text-aim-text-primary'
                }`}>
                  {/* Image preview */}
                  {isImage && Array.isArray(m.content) && m.content.map((c, ci) =>
                    c.type === 'image' && c.image ? (
                      <img
                        key={ci}
                        src={`data:${c.image.inlineData.mimeType};base64,${c.image.inlineData.data}`}
                        alt="Attached"
                        className="max-w-full rounded-[--radius-md] mb-2"
                      />
                    ) : null
                  )}

                  {/* Rich text content */}
                  {content && <span>{renderRichText(content)}</span>}

                  {/* Tool call cards — shown for assistant messages that invoked tools */}
                  {!isUser && m.tool_calls && m.tool_calls.length > 0 && (
                    <div className={content ? 'mt-2' : ''}>
                      {m.tool_calls.map((tc) => {
                        const prog = toolCallProgress.find((p) => p.id === tc.id);
                        return (
                          <ToolCallCard
                            key={tc.id}
                            name={tc.function.name}
                            args={tc.function.arguments}
                            progress={prog}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Reaction button (hover) */}
                  {hoveredMessage === originalIndex && (
                    <button
                      className={`absolute ${isUser ? '-left-8' : '-right-8'} top-1 p-1 rounded-full bg-aim-bg-elevated hover:bg-aim-bg-surface text-aim-text-muted hover:text-aim-text-primary transition-colors opacity-0 group-hover:opacity-100`}
                      onClick={() => setReactionPicker(reactionPicker === originalIndex ? null : originalIndex)}
                    >
                      <Smile size={14} />
                    </button>
                  )}
                </div>

                {/* Timestamp */}
                <span className={`text-[length:--font-size-xs] text-aim-text-muted mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity ${
                  isUser ? 'text-right' : 'text-left'
                }`}>
                  {formatTimestamp(originalIndex, messages.length)}
                </span>

                {/* Reactions display */}
                {msgReactions.length > 0 && (
                  <div className="flex gap-1 mt-1">
                    {msgReactions.map((emoji) => (
                      <button
                        key={emoji}
                        className="px-1.5 py-0.5 bg-aim-bg-elevated rounded-full text-[length:--font-size-xs] hover:bg-aim-bg-surface transition-colors"
                        onClick={() => toggleReaction(originalIndex, emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                {/* Reaction picker */}
                {reactionPicker === originalIndex && (
                  <div className={`flex gap-1 mt-1 bg-aim-bg-elevated border border-aim-border rounded-[--radius-md] p-1.5 shadow-md ${
                    isUser ? 'self-end' : 'self-start'
                  }`}>
                    {QUICK_REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        className="w-7 h-7 flex items-center justify-center rounded hover:bg-aim-bg-surface transition-colors text-[length:--font-size-sm]"
                        onClick={() => toggleReaction(originalIndex, emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Typing / tool execution indicator */}
        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-aim-bg-elevated flex items-center justify-center">
              {toolCallProgress.length > 0
                ? <Wrench size={16} className="text-aim-accent" />
                : <Bot size={16} className="text-aim-text-muted" />
              }
            </div>
            <div className="p-3 bg-aim-bubble-agent rounded-[--radius-lg] flex gap-1.5 items-center">
              {toolCallProgress.length > 0 ? (
                <span className="text-[length:--font-size-xs] text-aim-text-muted flex items-center gap-1.5">
                  <Loader2 size={12} className="animate-spin" />
                  Running {toolCallProgress.filter(p => p.status === 'running').length > 1
                    ? `${toolCallProgress.filter(p => p.status === 'running').length} tools`
                    : toolCallProgress.find(p => p.status === 'running')?.name ?? 'tool'
                  }…
                </span>
              ) : (
                <>
                  <span className="w-2 h-2 bg-aim-text-muted rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-aim-text-muted rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-aim-text-muted rounded-full animate-bounce [animation-delay:300ms]" />
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button
          className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-aim-bg-elevated border border-aim-border rounded-full p-2 shadow-md hover:bg-aim-bg-surface transition-colors text-aim-text-primary"
          onClick={scrollToBottom}
        >
          <ArrowDown size={18} />
        </button>
      )}
    </div>
  );
};
