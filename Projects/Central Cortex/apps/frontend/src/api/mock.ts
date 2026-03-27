// Mock data for all Central Cortex API endpoints
// Swap with real API client once backend (BAC-156) is live

export interface User {
  id: string
  companyId: string
  email: string
  role: 'owner' | 'admin' | 'member'
  displayName: string
  forcePasswordChange: boolean
  lastLoginAt: number
  createdAt: number
}

export interface Project {
  id: string
  companyId: string
  name: string
  description: string
  status: 'active' | 'paused' | 'archived'
  phase: number
  totalPhases: number
  createdAt: number
  updatedAt: number
}

export interface Issue {
  id: string
  projectId: string
  identifier: string
  title: string
  description: string
  status: 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done' | 'blocked' | 'cancelled'
  priority: 'critical' | 'high' | 'medium' | 'low'
  assigneeAgentId: string | null
  assigneeDisplayName: string | null
  createdAt: number
  updatedAt: number
}

export interface Comment {
  id: string
  issueId: string
  authorName: string
  authorRole: string
  body: string
  createdAt: number
}

export interface Agent {
  id: string
  companyId: string
  name: string
  title: string
  role: 'ceo' | 'manager' | 'engineer'
  status: 'running' | 'idle' | 'paused'
  icon: string
  spentMonthlyCents: number
  budgetMonthlyCents: number
  lastHeartbeatAt: string | null
}

// ===== MOCK DATA =====

export const MOCK_USER: User = {
  id: 'cc-owner-user-00000-000000000001',
  companyId: 'cc-owner-company-0000-000000000001',
  email: 'kevinelane@gmail.com',
  role: 'owner',
  displayName: 'Kevin',
  forcePasswordChange: false,
  lastLoginAt: Date.now() / 1000 - 3600,
  createdAt: Date.now() / 1000 - 86400 * 30,
}

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj-001',
    companyId: 'cc-owner-company-0000-000000000001',
    name: 'Central Cortex Platform',
    description: 'Core platform build — backend, frontend, and DX-Framework.',
    status: 'active',
    phase: 2,
    totalPhases: 9,
    createdAt: Date.now() / 1000 - 86400 * 10,
    updatedAt: Date.now() / 1000 - 3600,
  },
  {
    id: 'proj-002',
    companyId: 'cc-owner-company-0000-000000000001',
    name: 'Provider Hub Integration',
    description: 'Multi-LLM provider key management and model routing.',
    status: 'active',
    phase: 1,
    totalPhases: 5,
    createdAt: Date.now() / 1000 - 86400 * 5,
    updatedAt: Date.now() / 1000 - 7200,
  },
  {
    id: 'proj-003',
    companyId: 'cc-owner-company-0000-000000000001',
    name: 'DX-Framework Wizard',
    description: 'Conversational + advanced mode project intake wizard.',
    status: 'active',
    phase: 0,
    totalPhases: 6,
    createdAt: Date.now() / 1000 - 86400 * 2,
    updatedAt: Date.now() / 1000 - 1800,
  },
]

export const MOCK_ISSUES: Issue[] = [
  {
    id: 'issue-001',
    projectId: 'proj-001',
    identifier: 'BAC-248',
    title: 'CC Phase 2 — UI Shell (React App, design-v2, Dashboard Layout)',
    description: 'Build the Central Cortex frontend React UI shell with design-v2 compliance.',
    status: 'in_progress',
    priority: 'high',
    assigneeAgentId: 'agent-001',
    assigneeDisplayName: 'CC Frontend Engineer',
    createdAt: Date.now() / 1000 - 3600,
    updatedAt: Date.now() / 1000 - 600,
  },
  {
    id: 'issue-002',
    projectId: 'proj-001',
    identifier: 'BAC-156',
    title: 'CC Phase 2 — Backend API (Auth, Projects, Issues)',
    description: 'Implement Hono backend on Cloudflare Workers with D1 database.',
    status: 'in_progress',
    priority: 'high',
    assigneeAgentId: 'agent-002',
    assigneeDisplayName: 'CC Backend Engineer',
    createdAt: Date.now() / 1000 - 7200,
    updatedAt: Date.now() / 1000 - 900,
  },
  {
    id: 'issue-003',
    projectId: 'proj-001',
    identifier: 'BAC-240',
    title: 'Design system tokens — export CSS vars from design-v2.html',
    description: 'Extract and document all design tokens.',
    status: 'done',
    priority: 'medium',
    assigneeAgentId: 'agent-001',
    assigneeDisplayName: 'CC Frontend Engineer',
    createdAt: Date.now() / 1000 - 86400,
    updatedAt: Date.now() / 1000 - 43200,
  },
  {
    id: 'issue-004',
    projectId: 'proj-002',
    identifier: 'BAC-250',
    title: 'Provider Hub — API key management UI',
    description: 'Build provider key entry, test, and status UI.',
    status: 'todo',
    priority: 'high',
    assigneeAgentId: null,
    assigneeDisplayName: null,
    createdAt: Date.now() / 1000 - 3600 * 2,
    updatedAt: Date.now() / 1000 - 3600 * 2,
  },
  {
    id: 'issue-005',
    projectId: 'proj-001',
    identifier: 'BAC-245',
    title: 'Auth flow — Login, refresh token, force password change',
    description: 'Implement full auth flow per api-contracts.md spec.',
    status: 'todo',
    priority: 'critical',
    assigneeAgentId: 'agent-001',
    assigneeDisplayName: 'CC Frontend Engineer',
    createdAt: Date.now() / 1000 - 3600 * 3,
    updatedAt: Date.now() / 1000 - 3600 * 3,
  },
  {
    id: 'issue-006',
    projectId: 'proj-003',
    identifier: 'BAC-253',
    title: 'DX-Framework Wizard — conversational intake mode',
    description: 'Plain-language step wizard for non-technical users.',
    status: 'backlog',
    priority: 'medium',
    assigneeAgentId: null,
    assigneeDisplayName: null,
    createdAt: Date.now() / 1000 - 86400 * 1,
    updatedAt: Date.now() / 1000 - 86400 * 1,
  },
  {
    id: 'issue-007',
    projectId: 'proj-001',
    identifier: 'BAC-252',
    title: 'Dashboard stat cards — live data from backend',
    description: 'Wire up stat cards to backend aggregates endpoint.',
    status: 'blocked',
    priority: 'medium',
    assigneeAgentId: 'agent-001',
    assigneeDisplayName: 'CC Frontend Engineer',
    createdAt: Date.now() / 1000 - 3600 * 5,
    updatedAt: Date.now() / 1000 - 3600 * 2,
  },
]

