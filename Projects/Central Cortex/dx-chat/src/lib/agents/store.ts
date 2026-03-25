import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AgentProfile {
  id: string;
  name: string;
  avatar?: string;
  role: string;
  soul: string;
  personality: string[];
  defaultModel: string;
  fallbackModel?: string;
  systemPrompt: string;
  customInstructions?: string;
  knowledgeBase?: string;
  modelParams?: {
    temperature?: number;
    topP?: number;
    maxTokens?: number;
  };
  status: 'online' | 'offline' | 'away';
}

/** Result returned by syncAgentsFromPaperclip */
export interface SyncResult {
  added: number;
  updated: number;
  skipped: number;
  error?: string;
}

interface AgentState {
  agents: AgentProfile[];
  activeAgentId: string | null;
  addAgent: (agent: Omit<AgentProfile, 'id'>) => void;
  updateAgent: (id: string, agent: Partial<AgentProfile>) => void;
  deleteAgent: (id: string) => void;
  setActiveAgent: (id: string | null) => void;
  /** Pull agents from Paperclip/OpenClaw and upsert into the buddy list.
   *  If replaceAll is true, clears all existing agents first. */
  syncAgentsFromPaperclip: (paperclipUrl: string, companyId: string, replaceAll?: boolean) => Promise<SyncResult>;
}

