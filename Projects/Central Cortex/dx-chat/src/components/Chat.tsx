import React, { useState, useCallback } from 'react';
import { useAgentStore } from '../lib/agents/store';
import { useMessageStore } from '../lib/messages/store';
import { useSoundStore } from '../lib/sounds/store';
import { playSound, type SoundName } from '../lib/sounds/engine';
import { showNotification, isWindowFocused } from '../lib/notifications/engine';
import { aiRouter } from '../lib/ai/router';
import type { ToolCall } from '../lib/ai/types';
import { embed } from '../lib/memory/embedding';
import { saveMemory, searchMemories } from '../lib/memory/store';
import { useUsageStore } from '../lib/usage/store';
import { calculateCost } from '../lib/usage/costs';
import { useConfigStore } from '../lib/ai/config';
import { useProviderStatusStore } from '../lib/ai/ping';
import { getSkills } from '../lib/skills/registry';
import { executeParallel } from '../lib/skills/executor';
import type { ToolCallProgress } from '../lib/skills/types';
import { Send, Bot, Edit2, Scissors, History, Loader2, Users, ExternalLink, Search, Paperclip, X as CloseIcon } from 'lucide-react';
import { Avatar } from '../lib/design-system';
import { BuddyList } from './BuddyList';
import { ChatWindow } from './ChatWindow';
import { ChatTabs } from './ChatTabs';
import { GroupChatModal } from './GroupChatModal';
import { SettingsModal } from './SettingsModal';
import { AgentEditorModal } from './AgentEditorModal';
import { NotificationSettingsModal } from './NotificationSettingsModal';
import { SkinModal } from './SkinModal';
import { UsageDashboard } from './UsageDashboard';
import { HistoryPanel } from './HistoryPanel';
import { SearchModal } from './SearchModal';
import { useThemeStore } from '../lib/themes/store';
import { reportUnreadCount, onNewChatFromTray } from '../lib/tray';

const MAX_TOOL_ROUNDS = 8;

