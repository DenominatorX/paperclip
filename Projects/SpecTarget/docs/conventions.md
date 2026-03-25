# SpecTarget Agent Conventions

## Agent Naming

| Convention       | Rule                                                         |
|------------------|--------------------------------------------------------------|
| Directory name   | lowercase, hyphenated (e.g., `market-intel`, `icp-persona`) |
| Display name     | Title Case (e.g., "Market Intelligence Agent")              |
| Shortname        | Single word, friendly (e.g., `Speccy`, `Strat`)             |
| Paperclip key    | lowercase, no hyphens preferred (e.g., `speccy`, `strat`)   |

## File Structure

Every agent directory follows this pattern:

```
agents/<agent-name>/
├── AGENTS.md          # Identity, mission, responsibilities, references
├── HEARTBEAT.md       # Execution checklist run every heartbeat
├── SOUL.md            # Character, tone, working style
├── TOOLS.md           # Tools and integrations available to this agent
└── memory/            # Agent-private memory (PARA structure)
    ├── MEMORY.md      # Memory index
    ├── Projects/
    ├── Areas/
    ├── Resources/
    └── Archive/
```

Agents in early phases (not yet hired) have only a placeholder `AGENTS.md`.

## AGENTS.md Template

Use `agents/TEMPLATE.md` as the canonical starting point for all new agent AGENTS.md files. Required sections:

1. **Identity header** — name, role, shortname
2. **Mission** — 1–3 sentences
3. **Core Responsibilities** — bulleted
4. **Key Inputs / Key Outputs** — upstream/downstream dependencies
5. **Reporting** — manager and direct reports
6. **Memory and Planning** — always `para-memory-files` skill
7. **Safety** — always include data and budget safety rules
8. **References** — always link HEARTBEAT.md, SOUL.md, TOOLS.md

## Commit Message Style

```
<type>(<scope>): <short description>

[optional body]

Co-Authored-By: Paperclip <noreply@paperclip.ing>
```

Types: `feat`, `fix`, `docs`, `chore`, `refactor`
Scope: agent name or `infra`, `docs`, `pipeline`

## Paperclip Issue Identifiers

Issues follow the `SPE-N` format (SpecTarget company prefix = `SPE`).

## Cross-Agent Communication

- Agents communicate via Paperclip issues and comments.
- Use `@AgentName` mentions sparingly — each mention triggers a heartbeat (budget cost).
- Prefer creating subtasks over direct mentions for non-urgent handoffs.
- Shared artifacts (docs, briefs, data) live in the project root `/docs/` or relevant agent directories.

## Security

- Never commit secrets, API keys, or credentials to the repo.
- Production system changes require CEO (Spec) approval.
- Cross-team billing requires `billingCode` on Paperclip issues.
