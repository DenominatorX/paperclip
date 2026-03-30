/**
 * Central Cortex — Real API Client
 * Replaces mock.ts with actual HTTP calls to /api/*
 * Re-exports all types from mock.ts for compatibility.
 */

// Re-export types so consumers can keep importing from either file
export type {
  User,
  Project,
  Issue,
  Comment,
  Agent,
  SetupStep,
  SetupStatus,
  HelpTopic,
  HelpSection,
  Tip,
} from './mock'

import type { User, Project, Issue, Comment, Agent, SetupStatus, HelpTopic, HelpSection, Tip } from './mock'

// ===== TOKEN MANAGEMENT =====

const STORAGE_KEY = 'cc-auth'

function getToken(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return (JSON.parse(raw) as { state?: { token?: string } })?.state?.token ?? null
  } catch {
    return null
  }
}

function updateStoredToken(token: string) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const existing = raw
      ? (JSON.parse(raw) as { state: Record<string, unknown>; version?: number })
      : { state: {} }
    existing.state.token = token
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))
  } catch {}
}

function parseJwtPayload(token: string): Record<string, unknown> {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(b64)) as Record<string, unknown>
  } catch {
    return {}
  }
}

export function getCompanyIdFromToken(): string {
  return getCompanyId()
}

function getCompanyId(): string {
  const token = getToken()
  if (!token) return ''
  return (parseJwtPayload(token).cid as string) ?? ''
}

// ===== FETCH WITH AUTO-REFRESH =====

let refreshPromise: Promise<string | null> | null = null

export async function withAuth(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> ?? {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  let res = await fetch(path, { ...init, headers })

  if (res.status === 401 && token) {
    // Deduplicate concurrent refresh attempts
    if (!refreshPromise) {
      refreshPromise = fetch('/api/auth/refresh', { method: 'POST' })
        .then(async (r) => {
          if (r.ok) {
            const { accessToken } = await r.json() as { accessToken: string }
            updateStoredToken(accessToken)
            return accessToken
          }
          localStorage.removeItem(STORAGE_KEY)
          window.dispatchEvent(new CustomEvent('cc:unauthorized'))
          return null
        })
        .catch(() => null)
        .finally(() => { refreshPromise = null })
    }

    const newToken = await refreshPromise
    if (newToken) {
      const retryHeaders = { ...headers, Authorization: `Bearer ${newToken}` }
      res = await fetch(path, { ...init, headers: retryHeaders })
    }
  }

  return res
}

async function apiGet<T>(path: string): Promise<T> {
  const res = await withAuth(path)
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'REQUEST_FAILED' })) as { error: string }
    throw new Error(body.error ?? 'REQUEST_FAILED')
  }
  return res.json() as Promise<T>
}

async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await withAuth(path, {
    method: 'POST',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const b = await res.json().catch(() => ({ error: 'REQUEST_FAILED' })) as { error: string }
    throw new Error(b.error ?? 'REQUEST_FAILED')
  }
  return res.json() as Promise<T>
}

// ===== TIPS — no real endpoint yet, in-memory only =====

const tipsState: Tip[] = [
  { id: 'dashboard_welcome', screen: 'dashboard', dismissed: false },
  { id: 'dx_pipeline_intro', screen: 'dx-framework', dismissed: false },
  { id: 'provider_hub_intro', screen: 'provider-hub', dismissed: false },
]

// ===== ADAPTERS =====
// Real API shapes differ from the mock interface — adapt here.

type RawRecord = Record<string, unknown>

function adaptIssue(r: RawRecord): Issue {
  return {
    id: r.id as string,
    projectId: (r.projectId as string) ?? '',
    identifier: (r.identifier as string) ?? `CC-${r.issueNumber as number}`,
    title: r.title as string,
    description: (r.description as string) ?? '',
    status: r.status as Issue['status'],
    priority: r.priority as Issue['priority'],
    assigneeAgentId: (r.assigneeAgentId as string | null) ?? null,
    assigneeDisplayName: null,
    createdAt: r.createdAt as number,
    updatedAt: r.updatedAt as number,
  }
}

function adaptComment(r: RawRecord): Comment {
  return {
    id: r.id as string,
    issueId: r.issueId as string,
    authorName: (r.authorId as string) ?? 'Agent',
    authorRole: 'member',
    body: r.body as string,
    createdAt: r.createdAt as number,
  }
}

