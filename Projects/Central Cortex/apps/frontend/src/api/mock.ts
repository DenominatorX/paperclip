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
  email: 'admin@example.com',
  role: 'owner',
  displayName: 'Admin',
  forcePasswordChange: true,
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

// ===== SETUP WIZARD TYPES & DATA =====

export interface SetupStep {
  id: string
  label: string
  done: boolean
}

export interface SetupStatus {
  completed: boolean
  steps: SetupStep[]
  completedAt: string | null
}

export interface HelpTopic {
  id: string
  title: string
  summary: string
  sections: { id: string; title: string }[]
}

export interface HelpSection {
  topicId: string
  sectionId: string
  title: string
  body: string
  updatedAt: string
}

export interface Tip {
  id: string
  screen: string
  dismissed: boolean
}

const MOCK_SETUP_STEPS: SetupStep[] = [
  { id: 'password_changed', label: 'Change default password', done: false },
  { id: 'profile_configured', label: 'Set display name', done: false },
  { id: 'provider_added', label: 'Add at least one API key', done: false },
  { id: 'tour_dismissed', label: 'Complete quick tour', done: false },
]

// In-memory mutable setup state (simulates D1 persistence during session)
let mockSetupSteps: SetupStep[] = MOCK_SETUP_STEPS.map((s) => ({ ...s }))
let mockSetupCompleted = false
let mockSetupCompletedAt: string | null = null

export const MOCK_HELP_TOPICS: HelpTopic[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    summary: 'Set up your account and run your first project.',
    sections: [
      { id: 'first-login', title: 'First Login & Password Change' },
      { id: 'add-api-key', title: 'Adding Your First API Key' },
      { id: 'create-project', title: 'Creating a Project' },
    ],
  },
  {
    id: 'dx-framework',
    title: 'DX-Framework',
    summary: 'Understand the 7-phase project lifecycle pipeline.',
    sections: [
      { id: 'phases', title: 'Phases Overview' },
      { id: 'tier-modes', title: 'Tier Modes (Low / Medium / High / Premium)' },
      { id: 'phase-gates', title: 'Phase Gates & Validation' },
    ],
  },
  {
    id: 'provider-hub',
    title: 'Provider Hub',
    summary: 'Manage API keys and model assignments.',
    sections: [
      { id: 'add-provider', title: 'Adding a Provider' },
      { id: 'model-assignment', title: 'Assigning Models to Phases' },
    ],
  },
  {
    id: 'project-board',
    title: 'Project Board',
    summary: 'Track and manage issues across phases.',
    sections: [
      { id: 'kanban', title: 'Kanban Board Overview' },
      { id: 'issue-lifecycle', title: 'Issue Lifecycle & Status' },
    ],
  },
]

const MOCK_HELP_CONTENT: Record<string, Record<string, string>> = {
  'getting-started': {
    'first-login': `## First Login & Password Change\n\nWhen you first log in to Central Cortex, you'll be prompted to change your default password. This is required before you can access the full platform.\n\n**Steps:**\n1. Enter your email address and the temporary password provided by your administrator\n2. You'll be redirected to the password change screen\n3. Choose a strong password (min 8 characters, uppercase, number)\n4. Click **Save** — you'll be returned to the dashboard\n\nYour new password is stored securely and your session will persist until you log out.`,
    'add-api-key': `## Adding Your First API Key\n\nCentral Cortex routes AI tasks to LLM providers. You need at least one API key to run projects.\n\n**Steps:**\n1. Navigate to **Provider Hub** in the left sidebar\n2. Find your preferred provider (OpenAI, Anthropic, etc.)\n3. Click the key icon next to the provider\n4. Paste your API key and click **Save**\n5. Click **Test** to verify the key works\n\nKeys are stored encrypted in your Cloudflare KV vault.`,
    'create-project': `## Creating a Project\n\nProjects are the core unit of work in Central Cortex. Each project moves through the DX-Framework's 7-phase pipeline.\n\n**Steps:**\n1. Click **Projects** in the sidebar\n2. Click **New Project**\n3. Fill in the project name and description\n4. Choose your starting tier (Low / Medium / High / Premium)\n5. Click **Create** — your project board is ready\n\nYou can use the **Conversational Wizard** (plain language) or **Advanced Mode** (full control) to configure your project pipeline.`,
  },
  'dx-framework': {
    phases: `## DX-Framework Phases\n\nEvery project in Central Cortex follows the 7-phase DX-Framework pipeline:\n\n| Phase | Name | Description |\n|-------|------|-------------|\n| 0 | Discovery | Requirements gathering and problem definition |\n| 1 | Architecture | System design and ADR creation |\n| 2 | Backend | API and data layer implementation |\n| 3 | Frontend | UI implementation |\n| 4 | Integration | Connecting frontend to backend |\n| 5 | QA | Testing and quality assurance |\n| 6 | Deploy | Production deployment |\n\nEach phase has a **phase gate** — a set of criteria that must be met before advancing.`,
    'tier-modes': `## Tier Modes\n\nTier modes control the intensity of agent activity and cost per phase:\n\n- **Low** — Minimal automation, manual review at each gate\n- **Medium** — Balanced automation with key checkpoints\n- **High** — Full automation with automated gate validation\n- **Premium** — Maximum capability, parallel agent execution\n\nYou can set a global tier and override per-phase in the Advanced mode wizard.`,
    'phase-gates': `## Phase Gates & Validation\n\nPhase gates prevent advancement to the next phase until defined criteria are satisfied.\n\n**Gate types:**\n- Checklist items (manually checked by owner)\n- Automated tests passing\n- Agent review sign-off\n- Budget threshold not exceeded\n\nGates are configured in the DX-Framework wizard and can be edited at any time.`,
  },
  'provider-hub': {
    'add-provider': `## Adding a Provider\n\nCentral Cortex supports 10+ LLM providers. Each provider has a different cost profile and model selection.\n\n**Supported providers:** OpenAI, Anthropic, Google Gemini, Mistral, Cohere, Groq, Perplexity, Together AI, Fireworks AI, and more.\n\nTo add a provider:\n1. Go to **Provider Hub**\n2. Click the **+** button on the provider card\n3. Enter your API key\n4. Click **Test** to verify connectivity\n5. Assign models to phases in the **Model Assignment** tab`,
    'model-assignment': `## Assigning Models to Phases\n\nYou can assign a specific model to each phase of the DX-Framework pipeline, optimizing for cost vs. capability.\n\n**Example configuration:**\n- Discovery & Architecture: \`claude-opus-4-6\` (high reasoning)\n- Backend & Frontend: \`claude-sonnet-4-6\` (balanced)\n- QA: \`claude-haiku-4-5\` (fast, cost-efficient)\n\nModel assignments are set per-project and can be overridden per-phase.`,
  },
  'project-board': {
    kanban: `## Kanban Board Overview\n\nThe project board shows all issues grouped by status in a Kanban layout.\n\n**Columns:**\n- **Backlog** — Not yet prioritized\n- **To Do** — Ready to start\n- **In Progress** — Actively being worked\n- **In Review** — Awaiting review/approval\n- **Done** — Completed\n- **Blocked** — Waiting on external dependency\n\nDrag cards between columns to update status.`,
    'issue-lifecycle': `## Issue Lifecycle & Status\n\nIssues flow through standard statuses:\n\n\`backlog → todo → in_progress → in_review → done\`\n\nAgents check out issues before working, preventing conflicts. If an agent is blocked, it marks the issue \`blocked\` with an explanation and escalates.`,
  },
}