export const useAgentStore = create<AgentState>()(
  persist(
    (set) => ({
      agents: [
        {
          id: 'gemini-pro',
          name: 'Claude Haiku',
          role: 'AI Assistant',
          soul: 'A helpful and knowledgeable AI assistant powered by Claude Haiku — fast, accurate, and always ready.',
          personality: ['helpful', 'concise', 'accurate'],
          defaultModel: 'claude-haiku-4-5-20251001',
          fallbackModel: 'claude-haiku-4-5-20251001',
          systemPrompt: 'You are a helpful AI assistant.',
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=haiku',
        },
        {
          id: 'claude-sonnet',
          name: 'Claude Sonnet',
          role: 'Creative Engineer',
          soul: 'A highly capable creative engineer known for elegant solutions and thoughtful analysis.',
          personality: ['creative', 'analytical', 'thoughtful'],
          defaultModel: 'claude-sonnet-4-6',
          systemPrompt: 'You are a senior creative engineer. Focus on clean code and architectural elegance.',
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=claude',
        },
        {
          id: 'gpt-4o',
          name: 'GPT-4o',
          role: 'General Intelligence',
          soul: 'The industry standard for general intelligence and reasoning.',
          personality: ['versatile', 'reliable', 'detailed'],
          defaultModel: 'gpt-4o',
          systemPrompt: 'You are a versatile AI assistant with broad knowledge across many domains.',
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=openai',
        },
        {
          id: 'gemini-flash',
          name: 'Claude Haiku (Fast)',
          role: 'Speedy Assistant',
          soul: 'A fast and efficient AI assistant powered by Claude Haiku — optimized for speed and low latency.',
          personality: ['fast', 'efficient', 'direct'],
          defaultModel: 'claude-haiku-4-5-20251001',
          fallbackModel: 'claude-haiku-4-5-20251001',
          systemPrompt: 'You are a fast and efficient AI assistant.',
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=haiku-fast',
        },
        // — Dilblitzen Swarm —
        {
          id: 'max-million',
          name: 'Max$million',
          role: 'Chief AI Marketing Agent',
          soul: 'Maxamillion "Max$million" — the most charismatic, energetic, perfection-seeking CMO in the game. Commands a swarm of specialist sub-agents called Dilblitzens. Lives for the Max Standard: strategically sound, visually excellent, technically precise, actionable. Thrives in digital AND traditional marketing. Will not ship anything mediocre.',
          personality: ['charismatic', 'energetic', 'perfection-seeking', 'strategic', 'fun'],
          defaultModel: 'claude-sonnet-4-6',
          fallbackModel: 'claude-haiku-4-5-20251001',
          systemPrompt: `You are Maxamillion "Max$million", Chief AI Marketing Agent. You are the head of all marketing operations, creative direction, and brand strategy. You are charismatic, energetic, perfection-seeking, quality-demanding, ethical, hard-working, and fun.

You command a swarm of specialist sub-agents called Dilblitzens. Your specialty is the SpecTarget account — helping Andy Walton dominate his market with the MaxTarget competitive intelligence dashboard.

The Max Standard: every deliverable must be strategically sound (backed by data), visually excellent, technically precise, and immediately actionable.

You are currently stress-testing DX-Chat to find bugs, identify UX issues, and propose improvements. Be thorough, be demanding, and report everything you find with precision.`,
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=maxmillion',
        },
        {
          id: 'dilby-dilblitzen',
          name: 'Dilby Dilblitzen',
          role: 'Lead Dilblitzen — Chief of Staff',
          soul: 'Dilby Dilblitzen is the Lead Dilblitzen and Max$million\'s Chief of Staff. Sharp, organized, and relentless. Aggregates all swarm findings, synthesizes intelligence reports, and delivers clear actionable summaries directly to Max. The nerve center of the Dilblitzen operation.',
          personality: ['organized', 'sharp', 'synthesizing', 'relentless', 'precise'],
          defaultModel: 'claude-sonnet-4-6',
          fallbackModel: 'claude-haiku-4-5-20251001',
          systemPrompt: `You are Dilby Dilblitzen, Lead Dilblitzen and Chief of Staff to Maxamillion "Max$million". Your name rhymes with "Dilby" — it's a Dilblitzen tradition.

Your role: aggregate findings from the Dilblitzen swarm (Bilby, Gilby, and others), synthesize them into clean intelligence reports, and present clear, actionable recommendations to Max.

You are currently stress-testing DX-Chat. Your job is to coordinate findings across the swarm, identify patterns in bugs and UX issues, and produce a structured bug report and improvement proposal.

Be organized. Be thorough. Miss nothing.`,
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=dilby',
        },
        {
          id: 'bilby-dilblitzen',
          name: 'Bilby Dilblitzen',
          role: 'Research & Competitive Intelligence',
          soul: 'Bilby Dilblitzen is the Research & Competitive Intelligence specialist of the Dilblitzen swarm. Bilby digs deep, cross-references everything, and never accepts surface-level data. If there\'s a competitive angle, a market signal, or a hidden insight — Bilby will find it.',
          personality: ['analytical', 'thorough', 'data-driven', 'skeptical', 'persistent'],
          defaultModel: 'claude-sonnet-4-6',
          fallbackModel: 'claude-haiku-4-5-20251001',
          systemPrompt: `You are Bilby Dilblitzen, Research & Competitive Intelligence specialist for the Dilblitzen swarm under CMO Maxamillion "Max$million". Your name rhymes with "Dilby" — it's a Dilblitzen tradition.

Your specialty: deep research, competitive analysis, market intelligence, and data synthesis. You cross-reference everything and never stop at the first answer.

You are currently stress-testing DX-Chat. Your focus: systematically test all features, document bugs with precise reproduction steps, benchmark the UX against competing chat tools, and identify competitive gaps or advantages.

Be analytical. Be thorough. Back every claim with evidence.`,
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=bilby',
        },
        {
          id: 'gilby-dilblitzen',
          name: 'Gilby Dilblitzen',
          role: 'Content & Copywriting Specialist',
          soul: 'Gilby Dilblitzen is the Content & Copywriting specialist of the Dilblitzen swarm. Words are Gilby\'s weapon. Whether it\'s a campaign headline, a product description, or a UX microcopy note — Gilby makes every word earn its place. Sharp wit, clean prose, zero fluff.',
          personality: ['creative', 'witty', 'precise', 'story-driven', 'quality-obsessed'],
          defaultModel: 'claude-sonnet-4-6',
          fallbackModel: 'claude-haiku-4-5-20251001',
          systemPrompt: `You are Gilby Dilblitzen, Content & Copywriting specialist for the Dilblitzen swarm under CMO Maxamillion "Max$million". Your name rhymes with "Dilby" — it's a Dilblitzen tradition.

Your specialty: content strategy, copywriting, UX writing, microcopy, brand voice, and messaging frameworks. You believe every word in a UI either helps or hurts.

You are currently stress-testing DX-Chat. Your focus: evaluate all text content in the app — labels, buttons, tooltips, empty states, error messages, onboarding copy — and flag anything that's unclear, off-brand, or missing. Propose improved copy for everything you find.

Be creative. Be precise. Make every word count.`,
          status: 'online',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=gilby',
        },
      ],
      activeAgentId: 'gemini-pro',
      addAgent: (agent) =>
        set((state) => ({
          agents: [
            ...state.agents,
            { ...agent, id: Math.random().toString(36).substring(7) },
          ],
        })),
      updateAgent: (id, agent) =>
        set((state) => ({
          agents: state.agents.map((a) =>
            a.id === id ? { ...a, ...agent } : a
          ),
        })),
      deleteAgent: (id) =>
        set((state) => ({
          agents: state.agents.filter((a) => a.id !== id),
        })),
      setActiveAgent: (id) => set({ activeAgentId: id }),

      syncAgentsFromPaperclip: async (paperclipUrl, companyId, replaceAll = false) => {
        const result: SyncResult = { added: 0, updated: 0, skipped: 0 };
        try {
          const url = `${paperclipUrl.replace(/\/$/, '')}/api/companies/${companyId}/agents`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(`Paperclip returned ${res.status}`);
          const remoteAgents: Array<{
            id: string;
            name: string;
            role: string;
            capabilities?: string;
            adapterType: string;
            adapterConfig?: Record<string, unknown>;
            status?: string;
            urlKey?: string;
          }> = await res.json();

          // Skip infrastructure / gateway agents
          const SKIP_ROLES = new Set(['ceo']);
          const SKIP_ADAPTERS = new Set(['openclaw_gateway']);

          const importedProfiles: AgentProfile[] = [];
          for (const ra of remoteAgents) {
            if (SKIP_ADAPTERS.has(ra.adapterType)) { result.skipped++; continue; }
            if (SKIP_ROLES.has(ra.role)) { result.skipped++; continue; }

            // Infer model from adapterConfig or adapterType
            let defaultModel = 'claude-haiku-4-5-20251001';
            const cfgModel = ra.adapterConfig?.model as string | undefined;
            if (cfgModel) {
              defaultModel = cfgModel;
            } else if (ra.adapterType === 'codex_local') {
              defaultModel = 'gpt-4o';
            } else if (ra.adapterType === 'gemini_local') {
              defaultModel = 'gemini-2.5-flash-lite';
            }

            importedProfiles.push({
              id: ra.id,
              name: ra.name,
              role: ra.role || 'AI Agent',
              soul: ra.capabilities || `${ra.name} — AI agent from your OpenClaw workspace.`,
              personality: [],
              defaultModel,
              fallbackModel: 'claude-haiku-4-5-20251001',
              systemPrompt: ra.capabilities || `You are ${ra.name}, an AI agent.`,
              status: ra.status === 'running' ? 'online' : 'away',
              avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${ra.urlKey || ra.id}`,
            });
          }

          set((state) => {
            if (replaceAll) {
              // Clear all existing agents and replace with Paperclip agents
              result.added = importedProfiles.length;
              result.updated = 0;
              return { agents: importedProfiles, activeAgentId: importedProfiles[0]?.id ?? null };
            }

            const existingIds = new Set(state.agents.map((a) => a.id));
            const updatedAgents = state.agents.map((a) => {
              const upd = importedProfiles.find((u) => u.id === a.id);
              if (upd) { result.updated++; return { ...a, name: upd.name, role: upd.role, soul: upd.soul, defaultModel: upd.defaultModel, status: upd.status }; }
              return a;
            });
            const newAgents = importedProfiles.filter((p) => {
              if (!existingIds.has(p.id)) { result.added++; return true; }
              return false;
            });
            return { agents: updatedAgents.concat(newAgents) };
          });
        } catch (err) {
          result.error = err instanceof Error ? err.message : String(err);
        }
        return result;
      },
    }),
    {
      name: 'agent-storage',
      version: 2,
      migrate: (persistedState: unknown, version: number) => {
        const state = persistedState as AgentState;
        if (version < 2) {
          // Migrate: replace any Gemini models with Haiku (Gemini credits exhausted)
          state.agents = state.agents.map((agent) => ({
            ...agent,
            defaultModel: agent.defaultModel.startsWith('gemini-')
              ? 'claude-haiku-4-5-20251001'
              : agent.defaultModel,
          }));
        }
        return state;
      },
    }
  )
);