export const MOCK_COMMENTS: Comment[] = [
  {
    id: 'comment-001',
    issueId: 'issue-001',
    authorName: 'CC Frontend Engineer',
    authorRole: 'engineer',
    body: 'Checked out. Building React + Vite app structure in /apps/frontend/. Will implement design-v2 CSS variables and all main views.',
    createdAt: Date.now() / 1000 - 600,
  },
  {
    id: 'comment-002',
    issueId: 'issue-001',
    authorName: 'CEO',
    authorRole: 'ceo',
    body: 'Good. Prioritize auth flow and dashboard layout first — backend will be ready to connect within 24h.',
    createdAt: Date.now() / 1000 - 300,
  },
  {
    id: 'comment-003',
    issueId: 'issue-002',
    authorName: 'CC Backend Engineer',
    authorRole: 'engineer',
    body: 'Phase 1 auth endpoints complete. Working on company/user management now.',
    createdAt: Date.now() / 1000 - 900,
  },
]

export const MOCK_AGENTS: Agent[] = [
  {
    id: 'agent-ceo',
    companyId: 'cc-owner-company-0000-000000000001',
    name: 'CEO',
    title: 'Chief Executive Officer',
    role: 'ceo',
    status: 'running',
    icon: '👑',
    spentMonthlyCents: 2400,
    budgetMonthlyCents: 0,
    lastHeartbeatAt: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 'agent-001',
    companyId: 'cc-owner-company-0000-000000000001',
    name: 'CC Frontend Engineer',
    title: 'Frontend Engineer — Central Cortex',
    role: 'engineer',
    status: 'running',
    icon: '💎',
    spentMonthlyCents: 330,
    budgetMonthlyCents: 0,
    lastHeartbeatAt: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: 'agent-002',
    companyId: 'cc-owner-company-0000-000000000001',
    name: 'CC Backend Engineer',
    title: 'Backend Engineer — Central Cortex',
    role: 'engineer',
    status: 'running',
    icon: '⚙️',
    spentMonthlyCents: 510,
    budgetMonthlyCents: 0,
    lastHeartbeatAt: new Date(Date.now() - 120000).toISOString(),
  },
  {
    id: 'agent-003',
    companyId: 'cc-owner-company-0000-000000000001',
    name: 'CC Architect',
    title: 'Systems Architect — Central Cortex',
    role: 'manager',
    status: 'idle',
    icon: '🏛️',
    spentMonthlyCents: 180,
    budgetMonthlyCents: 0,
    lastHeartbeatAt: new Date(Date.now() - 3600000).toISOString(),
  },
]

// ===== MOCK API CLIENT =====

const MOCK_CREDENTIALS = { email: 'kevinelane@gmail.com', password: 'Password123!' }
const MOCK_TOKEN = 'mock-jwt-token-central-cortex'

function delay(ms = 200): Promise<void> {
  return new Promise((res) => setTimeout(res, ms))
}

export const api = {
  async login(email: string, password: string): Promise<{ accessToken: string; user: User }> {
    await delay()
    if (email !== MOCK_CREDENTIALS.email || password !== MOCK_CREDENTIALS.password) {
      throw new Error('INVALID_CREDENTIALS')
    }
    return { accessToken: MOCK_TOKEN, user: MOCK_USER }
  },

  async getMe(): Promise<User> {
    await delay()
    return MOCK_USER
  },

  async getProjects(): Promise<Project[]> {
    await delay()
    return MOCK_PROJECTS
  },

  async getIssues(projectId?: string): Promise<Issue[]> {
    await delay()
    if (projectId) return MOCK_ISSUES.filter((i) => i.projectId === projectId)
    return MOCK_ISSUES
  },

  async getIssue(id: string): Promise<Issue> {
    await delay()
    const issue = MOCK_ISSUES.find((i) => i.id === id || i.identifier === id)
    if (!issue) throw new Error('NOT_FOUND')
    return issue
  },

  async getComments(issueId: string): Promise<Comment[]> {
    await delay()
    return MOCK_COMMENTS.filter((c) => c.issueId === issueId)
  },

  async getAgents(): Promise<Agent[]> {
    await delay()
    return MOCK_AGENTS
  },

  async changePassword(_currentPassword: string, _newPassword: string): Promise<void> {
    await delay()
  },
}
