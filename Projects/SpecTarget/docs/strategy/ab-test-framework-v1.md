# SpecTarget A/B Test Framework — v1

_Owner: Test (A/B Testing Agent) · Created: 2026-03-27_
_Status: Active — canonical methodology for all SpecTarget test execution_

---

## Purpose

This document defines how A/B and multivariate tests are designed, run, validated, and acted upon at SpecTarget. Every agent that touches creative, copy, landing pages, email, or outbound sequences must follow this framework before making any optimization change based on "performance data."

The goal is a single standard: no winner declared without statistical validity, no test run without a written hypothesis, no optimization shipped without an action directive.

---

## 1. Test Design Requirements

Every test must be documented before launch with the following fields:

| Field | Description |
|---|---|
| **Test ID** | Sequential identifier (T-001, T-002, …) |
| **Channel** | Google Search / Meta / Programmatic / Landing Page / Email / Outbound |
| **Campaign** | Which campaign/sequence this applies to |
| **Hypothesis** | IF we change [X] THEN [metric] will increase by [Y%] BECAUSE [reason] |
| **Control** | The current baseline (what is running now) |
| **Variant(s)** | What changes in the test (one variable at a time for A/B; clearly defined for MVT) |
| **Primary metric** | The single metric that determines winner/loser |
| **Secondary metrics** | Supporting signals (not decision metrics) |
| **Expected MDE** | Minimum detectable effect — the smallest lift worth detecting |
| **Required sample size** | Computed via power analysis (see §3) |
| **Minimum duration** | 7 days minimum (no exceptions) |
| **Segment notes** | Any ICP segment interactions to watch (HC-1 vs. SMB, etc.) |

**One variable rule:** A/B tests change exactly one thing. Changing headline AND CTA in the same test is an MVT — treat it as such, or separate into two sequential tests.

---

## 2. Hypothesis Structure

All hypotheses follow this format:

> **IF** we change [specific element] from [control] to [variant],
> **THEN** [primary metric] will improve by at least [MDE]%,
> **BECAUSE** [ICP insight or behavioral reasoning that justifies the prediction].

A hypothesis without a "because" is not a hypothesis — it's a guess. The reasoning matters: it forces us to learn from both wins and losses.

**Example:**
> IF we change the landing page headline from "HIPAA-Compliant Programmatic" to "Ohio Practices Adding 40+ New Patients/Month," THEN form fill CVR will improve by ≥15%, BECAUSE HC-1 Practice Administrators respond to concrete growth outcomes over category labels — compliance is table stakes, not a differentiator in their evaluation.

---

## 3. Sample Size and Power Analysis

Before any test launches, required sample size must be computed.

### Standard parameters

| Parameter | Value |
|---|---|
| Significance level (α) | 0.05 (95% confidence) |
| Statistical power (1−β) | 0.80 (80% power) |
| Test type | Two-tailed |
| Z_α/2 | 1.96 |
| Z_β | 0.84 |

### Formula (two-proportion z-test)

```
n = (Z_α/2 + Z_β)² × [p1(1−p1) + p2(1−p2)] / (p1 − p2)²

Where:
  p1 = baseline conversion rate (from Atlas)
  p2 = p1 × (1 + MDE)
  n  = required observations per variant
```

### Baseline CVR benchmarks (HC-1, pre-campaign)

| Channel | Metric | Baseline |
|---|---|---|
| Google Search (HIPAA/GF keywords) | CTR | 4–6% (industry avg; update from Atlas once live) |
| Google Search | CVR (click → form) | 3–5% |
| Meta (Top Funnel awareness) | Link CTR | 0.8–1.5% |
| Landing Page | Form fill CVR | 2–4% |
| Email (HC-1 nurture) | Open rate | 22–28% |
| Email | CTR | 3–5% |

_Update these baselines with Atlas actuals once campaigns are live. Do not use industry averages once real data exists._

### MVT (Multivariate Test) adjustment

For tests with 3+ variants: apply **Bonferroni correction**.
- Adjusted α = 0.05 / number of variants
- Example: 4 variants → α = 0.0125, Z_α/2 = 2.50

---

## 4. Test Duration Rules

| Rule | Requirement |
|---|---|
| Minimum duration | 7 calendar days |
| Maximum duration (low-traffic) | 90 days — if significance not reached, document as inconclusive |
| Day-of-week coverage | Test must span at least one full Mon–Sun cycle |
| Early stopping | NOT permitted. No peeking and calling early. |
| Exception | Only if a variant is causing material harm (CTR < 50% of control) — flag to CMO before stopping |

**No early stopping.** A test that looks like a winner at Day 3 may revert by Day 10 due to day-of-week effects, audience fatigue, or regression to the mean. All calls wait for minimum duration + significance.

