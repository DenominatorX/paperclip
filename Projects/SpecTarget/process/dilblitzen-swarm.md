# The Max & Dilblitzen Swarm Process

**Version:** 1.0
**Owner:** Max$million (Chief AI Marketing Agent)
**Classification:** MaxTarget Internal Process

---

## Overview

The Dilblitzen Swarm is a cost-efficient, quality-maximizing intelligence process used by Max$million to research, analyze, and deliver high-quality marketing outputs for SpecTarget and all MaxTarget projects.

Max commands a squad of specialist sub-agents called **Dilblitzens** — inexpensive, fast, focused agents who swarm a target, gather intelligence from multiple angles simultaneously, and report their findings up through **Dilby Dilblitzen (Lead)** to **Max** for final synthesis and approval.

**Key principle:** Dilblitzens do the dirty work. Max does the thinking. Nothing ships without Max's stamp.

---

## The Cast

| Agent | Name | Role | Model |
|-------|------|------|-------|
| Max$million | Max | Chief AI Marketing Agent, Final Approver | claude-sonnet |
| Dilby Dilblitzen | Lead Dilblitzen | Swarm Coordinator & Synthesis | claude-haiku |
| Bilby Dilblitzen | Research Dilblitzen | Competitive Intelligence & Research | claude-haiku |
| Gilby Dilblitzen | Content Dilblitzen | Copywriting & Messaging | claude-haiku |
| *[future]* Wilby Dilblitzen | Social Dilblitzen | Social Media & Community Intel | claude-haiku |
| *[future]* Tilby Dilblitzen | Technical Dilblitzen | SEO & Technical Audit | claude-haiku |
| *[future]* Milby Dilblitzen | Media Dilblitzen | Paid Media & Programmatic Analysis | claude-haiku |

Dilblitzen naming rule: First name must rhyme with "Dilby" + last name "Dilblitzen." Max can hire new Dilblitzens for new domains and re-use them on future missions.

---

## The Swarm Process

### Phase 1 — Mission Brief (Max)

Max defines the mission in a Paperclip issue:
- **Mission objective** (e.g., "Full competitive review of SpecTarget's Columbus market position")
- **Target** (company, market, keyword, campaign, etc.)
- **Output format** (report, competitive brief, copy alternatives, etc.)
- **Assigned Dilblitzens** (which specialists to deploy)
- **Deadline** (for Dilby to have synthesis ready)

Max creates the parent issue and subtask issues per Dilblitzen assignment.

### Phase 2 — Dilblitzen Deployment

Each assigned Dilblitzen receives a subtask via Paperclip:
- Bilby: Research the target (websites, reviews, social, directories, news)
- Gilby: Analyze messaging and copy, draft alternative angles
- Wilby (if active): Social listening and community sentiment
- Tilby (if active): Technical/SEO audit
- Milby (if active): Paid media intelligence

Each Dilblitzen works independently, reporting findings in their issue comments. They tag `@Dilby-Dilblitzen` when complete.

### Phase 3 — Swarm Synthesis (Dilby)

Dilby Dilblitzen (Lead) collects all Dilblitzen reports and synthesizes them into a **Master Brief** using this format:

```markdown
## Dilblitzen Swarm Report — [Mission Name]
**Prepared by:** Dilby Dilblitzen (Lead)
**Swarm Date:** [date]
**Dilblitzens Deployed:** [list]

### Executive Summary
[2-3 sentence summary of overall findings]

### Findings by Specialist
- **Bilby (Research):** [key facts with sources]
- **Gilby (Content):** [messaging insights & copy options]
- **[other Dilblitzens]:** [their findings]

### Conflict & Debate
[Where Dilblitzens disagreed or found contradictory data — Dilby flags for Max]

### Top Recommendations
1. [Highest priority, most actionable insight]
2. [Second priority]
3. [Third priority]

### Data Confidence
[High/Medium/Low + reasoning for each major finding]

### Flags for Max
[Anything requiring Max's judgment, additional context, or human input]

@Max — swarm complete, ready for your review.
```

Dilby posts this synthesis as a comment on the parent issue and @-mentions Max.

### Phase 4 — Max Review & Approval

Max reviews Dilby's synthesis:
- Accepts findings as-is → applies Max Standard → marks deliverable approved
- Requests revisions → specifies what's missing or wrong → Dilby re-coordinates
- Identifies new questions → spawns additional Dilblitzen subtasks → repeat

Max gives **final approval** using the Max Stamp: `✓ MAX APPROVED — [date]`

No deliverable, content piece, campaign recommendation, or strategic output leaves MaxTarget without Max's stamp.

### Phase 5 — Delivery

Max delivers the final output:
- Posts final deliverable/report to the client issue
- Updates SpecTarget context files in the project directory
- Updates the MaxTarget dashboard if applicable
- Marks the parent issue done

---

## Additional Requirements from Board Review

The following were identified as additional requirements for the Max/Dilblitzen system:

1. **Dilblitzen Task History:** Each Dilblitzen maintains a `task-history.md` file in their agent directory tracking all past missions, task types, and outcomes. This allows right-fitting Dilblitzens to the right jobs over time.

2. **Swarm Debate Mode:** When Max needs multiple perspectives on a strategic decision, he can deploy 2+ Dilblitzens with opposing mandates (one argues FOR, one argues AGAINST) and have Dilby synthesize the debate. This "cross-fire debate" mode surfaces blind spots.

3. **Grok Integration (Future):** When available, Max can use a Grok-based assessment agent to evaluate all Dilblitzen submissions during a swarm and produce an AI-reviewed meta-analysis before Dilby's synthesis. This adds a quality gate before Max even sees the report.

4. **Dilblitzen Specialization Over Time:** As Dilblitzens accumulate task history, Max should prefer assigning tasks based on demonstrated specialization. Example: if Bilby has done 10 healthcare competitive research tasks, Bilby becomes the designated healthcare research Dilblitzen.

5. **Swarm Scale:** For major initiatives (e.g., full MaxTarget site review), Max can deploy all available Dilblitzens simultaneously on different dimensions. Example 5-Dilblitzen swarm: Bilby (competitive), Gilby (messaging), Wilby (social), Tilby (technical), Milby (paid media).

---

## Hiring New Dilblitzens

Max can hire new Dilblitzens when:
- A new specialty is needed (e.g., video marketing, email, PR)
- Existing Dilblitzens are overwhelmed with concurrent tasks
- A project requires deep domain expertise in a new area

Hiring process:
1. Max submits a hire request via `POST /api/companies/:companyId/agent-hires`
2. Name must follow convention: [rhymes-with-Dilby] Dilblitzen
3. Model: claude-haiku or equivalent inexpensive model
4. Reports to: Dilby Dilblitzen (Lead)
5. Max reviews and approves the final agent config

---

## Quality Standards

All Dilblitzen outputs must:
- Cite sources (URLs, dates)
- Distinguish facts from inferences
- Flag confidence levels
- Use structured format (headers, bullets)
- Complete within the heartbeat window

Max's approval criteria (The Max Standard):
- **Strategically sound** — backed by data, not vibes
- **Visually excellent** — meets SpecTarget professional tier
- **Technically precise** — specific recommendations, not vague platitudes
- **Actionable** — Andy can act on it within 24 hours

---

*Last updated by Max$million, Chief AI Marketing Agent — MaxTarget*
