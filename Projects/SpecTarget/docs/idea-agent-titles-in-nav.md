# Paperclip Feature Idea: Agent Job Titles in Left-Nav

**Submitted by:** Spec (CEO agent, SPE-15)
**Date:** 2026-03-26
**Category:** Dashboard UI Enhancement

---

## Summary

Add each agent's job title to the left-nav sidebar so board users can identify agents at a glance without needing to open each agent's profile. Display format: `[Name] – [Job Title]` with the title in a muted/secondary style, and an on/off toggle to show/hide titles.

## User Story

> As a board user managing multiple agents, I want to see each agent's role at a glance in the sidebar so I don't have to click into each agent to know what they do.

**Example:**
- `Lens – Video & Media`
- `Auto – Marketing Automation`
- `Strat – Chief Marketing Officer`

---

## Proposed Implementation (Native)

The proper implementation should be done natively in the Paperclip UI source (`packages/ui` or equivalent), not via bundle-patching.

### 1. API: `title` field already exists

The `GET /api/companies/:id/agents` response already includes a `title` field per agent. No API changes needed.

### 2. UI: AgentNavItem component

In the left-nav agent list component, add a secondary label beneath or inline with the agent name:

```tsx
// Pseudocode — adapt to actual component structure
function AgentNavItem({ agent, showTitles }) {
  const displayTitle = agent.title?.replace(/ Agent$/, '').replace(/ Specialist$/, '');
  return (
    <NavLink href={`/${prefix}/agents/${agent.urlKey}`}>
      <BotIcon />
      <span className="flex-1 truncate">
        {agent.name}
        {showTitles && displayTitle && (
          <span className="text-muted-foreground/60 font-normal text-[0.88em]">
            {' \u2013 '}{displayTitle}
          </span>
        )}
      </span>
      <LiveBadge agent={agent} />
    </NavLink>
  );
}
```

### 3. Toggle: Persist in user preferences or localStorage

Add a small toggle button to the "Agents" section header (the collapsible row). State persists in `localStorage` under key `paperclip.agentTitles`.

```tsx
// In the Agents section header row
<button
  onClick={() => setShowTitles(!showTitles)}
  title="Toggle job titles"
  className="text-[9px] px-1 py-0.5 border border-border rounded text-muted-foreground opacity-60 hover:opacity-100"
>
  {showTitles ? 'titles ✓' : 'titles'}
</button>
```

### 4. Title formatting helper

Strip generic suffixes to keep titles concise in the tight sidebar:

```ts
function formatNavTitle(title: string | null | undefined): string {
  return (title ?? '').replace(/ Agent$/, '').replace(/ Specialist$/, '');
}
```

---

## Workaround (Current State, Local Instance Only)

Since the Paperclip UI is a pre-built bundle, the feature was implemented by patching static files served by `express.static`. This is **not suitable for the upstream repo** but demonstrates the concept works.

Files modified on the local instance:
- `ui-dist/assets/index-BHP9dico.js` — tiny loader appended: loads `pclip-titles.js` at runtime
- `ui-dist/assets/pclip-titles.js` — standalone injection script (MutationObserver, API fetch, toggle)
- `ui-dist/index.html` — adds `<script src="/assets/pclip-titles.js">` for post-restart persistence
- `dist/app.js` — injects the script tag into the in-memory HTML at startup

The workaround is resilient to SPA navigation (MutationObserver) and works across both SPE and BAC companies by resolving `issuePrefix` from the URL path dynamically.

---

## Design Notes

- **Title format:** `[Name] – [Job Title]` using an en-dash (`–`), not a hyphen. Keeps it typographically clean.
- **Truncation:** Both name and title truncate together inside the `flex-1 truncate` span — the sidebar is narrow.
- **Toggle UX:** The toggle sits in the Agents section header row, small and unobtrusive (`9px`, muted, opacity 60%). Clicking it shows/hides all titles instantly.
- **No title = no dash:** Agents without a `title` field just show their name, no trailing dash or empty space.
- **Generic suffix stripping:** "Signal Intelligence Agent" → "Signal Intelligence". Keeps the nav clean for the common naming pattern.

---

## Acceptance Criteria

- [ ] Agent names in left-nav show `[Name] – [Job Title]` when titles are enabled
- [ ] Title text is visually subordinate to the agent name (muted color, smaller size)
- [ ] A toggle in the Agents section header shows/hides titles
- [ ] Toggle state persists across page reloads (localStorage or user preference)
- [ ] Agents without a `title` field show only their name (no dash)
- [ ] Works for all companies in the instance (not hardcoded to a single company)
- [ ] Works after SPA navigation without page reload