function adaptAgent(r: RawRecord): Agent {
  return {
    id: r.id as string,
    companyId: r.companyId as string,
    name: r.name as string,
    title: r.name as string,
    role: (r.role as Agent['role']) ?? 'engineer',
    status: (r.status as Agent['status']) ?? 'idle',
    icon: '◉',
    spentMonthlyCents: (r.spentCents as number) ?? 0,
    budgetMonthlyCents: (r.budgetCents as number) ?? 0,
    lastHeartbeatAt: r.lastHeartbeat
      ? new Date((r.lastHeartbeat as number) * 1000).toISOString()
      : null,
  }
}

// ===== API =====

export const api = {
  async login(email: string, password: string): Promise<{ accessToken: string; user: User }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: 'LOGIN_FAILED' })) as { error: string }
      throw new Error(body.error ?? 'LOGIN_FAILED')
    }
    type LoginResp = { accessToken: string; user: Omit<User, 'companyId' | 'lastLoginAt' | 'createdAt'> }
    const data = await res.json() as LoginResp
    const claims = parseJwtPayload(data.accessToken)
    const user: User = {
      ...data.user,
      companyId: (claims.cid as string) ?? '',
      lastLoginAt: Math.floor(Date.now() / 1000),
      createdAt: 0,
    }
    return { accessToken: data.accessToken, user }
  },

  async getMe(): Promise<User> {
    return apiGet<User>('/api/users/me')
  },

  async getProjects(): Promise<Project[]> {
    const cid = getCompanyId()
    if (!cid) return []
    const data = await apiGet<{ projects?: Project[] }>(`/api/companies/${cid}/projects`)
    return data.projects ?? []
  },

  async getIssues(projectId?: string): Promise<Issue[]> {
    const cid = getCompanyId()
    if (!cid) return []
    const qs = projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''
    const rows = await apiGet<RawRecord[]>(`/api/companies/${cid}/issues${qs}`)
    return rows.map(adaptIssue)
  },

  async getIssue(id: string): Promise<Issue> {
    const cid = getCompanyId()
    const row = await apiGet<RawRecord>(`/api/companies/${cid}/issues/${encodeURIComponent(id)}`)
    return adaptIssue(row)
  },

  async getComments(issueId: string): Promise<Comment[]> {
    const cid = getCompanyId()
    const rows = await apiGet<RawRecord[]>(`/api/companies/${cid}/issues/${encodeURIComponent(issueId)}/comments`)
    return rows.map(adaptComment)
  },

  async createProject(data: { name: string; description?: string; tier?: string; totalPhases?: number; budgetCents?: number }): Promise<Project> {
    const cid = getCompanyId()
    return apiPost<Project>(`/api/companies/${cid}/projects`, data)
  },

  async createIssue(data: { title: string; description?: string; priority: Issue['priority']; status: Issue['status'] }): Promise<Issue> {
    const cid = getCompanyId()
    const row = await apiPost<RawRecord>(`/api/companies/${cid}/issues`, data)
    return adaptIssue(row)
  },

  async getAgents(): Promise<Agent[]> {
    const cid = getCompanyId()
    if (!cid) return []
    const rows = await apiGet<RawRecord[]>(`/api/companies/${cid}/agents`)
    return rows.map(adaptAgent)
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiPost('/api/auth/change-password', { currentPassword, newPassword })
  },

  async logout(): Promise<void> {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
  },

  async getSetupStatus(): Promise<SetupStatus> {
    return apiGet<SetupStatus>('/api/setup/status')
  },

  async completeSetupStep(stepId: string): Promise<{ stepId: string; done: boolean; setupCompleted: boolean }> {
    return apiPost('/api/setup/step', { stepId })
  },

  async skipSetup(): Promise<{ completed: boolean; completedAt: string }> {
    return apiPost('/api/setup/complete')
  },

  async getHelpTopics(): Promise<{ topics: HelpTopic[] }> {
    return apiGet('/api/help/topics')
  },

  async getHelpSection(topicId: string, sectionId: string): Promise<HelpSection> {
    return apiGet(`/api/help/topics/${encodeURIComponent(topicId)}/sections/${encodeURIComponent(sectionId)}`)
  },

  async getTips(): Promise<{ tips: Tip[] }> {
    return { tips: tipsState.map((t) => ({ ...t })) }
  },

  async dismissTip(tipId: string): Promise<{ tipId: string; dismissed: boolean }> {
    const tip = tipsState.find((t) => t.id === tipId)
    if (tip) tip.dismissed = true
    return { tipId, dismissed: true }
  },
}