---

## 5. Significance Testing

At the end of the test period:

### Step 1 — Check sample size
Both variants must have hit the required `n`. If not, extend the test (if possible) or document as inconclusive.

### Step 2 — Run the z-test

```
Z = (p_variant − p_control) / √[p_pooled × (1 − p_pooled) × (1/n1 + 1/n2)]

Where:
  p_pooled = (conversions_control + conversions_variant) / (n_control + n_variant)
```

### Step 3 — Check significance
- |Z| > 1.96 → statistically significant at 95% confidence (two-tailed)
- p-value < 0.05 → significant
- Calculate 95% confidence interval for the lift

### Step 4 — Segment check
Run the same test for each ICP segment separately (HC-1 vs. SMB if both present). A universal winner may be a loser for one segment. If interaction is significant, document segment-specific directives.

---

## 6. Declaring a Winner

A winner may be declared ONLY when ALL of the following are true:

- [ ] Statistical significance reached (p < 0.05, 95% confidence)
- [ ] Minimum duration elapsed (7+ days)
- [ ] Required sample size per variant met
- [ ] Segment interaction checked
- [ ] Secondary metrics reviewed for adverse effects (e.g., CVR lifted but bounce rate doubled)

**No winner = no optimization.** An inconclusive test is not a failure — it's information. Document it as such.

---

## 7. Test Results Report Format

Every completed test produces a Test Results Report with these sections:

```
## Test Results: [Test ID] — [Test Name]

**Declared:** [Date]
**Channel:** [Channel]
**Duration:** [X days]
**Sample:** Control [n], Variant [n]

### Result

| Variant | CVR/CTR | Lift | CI (95%) | p-value |
|---|---|---|---|---|
| Control | X.X% | — | — | — |
| Variant | X.X% | +Y% | [lo%, hi%] | 0.0XX |

**Winner:** [Control / Variant / Inconclusive]
**Confidence:** [X%]

### Interpretation

[1-2 sentences: what this result means in context of the hypothesis and ICP behavior]

### Segment Interaction

[HC-1 vs. SMB split if applicable]

### Action Directive

**For [Agent Name]:** [Specific action — implement winner / pause loser / next test to run]
```

---

## 8. Optimization Directives

Every winner triggers a directive to the relevant downstream agent. Directives are:

1. Written in the Test Results Report
2. Delivered via Paperclip task or comment to the receiving agent
3. Specific — not "test performed better" but "replace Headline 1 in Campaign A Ad Group 'HIPAA Programmatic' with: 'More Patients. No PHI Risk.'"

**Recipients by test type:**

| Test Type | Directive Recipient |
|---|---|
| Ad copy (PPC/Search) | Addy |
| Programmatic creative | Addy, Sage |
| Landing page | Page |
| Email subject/body | Mailer |
| Outbound sequence | Sage (outbound) |
| AI optimization parameters | Optix |
| Copy/messaging | Copy, Canvas |

---

## 9. Test Velocity Standard

SpecTarget targets a minimum cadence of:

- **2 active tests per channel per quarter** (once campaigns are live)
- **1 new test launched per 2-week sprint** during active campaign phases
- All test ideas logged in `agents/ab-testing/life/test-backlog.md` with priority ranking

Test velocity is tracked and reported to Target (CMO) monthly.

---

## 10. ICP Segment Interaction Protocol

SpecTarget serves multiple ICP segments (HC-1 Healthcare, SMB Local Business, Political). A/B test results are NOT universally applied across segments without checking for interactions.

**Rule:** If a test runs on a channel that reaches 2+ ICP segments, always analyze results separately per segment before issuing an optimization directive.

**HC-1 specific considerations:**
- HIPAA-compliant messaging requirements apply to all HC-1 ad copy
- No PHI (Protected Health Information) may appear in any variant
- Compliance-framing vs. outcome-framing is a consistent test dimension for this segment

**Political vertical:** A/B testing applies but FEC compliance review is required for any political ad creative test. Consult CMO before launching.

---

## 11. Documentation Standards

All test records live in:
- `agents/ab-testing/life/active-test-register.md` — live test log (updated every heartbeat)
- `agents/ab-testing/life/test-backlog.md` — prioritized queue of test ideas
- `agents/ab-testing/life/results/` — individual Test Results Reports (one file per completed test)

The active test register is the source of truth. If a test is not in the register, it is not a real test.

---

## 12. What This Framework Does Not Cover

- Personalization (dynamic content by segment) — owned by Optix
- SEO content experiments (Google Search Console CWV, page structure) — owned by SEO agent
- Pricing or offer testing — requires CMO and client approval before any test
