/**
 * PopupChatWindow — minimal chat UI rendered in a popped-out Tauri window.
 * Activated when URL contains ?popup=1&thread=<threadId>.
 * State is shared with the main window via Zustand + localStorage persistence.
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Send, X } from 'lucide-react';
import { useMessageStore } from '../lib/messages/store';
import { useAgentStore } from '../lib/agents/store';
import { useConfigStore } from '../lib/ai/config';
import { useUsageStore } from '../lib/usage/store';
import { aiRouter } from '../lib/ai/router';
import { useThemeStore } from '../lib/themes/store';
import { ChatWindow } from './ChatWindow';

interface Props {
  threadId: string;
}

export const PopupChatWindow: React.FC<Props> = ({ threadId }) => {
  const { threads, isLoaded, loadThreads, addMessage, updateLastMessage, persistLastMessage } = useMessageStore();
  const { agents } = useAgentStore();
  const { config: aiConfig } = useConfigStore();
  const { reapply } = useThemeStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => { loadThreads(); }, [loadThreads]);
  useEffect(() => { reapply(); }, [reapply]);

  const thread = threads.find((t) => t.id === threadId);
  const agent = thread
    ? agents.find((a) => a.id === thread.agentId) ?? agents[0]
    : agents[0];

  const handleClose = useCallback(async () => {
    // Close this Tauri window
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().close();
    } catch {
      window.close();
    }
  }, []);

  const handleSend = useCallback(async () => {
    if (!input.trim() || !thread || !agent) return;
    const userInput = input;
    await addMessage(thread.id, { role: 'user', content: userInput });
    setInput('');
    setIsTyping(true);

    try {
      const userIdentityBlock = aiConfig.userName
        ? `[User Identity]\nYou are speaking with: ${aiConfig.userName}`
        : '';
      const systemPrompt = [
        userIdentityBlock,
        agent.systemPrompt,
        agent.customInstructions ? `Custom Instructions:\n${agent.customInstructions}` : '',
        agent.knowledgeBase ? `Knowledge Base:\n${agent.knowledgeBase}` : '',
      ].filter(Boolean).join('\n\n');

      const history = useMessageStore.getState().threads.find((t) => t.id === thread.id)?.messages ?? [];
      await addMessage(thread.id, { role: 'assistant', content: '' });

      let fullContent = '';
      for await (const chunk of aiRouter.streamChat({
        model: agent.defaultModel,
        fallbackModel: agent.fallbackModel,
        messages: history,
        systemPrompt,
        temperature: agent.modelParams?.temperature,
        topP: agent.modelParams?.topP,
        maxTokens: agent.modelParams?.maxTokens,
      })) {
        const delta = chunk.choices[0]?.delta.content;
        if (delta) {
          fullContent += delta;
          updateLastMessage(thread.id, fullContent);
        }
      }
      await persistLastMessage(thread.id);
      useUsageStore.getState().loadStats().catch(console.warn);
    } catch (err) {
      updateLastMessage(thread.id, 'Error: ' + (err as Error).message);
    } finally {
      setIsTyping(false);
    }
  }, [input, thread, agent, aiConfig, addMessage, updateLastMessage, persistLastMessage]);

  if (!isLoaded) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-aim-bg-primary text-aim-text-muted text-sm">
        Loading…
      </div>
    );
  }

  if (!thread || !agent) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-aim-bg-primary text-aim-text-muted text-sm">
        Thread not found
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-aim-bg-primary text-aim-text-primary font-sans overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2 border-b border-aim-border bg-aim-bg-secondary flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {agent.avatar ? (
            <img src={agent.avatar} alt={agent.name} className="w-6 h-6 rounded-full object-cover shrink-0" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-aim-bg-elevated flex items-center justify-center shrink-0">
              <span className="text-[10px] text-aim-text-muted">{agent.name[0]}</span>
            </div>
          )}
          <span className="font-semibold text-[length:--font-size-sm] text-aim-text-primary truncate">{thread.title}</span>
        </div>
        <button
          onClick={handleClose}
          className="p-1 rounded hover:bg-aim-bg-surface text-aim-text-muted hover:text-aim-text-primary transition-colors shrink-0"
          title="Close pop-out"
        >
          <X size={14} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 min-h-0">
        <ChatWindow
          messages={thread.messages}
          agent={agent}
          isTyping={isTyping}
        />
      </div>

      {/* Input */}
      <div className="px-3 py-2 border-t border-aim-border bg-aim-bg-secondary shrink-0">
        <div className="relative">
          <textarea
            className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-lg] p-2.5 pr-10 text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:ring-1 focus:ring-aim-border-focus focus:border-aim-border-focus resize-none text-[length:--font-size-sm] transition-[border-color,box-shadow] leading-relaxed"
            placeholder={`Message ${agent.name}...`}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <button
            className={`absolute right-2.5 bottom-2.5 p-1.5 rounded-[--radius-sm] transition-all ${
              input.trim() ? 'text-aim-accent hover:bg-aim-accent-subtle' : 'text-aim-text-muted'
            }`}
            onClick={handleSend}
            title="Send (Enter)"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
