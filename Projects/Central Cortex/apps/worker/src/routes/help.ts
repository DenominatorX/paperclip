/**
 * Central Cortex — Help / User Guide Routes (Phase 6)
 * GET  /api/help/topics
 * GET  /api/help/topics/{topicId}/sections/{sectionId}
 *
 * Content is static — sourced inline from user-guide-v2 spec.
 * No DB reads needed; all content is bundled with the Worker.
 */

import { Hono } from "hono";
import type { Env } from "../types";

const help = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Static guide content
// ---------------------------------------------------------------------------

interface Section {
  id: string;
  title: string;
  body: string;
}

interface Topic {
  id: string;
  title: string;
  summary: string;
  sections: Section[];
}

const GUIDE: Topic[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    summary: "Set up your account and run your first project.",
    sections: [
      {
        id: "first-login",
        title: "First Login & Password Change",
        body: `## First Login

When you first log in with \`kevinelane@gmail.com\` and the default password, Central Cortex will prompt you to change your password immediately.

1. Enter your new password (min 8 characters, at least one uppercase, one number, one special character).
2. Confirm your new password.
3. Click **Save Password** — you will be returned to the dashboard.

Your account is now secure. All subsequent logins use your new password.`,
      },
      {
        id: "add-api-key",
        title: "Adding Your First API Key",
        body: `## Adding Your First API Key

Central Cortex requires at least one AI provider API key to run pipelines.

1. Navigate to **Provider Hub** from the sidebar.
2. Click **Add Provider** and select a provider (e.g., Anthropic, OpenAI, OpenRouter).
3. Paste your API key into the key field.
4. Click **Save** — the key is stored encrypted in Cloudflare KV.

Once saved, the provider will show a green **Active** status and its models will become available for pipeline assignment.`,
      },
      {
        id: "create-project",
        title: "Creating a Project",
        body: `## Creating a Project

Projects are the top-level containers for DX-Framework pipeline runs.

1. Click **New Project** in the Projects sidebar section.
2. Enter a project title and optional description.
3. Select a **Tier Mode** (Low / Medium / High / Premium) based on complexity.
4. Click **Create** — your project is created in \`draft\` status.
5. Click **Activate** to start the DX-Framework pipeline for that project.

Once activated, the Main Oracle scores project complexity and the 7-phase pipeline begins.`,
      },
    ],
  },
  {
    id: "dx-framework",
    title: "DX-Framework",
    summary: "Understand the 7-phase project lifecycle pipeline.",
    sections: [
      {
        id: "phases",
        title: "Phases Overview",
        body: `## DX-Framework Phases

Every project runs through 7 ordered phases:

| # | Phase | Description |
|---|-------|-------------|
| 1 | Discovery | Requirements gathering and scope definition |
| 2 | Architecture | System design and ADR creation |
| 3 | Implementation | Core development work |
| 4 | Integration | Component assembly and API wiring |
| 5 | QA | Testing, validation, and gate review |
| 6 | Deployment | Production release and smoke tests |
| 7 | Retrospective | Analytics, lessons learned, closure |

Phases advance only after the phase gate is approved.`,
      },
      {
        id: "tier-modes",
        title: "Tier Modes (Low / Medium / High / Premium)",
        body: `## Tier Modes

Tier mode controls which AI models are assigned to each phase and how much compute budget is allocated.

| Tier | Use Case | Model Class |
|------|----------|-------------|
| Low | Simple scripts, quick fixes | Haiku-class |
| Medium | Standard features, moderate complexity | Sonnet-class |
| High | Complex features, multi-service changes | Opus-class |
| Premium | Critical systems, full pipeline governance | Latest Opus + human gates |

Tier mode is set at project creation and can be upgraded (but not downgraded) while the project is active.`,
      },
      {
        id: "phase-gates",
        title: "Phase Gates & Validation",
        body: `## Phase Gates

A phase gate is a hard checkpoint between phases. Work cannot advance until the gate is approved.

**Gate requirements:**
- The submitting agent provides \`evidence_url\` (e.g., PR link, test report) and \`evidence_notes\`.
- A *different* agent or human must approve — self-approval is rejected.
- Premium tier phases with \`human_required = true\` must be approved by a human board user.

**Gate states:** \`pending → submitted → approved / rejected\`

If a gate is rejected, the phase returns to \`active\` and the agent must address the rejection reason before resubmitting.`,
      },
    ],
  },
  {
    id: "provider-hub",
    title: "Provider Hub",
    summary: "Manage API keys and model assignments.",
    sections: [
      {
        id: "add-provider",
        title: "Adding a Provider",
        body: `## Adding a Provider

1. Go to **Provider Hub → Providers**.
2. Click **Add Provider**.
3. Select the provider type (Anthropic, OpenAI, OpenRouter, or Custom).
4. Enter your API key.
5. Click **Save**.

Keys are encrypted with AES-256-GCM before storage. Central Cortex never logs or exposes raw keys after the initial save.

To update a key, click **Edit** on the provider row and paste the new key.
To remove a key, click **Delete** — this revokes access for all models under that provider.`,
      },
      {
        id: "model-assignment",
        title: "Assigning Models to Phases",
        body: `## Assigning Models to Phases

Each pipeline phase has an \`allowed_models\` list that controls which AI models may execute worker packets in that phase.

To configure model assignment:
1. Open a project and navigate to **Pipeline Settings**.
2. Click a phase row to expand its settings.
3. Under **Allowed Models**, select one or more models from your active providers.
4. Click **Save Phase**.

At runtime, if an agent attempts to use a model not in the allowlist, the worker packet is rejected with a \`MODEL_NOT_ALLOWED\` error.`,
      },
    ],
  },
];

// Build a flat lookup map for O(1) section retrieval
const sectionLookup = new Map<string, { topic: Topic; section: Section }>();
for (const topic of GUIDE) {
  for (const section of topic.sections) {
    sectionLookup.set(`${topic.id}:${section.id}`, { topic, section });
  }
}

// ---------------------------------------------------------------------------
// GET /api/help/topics
// ---------------------------------------------------------------------------

help.get("/topics", (c) => {
  return c.json({
    topics: GUIDE.map((t) => ({
      id: t.id,
      title: t.title,
      summary: t.summary,
      sections: t.sections.map((s) => ({ id: s.id, title: s.title })),
    })),
  });
});

// ---------------------------------------------------------------------------
// GET /api/help/topics/:topicId/sections/:sectionId
// ---------------------------------------------------------------------------

help.get("/topics/:topicId/sections/:sectionId", (c) => {
  const { topicId, sectionId } = c.req.param();
  const entry = sectionLookup.get(`${topicId}:${sectionId}`);

  if (!entry) {
    return c.json({ error: "SECTION_NOT_FOUND" }, 404);
  }

  return c.json({
    topicId,
    sectionId,
    title: entry.section.title,
    body: entry.section.body,
    updatedAt: "2026-03-27T00:00:00Z",
  });
});

export default help;