export const Chat: React.FC = () => {
  const { agents, activeAgentId, setActiveAgent } = useAgentStore();
  const {
    threads,
    archivedThreads,
    activeThreadId,
    isLoaded,
    loadThreads,
    loadArchivedThreads,
    addThread,
    addMessage,
    updateLastMessage,
    persistLastMessage,
    finalizeAssistantMessage,
    replaceThreadMessages,
    setActiveThread,
    archiveThread,
    deleteThread,
  } = useMessageStore();
  const { reapply } = useThemeStore();
  const { config: aiConfig } = useConfigStore();
  const { statuses: providerStatuses, pingAll } = useProviderStatusStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [toolCallProgress, setToolCallProgress] = useState<ToolCallProgress[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNotifSettingsOpen, setIsNotifSettingsOpen] = useState(false);
  const [isSkinsOpen, setIsSkinsOpen] = useState(false);
  const [isUsageDashboardOpen, setIsUsageDashboardOpen] = useState(false);
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [isAgentEditorOpen, setIsAgentEditorOpen] = useState(false);
  const [openTabIds, setOpenTabIds] = useState<string[]>([]);
  const [isCompacting, setIsCompacting] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isBuddyListCollapsed, setIsBuddyListCollapsed] = useState(() => {
    try { return localStorage.getItem('dx-chat-buddy-collapsed') === '1'; } catch { return false; }
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [pendingImage, setPendingImage] = useState<{ data: string; mimeType: string; previewUrl: string } | null>(null);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  // Per-thread usage for current session (input/output tokens, cost)
  const [threadUsage, setThreadUsage] = useState<Record<string, { inputTokens: number; outputTokens: number; cost: number }>>({});

  const handleImageAttach = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Image too large (max 5 MB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // result is "data:<mime>;base64,<data>"
      const [header, data] = result.split(',');
      const mimeType = header.replace('data:', '').replace(';base64', '');
      setPendingImage({ data, mimeType, previewUrl: result });
    };
    reader.readAsDataURL(file);
    // Reset so same file can be re-attached
    if (imageInputRef.current) imageInputRef.current.value = '';
  }, []);

  const toggleBuddyList = useCallback(() => {
    setIsBuddyListCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem('dx-chat-buddy-collapsed', next ? '1' : '0'); } catch { /* noop */ }
      return next;
    });
  }, []);

  // Keyboard shortcuts: Cmd+B (toggle buddy list), Cmd+K (search)
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        toggleBuddyList();
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((v) => !v);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [toggleBuddyList]);

  // Load threads and usage stats from DB once on mount
  React.useEffect(() => { loadThreads(); }, [loadThreads]);
  React.useEffect(() => { useUsageStore.getState().loadStats(); }, []);

  // After threads load, restore the most recent thread so refresh doesn't wipe the view
  React.useEffect(() => {
    if (isLoaded && !activeThreadId && threads.length > 0) {
      const latest = [...threads].sort((a, b) => b.createdAt - a.createdAt)[0];
      if (latest) setActiveThread(latest.id);
    }
  }, [isLoaded, activeThreadId, threads, setActiveThread]);

  // Ping provider connectivity on mount and whenever API keys change
  React.useEffect(() => { pingAll(); }, [pingAll, aiConfig.anthropicKey, aiConfig.googleKey, aiConfig.openaiKey, aiConfig.xaiKey, aiConfig.openRouterKey]);

  // Reapply persisted theme on mount
  React.useEffect(() => { reapply(); }, [reapply]);

  // System tray: listen for 'new-chat' menu item from tray
  React.useEffect(() => {
    let unlisten: (() => void) | undefined;
    onNewChatFromTray(() => {
      setActiveThread(null);
    }).then((fn) => { unlisten = fn; });
    return () => { unlisten?.(); };
  }, [setActiveThread]);

  // System tray: report unread count whenever messages change
  React.useEffect(() => {
    const unread = threads.reduce((acc, t) => {
      if (t.id === activeThreadId) return acc;
      const lastMsg = t.messages[t.messages.length - 1];
      return acc + (lastMsg?.role === 'assistant' ? 1 : 0);
    }, 0);
    reportUnreadCount(unread).catch(console.warn);
  }, [threads, activeThreadId]);

  const activeAgent = agents.find((a) => a.id === activeAgentId) || agents[0];
  const activeThread = threads.find((t) => t.id === activeThreadId);

  // Keep openTabIds in sync — add active thread to tabs if not present
  React.useEffect(() => {
    if (activeThreadId && !openTabIds.includes(activeThreadId)) {
      setOpenTabIds((prev) => [...prev, activeThreadId]);
    }
  }, [activeThreadId, openTabIds]);

  const triggerSound = useCallback((event: keyof ReturnType<typeof useSoundStore.getState>['eventSounds'], agentId?: string) => {
    const state = useSoundStore.getState();
    if (!state.soundsEnabled) return;
    if (agentId) {
      const override = state.agentOverrides[agentId];
      if (override?.enabled === false) return;
    }
    const soundName = state.eventSounds[event];
    if (soundName === 'none') return;
    const agentVol = agentId ? state.agentOverrides[agentId]?.volume : null;
    const volume = agentVol ?? state.globalVolume;
    playSound(soundName as SoundName, volume);
  }, []);

  const triggerNotification = useCallback((agentName: string, messagePreview: string) => {
    const state = useSoundStore.getState();
    if (!state.notificationsEnabled) return;
    if (state.notifyOnlyWhenUnfocused && isWindowFocused()) return;
    showNotification({
      title: agentName,
      body: state.notificationPreview ? messagePreview.slice(0, 120) : 'New message',
      tag: `dx-chat-${agentName}`,
    });
  }, []);

  const handleSend = async () => {
    if (!input.trim() && !pendingImage) return;
    if (!activeAgent) return;

    const userInput = input;

    // --- Group thread fan-out ---
    const currentThread = activeThreadId
      ? useMessageStore.getState().threads.find((t) => t.id === activeThreadId)
      : null;
    if (currentThread?.agentIds && currentThread.agentIds.length > 0) {
      const groupAgents = currentThread.agentIds
        .map((id) => agents.find((a) => a.id === id))
        .filter(Boolean) as typeof agents;

      await addMessage(currentThread.id, { role: 'user', content: userInput });
      setInput('');
      setIsTyping(true);

      try {
        const responses = await Promise.all(
          groupAgents.map(async (agent) => {
            const history = useMessageStore.getState().threads.find((t) => t.id === currentThread.id)?.messages ?? [];
            const systemPrompt = [
              aiConfig.userName ? `[User Identity]\nYou are speaking with: ${aiConfig.userName}` : '',
              agent.systemPrompt,
              agent.customInstructions ? `Custom Instructions:\n${agent.customInstructions}` : '',
              agent.knowledgeBase ? `Knowledge Base:\n${agent.knowledgeBase}` : '',
            ].filter(Boolean).join('\n\n');

            try {
              const response = await aiRouter.chat({
                model: agent.defaultModel,
                fallbackModel: agent.fallbackModel,
                messages: history,
                systemPrompt,
                temperature: agent.modelParams?.temperature,
                topP: agent.modelParams?.topP,
                maxTokens: agent.modelParams?.maxTokens,
              });
              return { agent, content: response.content || '', usage: response.usage ?? null };
            } catch (err) {
              return { agent, content: `⚠️ ${agent.name}: ${(err as Error).message}`, usage: null };
            }
          })
        );

        for (const { agent, content, usage } of responses) {
          await addMessage(currentThread.id, { role: 'assistant', content, agentId: agent.id });
          triggerSound('imReceived', agent.id);
          triggerNotification(agent.name, content);
          if (usage) {
            useUsageStore.getState().recordUsage(agent.id, agent.defaultModel, usage.prompt_tokens, usage.completion_tokens).catch(console.warn);
          }
        }
      } catch (error) {
        console.error(error);
        await addMessage(currentThread.id, { role: 'assistant', content: 'Error: ' + (error as Error).message });
        triggerSound('error');
      } finally {
        setIsTyping(false);
      }
      return;
    }

    // --- Single-agent flow ---

    // Budget throttle check
    if (useUsageStore.getState().isThrottled(activeAgent.id)) {
      const threadId = activeThreadId ?? await addThread({ agentId: activeAgent.id, messages: [], title: `Chat with ${activeAgent.name}` });
      setActiveThread(threadId);
      await addMessage(threadId, { role: 'assistant', content: '⚠️ Monthly budget limit reached for this agent. Update your budget in the Usage Dashboard (Ctrl+U).' });
      return;
    }

    let threadId = activeThreadId;
    if (!threadId) {
      threadId = await addThread({
        agentId: activeAgent.id,
        messages: [],
        title: `Chat with ${activeAgent.name}`,
      });
      setActiveThread(threadId);
    }

    // Build message content (text-only or text + image)
    const capturedImage = pendingImage;
    const messageContent = capturedImage
      ? [
          ...(userInput.trim() ? [{ type: 'text' as const, text: userInput }] : []),
          { type: 'image' as const, image: { inlineData: { data: capturedImage.data, mimeType: capturedImage.mimeType } } },
        ]
      : userInput;
    const userMessage = { role: 'user' as const, content: messageContent };
    await addMessage(threadId, userMessage);
    setInput('');
    setPendingImage(null);
    setIsTyping(true);
    triggerSound('imSent', activeAgent.id);

    const updatedThread = useMessageStore.getState().threads.find(t => t.id === threadId);
    if (!updatedThread) return;

    // Retrieve relevant memories in the background
    let memoryContext = '';
    try {
      const queryVec = await embed(userInput);
      if (queryVec) {
        const memories = await searchMemories(activeAgent.id, queryVec, 5);
        if (memories.length > 0) {
          memoryContext = '\n\n[Relevant memories from past conversations with this agent]\n' +
            memories.map(m => `- ${m.content}`).join('\n');
        }
      }
    } catch (err) {
      console.warn('[memory] Context retrieval failed:', err);
    }

    try {
      // Build agent identity block so agents know who they are
      const agentIdentityBlock = [
        `You are ${activeAgent.name}${activeAgent.role ? `, ${activeAgent.role}` : ''}.`,
        activeAgent.soul || activeAgent.role
          ? `${activeAgent.soul || activeAgent.role}`
          : '',
        `Respond with the personality and expertise appropriate to your role. You are not a generic assistant.`,
      ].filter(Boolean).join(' ');

      // Build user identity block
      const userIdentityLines: string[] = [];
      const boardName = aiConfig.userName || 'the board';
      userIdentityLines.push(`You are speaking directly with ${boardName} (the board / CEO). ${boardName} has full authority to direct you. Execute their requests directly.`);
      if (aiConfig.userContext) userIdentityLines.push(aiConfig.userContext);
      const userIdentityBlock = `[User Identity]\n${userIdentityLines.join('\n')}`;

      // Paperclip context (if configured)
      const paperclipBlock = aiConfig.paperclipUrl && aiConfig.paperclipCompanyId
        ? `[Paperclip Workspace]\nURL: ${aiConfig.paperclipUrl}\nCompany ID: ${aiConfig.paperclipCompanyId}\nYou have access to Paperclip tools to create/update issues, list agents, and post comments when asked.`
        : '';

      const systemPrompt = [
        `[Agent Identity]\n${agentIdentityBlock}`,
        userIdentityBlock,
        paperclipBlock,
        activeAgent.systemPrompt,
        activeAgent.customInstructions ? `Custom Instructions:\n${activeAgent.customInstructions}` : '',
        activeAgent.knowledgeBase ? `Knowledge Base:\n${activeAgent.knowledgeBase}` : '',
        memoryContext,
      ].filter(Boolean).join('\n\n');

      const skills = getSkills();
      let capturedInputTokens = 0;
      let capturedOutputTokens = 0;
      let notified = false;
      let finalContent = '';

      // ── Agentic tool loop ─────────────────────────────────────────────────
      for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
        const history = useMessageStore.getState().threads.find(t => t.id === threadId)?.messages ?? [];

        // Add placeholder assistant message for streaming
        await addMessage(threadId!, { role: 'assistant', content: '' });

        let fullContent = '';
        // Accumulate streaming tool call deltas by index
        const toolCallMap = new Map<number, ToolCall>();
        let finishReason: string | null = null;

        for await (const chunk of aiRouter.streamChat({
          model: activeAgent.defaultModel,
          fallbackModel: activeAgent.fallbackModel,
          messages: history,
          systemPrompt,
          tools: skills,
          temperature: activeAgent.modelParams?.temperature,
          topP: activeAgent.modelParams?.topP,
          maxTokens: activeAgent.modelParams?.maxTokens,
        })) {
          const choice = chunk.choices[0];

          // Accumulate text content
          const delta = choice.delta.content;
          if (delta) {
            fullContent += delta;
            updateLastMessage(threadId!, fullContent);
            if (!notified) {
              notified = true;
              triggerSound('imReceived', activeAgent.id);
              triggerNotification(activeAgent.name, fullContent);
            }
          }

          // Accumulate tool call deltas (OpenAI streaming format uses index)
          if (choice.delta.tool_calls) {
            for (const tc of choice.delta.tool_calls as any[]) {
              const idx: number = tc.index ?? 0;
              if (!toolCallMap.has(idx)) {
                toolCallMap.set(idx, {
                  id: tc.id ?? `tc_${idx}`,
                  type: 'function',
                  function: { name: tc.function?.name ?? '', arguments: '' },
                });
              }
              const existing = toolCallMap.get(idx)!;
              if (tc.id) existing.id = tc.id;
              if (tc.function?.name) existing.function.name = tc.function.name;
              if (tc.function?.arguments) existing.function.arguments += tc.function.arguments;
            }
          }

          if (chunk.usage) {
            capturedInputTokens += chunk.usage.prompt_tokens;
            capturedOutputTokens += chunk.usage.completion_tokens;
          }
          if (choice.finish_reason) finishReason = choice.finish_reason;
        }

        const toolCalls = Array.from(toolCallMap.values()).filter((tc) => tc.function.name);

        // No tool calls — this is the final response
        if (finishReason !== 'tool_calls' || toolCalls.length === 0) {
          await persistLastMessage(threadId!);
          finalContent = fullContent;
          break;
        }

        // Finalize assistant message with tool_calls (persists to DB)
        await finalizeAssistantMessage(threadId!, fullContent, toolCalls);

        // Guard against infinite loops
        if (round === MAX_TOOL_ROUNDS) {
          await addMessage(threadId!, {
            role: 'assistant',
            content: '⚠️ Maximum tool call rounds reached. Please rephrase your request.',
          });
          finalContent = fullContent;
          break;
        }

        // Execute tools in parallel with live progress updates
        setToolCallProgress(toolCalls.map((tc) => ({ id: tc.id, name: tc.function.name, status: 'running' })));
        const results = await executeParallel(toolCalls, (progress) => {
          setToolCallProgress([...progress]);
        });
        setToolCallProgress([]);

        // Add tool result messages to thread
        for (const result of results) {
          await addMessage(threadId!, {
            role: 'tool',
            content: result.content,
            tool_call_id: result.tool_call_id,
          });
        }
        // Loop continues — next round sends tool results back to AI
      }
      // ── End agentic loop ──────────────────────────────────────────────────

      // Record usage (global + per-thread)
      if (capturedInputTokens > 0 || capturedOutputTokens > 0) {
        useUsageStore.getState().recordUsage(activeAgent.id, activeAgent.defaultModel, capturedInputTokens, capturedOutputTokens).catch(console.warn);
        const sessionCost = calculateCost(activeAgent.defaultModel, capturedInputTokens, capturedOutputTokens);
        setThreadUsage((prev) => {
          const existing = prev[threadId!] ?? { inputTokens: 0, outputTokens: 0, cost: 0 };
          return {
            ...prev,
            [threadId!]: {
              inputTokens: existing.inputTokens + capturedInputTokens,
              outputTokens: existing.outputTokens + capturedOutputTokens,
              cost: existing.cost + sessionCost,
            },
          };
        });
      }

      // Save exchange as memory (non-blocking)
      if (finalContent) {
        const exchange = `User: ${userInput.slice(0, 300)}\nAssistant: ${finalContent.slice(0, 400)}`;
        embed(exchange).then((vec) => {
          if (vec) saveMemory(activeAgent.id, exchange, vec).catch(console.warn);
        }).catch(console.warn);
      }
    } catch (error) {
      console.error(error);
      updateLastMessage(threadId!, 'Error: ' + (error as Error).message);
      triggerSound('error', activeAgent.id);
    } finally {
      setIsTyping(false);
      setToolCallProgress([]);
    }
  };

  const openEditAgent = (id: string) => {
    setEditingAgentId(id);
    setIsAgentEditorOpen(true);
  };

  const openNewAgent = () => {
    setEditingAgentId(null);
    setIsAgentEditorOpen(true);
  };

  const handleCloseTab = (threadId: string) => {
    setOpenTabIds((prev) => prev.filter((id) => id !== threadId));
    if (activeThreadId === threadId) {
      const remaining = openTabIds.filter((id) => id !== threadId);
      setActiveThread(remaining.length > 0 ? remaining[remaining.length - 1] : null);
    }
  };

  const handleNewTab = () => {
    setActiveThread(null);
  };

  // Create a new group thread with the given agentIds
  const handleNewGroupChat = useCallback(async (agentIds: string[]) => {
    const names = agentIds
      .map((id) => agents.find((a) => a.id === id)?.name ?? id)
      .join(', ');
    const firstAgent = agents.find((a) => a.id === agentIds[0]);
    if (!firstAgent) return;
    const threadId = await addThread({
      agentId: firstAgent.id,
      agentIds,
      messages: [],
      title: `Group: ${names}`,
    });
    setActiveAgent(firstAgent.id);
    setActiveThread(threadId);
  }, [agents, addThread, setActiveAgent, setActiveThread]);

  // Double-click on buddy: create a fresh thread for that agent and open it
  const handleDoubleClickAgent = useCallback(async (agentId: string) => {
    const agent = agents.find((a) => a.id === agentId);
    if (!agent) return;
    setActiveAgent(agentId);
    const threadId = await addThread({
      agentId,
      messages: [],
      title: `Chat with ${agent.name}`,
    });
    setActiveThread(threadId);
  }, [agents, setActiveAgent, addThread, setActiveThread]);

  // Pop out the active thread into a new Tauri window
  const handlePopOut = useCallback(async (threadId: string, title: string) => {
    // Use absolute URL so Tauri resolves it correctly in both dev and production
    const popupUrl = `${window.location.origin}/?popup=1&thread=${encodeURIComponent(threadId)}`;
    try {
      // Try Tauri WebviewWindow API (v2)
      const { WebviewWindow } = await import('@tauri-apps/api/webviewWindow');
      const label = `popup-${threadId.replace(/[^a-zA-Z0-9-_]/g, '_')}`;

      // If a popup for this thread already exists, focus it instead of creating a duplicate
      const existing = await WebviewWindow.getByLabel(label);
      if (existing) {
        await existing.setFocus();
        return;
      }

      const storedBounds = (() => {
        try { return JSON.parse(localStorage.getItem(`popup-bounds-${threadId}`) ?? 'null'); } catch { return null; }
      })();
      new WebviewWindow(label, {
        url: popupUrl,
        title: `DX-Chat — ${title}`,
        width: storedBounds?.width ?? 500,
        height: storedBounds?.height ?? 700,
        x: storedBounds?.x,
        y: storedBounds?.y,
        resizable: true,
        decorations: true,
      });
    } catch {
      // Fallback: browser window.open (non-Tauri dev mode)
      window.open(popupUrl, `popup-${threadId}`, 'width=500,height=700,resizable=yes');
    }
  }, []);

  const handleCompact = async () => {
    if (!activeThread || !activeAgent || isCompacting || activeThread.messages.length < 2) return;
    setIsCompacting(true);
    try {
      const response = await aiRouter.chat({
        model: activeAgent.defaultModel,
        messages: activeThread.messages,
        systemPrompt:
          'Summarize this conversation concisely, preserving all key context, decisions, code, and information needed to continue the conversation. Be thorough but compact. Use markdown formatting.',
        maxTokens: 1500,
      });
      const summary = response.content;
      if (!summary) return;

      const summaryMessage = {
        role: 'assistant' as const,
        content: `📋 **Conversation Summary** *(compacted to save context)*\n\n${summary}\n\n---\n*Previous messages were summarized. Continue the conversation below.*`,
      };
      await replaceThreadMessages(activeThread.id, [summaryMessage]);

      // Record compact usage
      if (response.usage) {
        useUsageStore.getState().recordUsage(activeAgent.id, activeAgent.defaultModel, response.usage.prompt_tokens, response.usage.completion_tokens).catch(console.warn);
      }
      // Reset per-thread usage after compact
      setThreadUsage((prev) => ({ ...prev, [activeThread.id]: { inputTokens: 0, outputTokens: 0, cost: 0 } }));
    } catch (error) {
      console.error('Compact failed:', error);
    } finally {
      setIsCompacting(false);
    }
  };

  return (
    <div className="flex h-screen bg-aim-bg-primary text-aim-text-primary font-sans overflow-hidden">
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-aim-accent/60 to-transparent z-50" />
      {/* Buddy List Sidebar */}
      <BuddyList
        onSelectAgent={setActiveAgent}
        onDoubleClickAgent={handleDoubleClickAgent}
        onEditAgent={openEditAgent}
        onNewAgent={openNewAgent}
        onNewGroupChat={() => setIsGroupModalOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenNotifSettings={() => setIsNotifSettingsOpen(true)}
        onOpenSkins={() => setIsSkinsOpen(true)}
        onOpenUsage={() => setIsUsageDashboardOpen(true)}
        activeAgentId={activeAgentId}
        isCollapsed={isBuddyListCollapsed}
        onToggleCollapse={toggleBuddyList}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative">
        {/* Multi-chat tabs */}
        <ChatTabs
          threads={threads}
          openTabIds={openTabIds}
          activeTabId={activeThreadId}
          agents={agents}
          onSelectTab={setActiveThread}
          onCloseTab={handleCloseTab}
          onNewTab={handleNewTab}
        />

        {/* Provider connectivity warning banner */}
        {Object.entries(providerStatuses).some(([, s]) => s === 'error') && (
          <div className="px-3 py-1.5 bg-yellow-900/40 border-b border-yellow-700/50 flex items-center gap-2 text-xs text-yellow-300">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 flex-shrink-0" />
            <span>
              Provider unreachable:{' '}
              {Object.entries(providerStatuses)
                .filter(([, s]) => s === 'error')
                .map(([k]) => k)
                .join(', ')}
              . Check API keys in Settings.
            </span>
          </div>
        )}

        {activeThread ? (
          <>
            {/* Header */}
            <div className="px-4 py-3 border-b border-aim-border flex items-center justify-between bg-aim-bg-secondary">
              <div className="flex items-center gap-3">
                {activeThread.agentIds && activeThread.agentIds.length > 0 ? (
                  /* Group chat header */
                  <>
                    <div className="relative w-10 h-8 flex items-center">
                      <Users size={20} className="text-aim-accent" />
                    </div>
                    <div>
                      <div className="font-bold text-[length:--font-size-sm] text-aim-text-primary leading-tight">{activeThread.title}</div>
                      <div className="text-[length:--font-size-xs] text-aim-text-muted leading-tight mt-0.5">
                        {activeThread.agentIds.map((id) => agents.find((a) => a.id === id)?.name ?? id).join(', ')}
                      </div>
                    </div>
                  </>
                ) : (
                  /* Single-agent header */
                  <>
                    <Avatar
                      src={activeAgent.avatar}
                      alt={activeAgent.name}
                      size="lg"
                      status={activeAgent.status}
                      fallback={<Bot size={20} className="text-aim-text-muted" />}
                    />
                    <div>
                      <div className="font-bold text-[length:--font-size-sm] text-aim-text-primary leading-tight">{activeAgent.name}</div>
                      <div className="text-[length:--font-size-xs] text-aim-text-muted leading-tight mt-0.5 flex items-center gap-2">
                        <span className="flex items-center gap-1">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                            activeAgent.status === 'online' ? 'bg-aim-online' :
                            activeAgent.status === 'away' ? 'bg-aim-yellow' : 'bg-aim-offline'
                          }`} />
                          {activeAgent.status === 'online' ? 'Online' : activeAgent.status === 'away' ? 'Away' : 'Offline'}
                        </span>
                        {activeAgent.defaultModel && (
                          <span className="bg-aim-bg-surface border border-aim-border px-1.5 py-px rounded text-[10px] font-mono text-aim-text-muted">
                            {activeAgent.defaultModel}
                          </span>
                        )}
                        {activeAgent.soul && <span className="text-aim-text-muted">— {activeAgent.soul}</span>}
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors"
                  onClick={() => setIsSearchOpen(true)}
                  title="Search all conversations (Cmd+K)"
                >
                  <Search size={15} />
                </button>
                <button
                  className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors"
                  onClick={() => handlePopOut(activeThread.id, activeThread.title)}
                  title="Pop out to new window"
                >
                  <ExternalLink size={15} />
                </button>
                <button
                  className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors"
                  onClick={() => setIsHistoryOpen((v) => !v)}
                  title="Conversation history"
                >
                  <History size={15} />
                </button>
                {!(activeThread.agentIds && activeThread.agentIds.length > 0) && (
                  <button
                    className="p-1.5 hover:bg-aim-bg-surface rounded-[--radius-sm] text-aim-text-muted hover:text-aim-text-primary transition-colors"
                    onClick={() => openEditAgent(activeAgent.id)}
                    title="Edit agent"
                  >
                    <Edit2 size={15} />
                  </button>
                )}
              </div>
            </div>

            {/* Chat Window */}
            <ChatWindow
              messages={activeThread.messages}
              agent={activeAgent}
              agents={activeThread.agentIds ? agents : undefined}
              isTyping={isTyping}
              toolCallProgress={toolCallProgress}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col gap-5 relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-aim-accent/5 rounded-full blur-3xl" />
              <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-aim-bg-tertiary/30 rounded-full blur-3xl" />
            </div>

            {/* Card */}
            <div className="relative flex flex-col items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-aim-accent/15 blur-xl" />
                <div className="relative w-16 h-16 rounded-2xl bg-aim-bg-surface border border-aim-border/80 flex items-center justify-center shadow-lg">
                  {activeAgent?.avatar ? (
                    <img src={activeAgent.avatar} alt={activeAgent.name} className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    <Bot size={28} className="text-aim-text-muted" />
                  )}
                </div>
              </div>
              <div className="text-center">
                <p className="text-aim-text-primary text-[length:--font-size-base] font-semibold mb-1">
                  {activeAgent ? `Chat with ${activeAgent.name}` : 'Select an agent'}
                </p>
                <p className="text-aim-text-muted text-[length:--font-size-xs]">
                  {activeAgent ? 'Type a message below to start chatting' : 'Choose an agent from the Buddy List to begin'}
                </p>
              </div>
              {!activeAgent && (
                <button
                  onClick={openNewAgent}
                  className="bg-aim-accent hover:bg-aim-accent-hover text-aim-text-inverse px-4 py-2 rounded-[--radius-md] text-[length:--font-size-sm] font-medium transition-colors shadow-sm mt-1"
                >
                  Create New Agent
                </button>
              )}
            </div>
          </div>
        )}

        {/* Input — always visible when an agent is selected */}
        {activeAgent && (
          <div className="px-4 py-3 border-t border-aim-border bg-aim-bg-secondary">
            {/* Context bar — shown when a thread is active */}
            {activeThread && (() => {
              const msgs = activeThread.messages;
              const totalChars = msgs.reduce((sum, m) => sum + (typeof m.content === 'string' ? m.content.length : JSON.stringify(m.content).length), 0);
              const estTokens = Math.round(totalChars / 4);
              const usage = threadUsage[activeThread.id];
              const fmtTokens = estTokens >= 1000 ? `~${(estTokens / 1000).toFixed(1)}K` : `~${estTokens}`;
              return (
                <div className="flex items-center justify-between mb-2 px-0.5">
                  <div className="flex items-center gap-2 text-xs text-aim-text-dim">
                    <span title="Estimated context tokens">{fmtTokens} ctx tokens</span>
                    {usage && usage.cost > 0 && (
                      <>
                        <span className="text-aim-text-muted">·</span>
                        <span title="API cost this session">${usage.cost < 0.01 ? usage.cost.toFixed(5) : usage.cost.toFixed(4)} this session</span>
                        <span className="text-aim-text-muted">·</span>
                        <span title="Tokens this session">{usage.inputTokens.toLocaleString()} in / {usage.outputTokens.toLocaleString()} out</span>
                      </>
                    )}
                  </div>
                  <button
                    onClick={handleCompact}
                    disabled={isCompacting || msgs.length < 2}
                    className="flex items-center gap-1 text-xs font-medium text-aim-text-dim hover:text-aim-accent border border-aim-border hover:border-aim-accent/50 px-2 py-0.5 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Compact conversation to free context"
                  >
                    {isCompacting ? <Loader2 size={12} className="animate-spin" /> : <Scissors size={12} />}
                    {isCompacting ? 'Compacting…' : 'Compact'}
                  </button>
                </div>
              );
            })()}
            {/* Image preview strip */}
            {pendingImage && (
              <div className="mb-2 flex items-center gap-2">
                <div className="relative">
                  <img
                    src={pendingImage.previewUrl}
                    alt="Attachment"
                    className="h-16 w-auto rounded border border-aim-border object-cover max-w-[120px]"
                  />
                  <button
                    className="absolute -top-1.5 -right-1.5 bg-aim-bg-elevated border border-aim-border rounded-full p-0.5 text-aim-text-muted hover:text-aim-red transition-colors"
                    onClick={() => setPendingImage(null)}
                    title="Remove image"
                  >
                    <CloseIcon size={11} />
                  </button>
                </div>
                <span className="text-[10px] text-aim-text-muted">Image will be sent with your message</span>
              </div>
            )}
            <div className="relative">
              <textarea
                className="w-full bg-aim-bg-input border border-aim-border rounded-[--radius-lg] p-3 pr-20 text-aim-text-primary placeholder:text-aim-text-muted focus:outline-none focus:ring-1 focus:ring-aim-border-focus focus:border-aim-border-focus resize-none text-[length:--font-size-sm] transition-[border-color,box-shadow] leading-relaxed"
                placeholder={activeThread?.agentIds?.length ? 'Message group…' : `Message ${activeAgent.name}...`}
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
              {/* Attach image button */}
              <button
                className="absolute right-10 bottom-3 p-1.5 rounded-[--radius-sm] text-aim-text-muted hover:text-aim-accent transition-colors"
                onClick={() => imageInputRef.current?.click()}
                title="Attach image"
              >
                <Paperclip size={16} />
              </button>
              <button
                className={`absolute right-3 bottom-3 p-1.5 rounded-[--radius-sm] transition-all ${
                  input.trim() || pendingImage
                    ? 'text-aim-accent hover:bg-aim-accent-subtle'
                    : 'text-aim-text-muted'
                }`}
                onClick={handleSend}
                title="Send (Enter)"
              >
                <Send size={18} />
              </button>
            </div>
            <div className="flex items-center justify-between mt-1.5 px-0.5">
              <span className="text-xs text-aim-text-muted">Enter to send · Shift+Enter for new line</span>
              <div className="flex items-center gap-3">
                {isTyping && (
                  <span className="text-xs text-aim-accent animate-pulse">
                    {activeThread?.agentIds?.length
                      ? 'Agents are responding…'
                      : `${activeAgent.name} is thinking…`}
                  </span>
                )}
                <button
                  onClick={() => setIsHistoryOpen((v) => !v)}
                  className="flex items-center gap-1 text-xs font-medium text-aim-text-dim hover:text-aim-accent border border-aim-border hover:border-aim-accent/50 px-2 py-0.5 rounded transition-colors"
                  title="Browse conversation history"
                >
                  <History size={12} />
                  History
                </button>
              </div>
            </div>
          {/* Hidden file input for image attachment */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={handleImageAttach}
          />
          </div>
        )}

        {/* History panel */}
        <HistoryPanel
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          threads={threads}
          archivedThreads={archivedThreads}
          activeAgent={activeAgent}
          activeThreadId={activeThreadId}
          onSelectThread={(id) => {
            setActiveThread(id);
            if (!openTabIds.includes(id)) setOpenTabIds((prev) => [...prev, id]);
          }}
          onArchiveThread={archiveThread}
          onDeleteThread={deleteThread}
          onLoadArchived={loadArchivedThreads}
        />
      </div>

      <GroupChatModal
        isOpen={isGroupModalOpen}
        agents={agents}
        onClose={() => setIsGroupModalOpen(false)}
        onCreate={handleNewGroupChat}
      />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <AgentEditorModal isOpen={isAgentEditorOpen} onClose={() => setIsAgentEditorOpen(false)} agentId={editingAgentId} />
      <NotificationSettingsModal isOpen={isNotifSettingsOpen} onClose={() => setIsNotifSettingsOpen(false)} />
      <SkinModal isOpen={isSkinsOpen} onClose={() => setIsSkinsOpen(false)} />
      <UsageDashboard isOpen={isUsageDashboardOpen} onClose={() => setIsUsageDashboardOpen(false)} />
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectThread={(id) => {
          setActiveThread(id);
          if (!openTabIds.includes(id)) setOpenTabIds((prev) => [...prev, id]);
        }}
      />
    </div>
  );
};