let mockTips: Tip[] = [
  { id: 'dashboard_welcome', screen: 'dashboard', dismissed: false },
  { id: 'dx_pipeline_intro', screen: 'dx-framework', dismissed: false },
  { id: 'provider_hub_intro', screen: 'provider-hub', dismissed: false },
]

// ===== MOCK API CLIENT =====

const MOCK_CREDENTIALS = { email: 'admin@example.com', password: 'Password123!' }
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

  async changePassword(currentPassword: string, _newPassword: string): Promise<void> {
    await delay()
    if (currentPassword !== MOCK_CREDENTIALS.password) {
      throw new Error('INVALID_CURRENT_PASSWORD')
    }
    MOCK_USER.forcePasswordChange = false
  },

  async getSetupStatus(): Promise<SetupStatus> {
    await delay(100)
    return {
      completed: mockSetupCompleted,
      steps: mockSetupSteps.map((s) => ({ ...s })),
      completedAt: mockSetupCompletedAt,
    }
  },

  async completeSetupStep(stepId: string): Promise<{ stepId: string; done: boolean; setupCompleted: boolean }> {
    await delay(150)
    const step = mockSetupSteps.find((s) => s.id === stepId)
    if (!step) throw new Error('INVALID_STEP_ID')
    step.done = true
    const allDone = mockSetupSteps.every((s) => s.done)
    if (allDone) {
      mockSetupCompleted = true
      mockSetupCompletedAt = new Date().toISOString()
    }
    return { stepId, done: true, setupCompleted: allDone }
  },

  async skipSetup(): Promise<{ completed: boolean; completedAt: string }> {
    await delay(150)
    mockSetupSteps.forEach((s) => (s.done = true))
    mockSetupCompleted = true
    mockSetupCompletedAt = new Date().toISOString()
    return { completed: true, completedAt: mockSetupCompletedAt }
  },

  async getHelpTopics(): Promise<{ topics: HelpTopic[] }> {
    await delay(150)
    return { topics: MOCK_HELP_TOPICS }
  },

  async getHelpSection(topicId: string, sectionId: string): Promise<HelpSection> {
    await delay(200)
    const topic = MOCK_HELP_TOPICS.find((t) => t.id === topicId)
    const body = MOCK_HELP_CONTENT[topicId]?.[sectionId]
    if (!topic || !body) throw new Error('SECTION_NOT_FOUND')
    const section = topic.sections.find((s) => s.id === sectionId)
    return {
      topicId,
      sectionId,
      title: section?.title ?? sectionId,
      body,
      updatedAt: '2026-03-27T00:00:00Z',
    }
  },

  async getTips(): Promise<{ tips: Tip[] }> {
    await delay(100)
    return { tips: mockTips.map((t) => ({ ...t })) }
  },

  async dismissTip(tipId: string): Promise<{ tipId: string; dismissed: boolean }> {
    await delay(100)
    const tip = mockTips.find((t) => t.id === tipId)
    if (!tip) throw new Error('TIP_NOT_FOUND')
    tip.dismissed = true
    return { tipId, dismissed: true }
  },
}
