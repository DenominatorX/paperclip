/**
 * SearchModal — Universal search across all agents and threads (Cmd+K).
 * Uses FTS5 for fast full-text search over all stored messages.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, MessageSquare } from 'lucide-react';
import { useMessageStore } from '../lib/messages/store';
import { useAgentStore } from '../lib/agents/store';
import type { SearchResult } from '../lib/db/messages';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** Navigate to a thread when a result is selected */
  onSelectThread: (threadId: string) => void;
}

export const SearchModal: React.FC<Props> = ({ isOpen, onClose, onSelectThread }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const { searchMessages } = useMessageStore();
  const { agents } = useAgentStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const runSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setIsSearching(true);
    try {
      const res = await searchMessages(q);
      setResults(res.slice(0, 50));
      setSelectedIdx(0);
    } finally {
      setIsSearching(false);
    }
  }, [searchMessages]);

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(val), 150);
  };

  const handleSelect = (result: SearchResult) => {
    onSelectThread(result.threadId);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      handleSelect(results[selectedIdx]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  // Group results by thread
  const byThread = results.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.threadId]) acc[r.threadId] = [];
    acc[r.threadId].push(r);
    return acc;
  }, {});

  const agentName = (agentId: string) =>
    agents.find((a) => a.id === agentId)?.name ?? 'Unknown';

  const snippet = (content: unknown, q: string) => {
    const text = typeof content === 'string' ? content : JSON.stringify(content);
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text.slice(0, 120);
    const start = Math.max(0, idx - 40);
    const end = Math.min(text.length, idx + q.length + 80);
    return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-start justify-center z-50 pt-[15vh] px-4"
      onClick={onClose}
    >
      <div
        className="bg-aim-bg-secondary border border-aim-border rounded-[--radius-lg] shadow-2xl w-full max-w-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-aim-border">
          <Search size={16} className={`shrink-0 ${isSearching ? 'text-aim-accent animate-pulse' : 'text-aim-text-muted'}`} />
          <input
            ref={inputRef}
            className="flex-1 bg-transparent text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none text-sm"
            placeholder="Search all conversations…"
            value={query}
            onChange={handleQueryChange}
            onKeyDown={handleKeyDown}
          />
          {query && (
            <button
              className="p-1 text-aim-text-muted hover:text-aim-text-primary transition-colors"
              onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Results */}
        <div className="max-h-[50vh] overflow-y-auto">
          {!query && (
            <div className="p-6 text-center text-aim-text-muted text-sm">
              Type to search all conversations
            </div>
          )}

          {query && results.length === 0 && !isSearching && (
            <div className="p-6 text-center text-aim-text-muted text-sm">
              No results for "{query}"
            </div>
          )}

          {Object.entries(byThread).map(([threadId, msgs]) => {
            const first = msgs[0];
            return (
              <div key={threadId} className="border-b border-aim-border-subtle last:border-0">
                {/* Thread header */}
                <button
                  className="w-full text-left px-4 py-2.5 hover:bg-aim-bg-surface transition-colors"
                  onClick={() => handleSelect(first)}
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare size={13} className="text-aim-accent shrink-0" />
                    <span className="text-[length:--font-size-xs] font-semibold text-aim-text-primary truncate">
                      {first.threadTitle}
                    </span>
                    <span className="text-[10px] text-aim-text-muted ml-auto shrink-0">
                      {agentName(first.agentId)} · {msgs.length} match{msgs.length !== 1 ? 'es' : ''}
                    </span>
                  </div>
                </button>
                {/* Message snippets (up to 2 per thread) */}
                {msgs.slice(0, 2).map((r) => (
                  <button
                    key={r.id}
                    className="w-full text-left px-4 pl-9 py-1.5 pb-2 hover:bg-aim-bg-surface transition-colors"
                    onClick={() => handleSelect(r)}
                  >
                    <p className="text-[length:--font-size-xs] text-aim-text-secondary leading-relaxed line-clamp-2">
                      {snippet(r.content, query)}
                    </p>
                    <span className="text-[10px] text-aim-text-muted capitalize">{r.role}</span>
                  </button>
                ))}
              </div>
            );
          })}
        </div>

        {results.length > 0 && (
          <div className="px-4 py-2 border-t border-aim-border text-[10px] text-aim-text-muted">
            {results.length} result{results.length !== 1 ? 's' : ''} · ↑↓ navigate · Enter to open · Esc close
          </div>
        )}
      </div>
    </div>
  );
};
