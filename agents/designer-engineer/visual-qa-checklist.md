# Visual QA Checklist — Pre-Ship Design Review

Run this checklist before marking **any** frontend task `done`. Every item must pass, or the issue stays open with findings documented.

---

## 1. CSS / Build Verification

- [ ] Open browser DevTools → Elements panel. Inspect a styled element. Confirm computed styles include design token values (e.g., `background-color: rgb(26, 26, 46)` not `transparent`).
- [ ] Confirm the CSS framework is generating classes: in DevTools → Network, filter for `.css` — the bundle should be > 5 KB, not near-empty.
- [ ] For Tailwind v4 projects: confirm `@tailwindcss/vite` is listed in `vite.config.ts` plugins AND `@import "tailwindcss"` is at the top of `index.css`. If either is missing, the entire design system is invisible.
- [ ] Check the DevTools Console for any CSS import errors, missing `@font-face` references, or failed resource loads.
- [ ] Verify custom CSS variables (`--color-*`, `--spacing-*`, etc.) resolve correctly: DevTools → Elements → `:root` computed styles should show all design tokens.

---

## 2. Layout Integrity

- [ ] No elements overflow their containers horizontally (no horizontal scrollbar on the page body).
- [ ] Flex/grid containers fill their intended space — no collapsed height on flex children, no 0px height containers.
- [ ] Fixed-position elements (sidebars, headers, modals) don't overlap content.
- [ ] Sidebar and main content area both occupy correct proportions — resize window to confirm flex behavior.
- [ ] Modal/overlay backdrops cover the full viewport.
- [ ] No text truncation where full text is required. Ellipsis (`...`) should only appear in intentionally truncated contexts.

---

## 3. Typography

- [ ] Heading hierarchy is visually distinct (h1 > h2 > body text by size AND weight).
- [ ] Body text is readable at 1x zoom — minimum ~13px effective size, preferably 15px.
- [ ] Font has loaded (DevTools → Network, filter `font`). No fallback system serif where a custom font was intended.
- [ ] Line height is not cramped — at least 1.4× for body text.
- [ ] All text meets minimum contrast ratio (see Color/Contrast section below).

---

## 4. Color & Contrast

- [ ] Run DevTools accessibility check **or** manually verify with browser a11y extension: body text ≥ 4.5:1 contrast ratio against background (WCAG AA).
- [ ] Secondary / muted text ≥ 3:1 (WCAG AA Large).
- [ ] Interactive elements (buttons, links) are visually distinguishable from surrounding content — not just by color (add icon, underline, or border as backup).
- [ ] Hover states are visible — test every interactive element.
- [ ] Focus rings are visible (Tab through the UI — focus must never be invisible).
- [ ] Status colors (online/away/error/success) are distinguishable without relying solely on hue.

---

## 5. Spacing & Density

- [ ] Adjacent elements have consistent padding — eyeball for uneven gutters or asymmetric margins.
- [ ] Content doesn't feel cramped: at minimum 8px breathing room between grouped elements.
- [ ] Content doesn't feel too sparse: large dead zones of empty space should be intentional (hero section) not accidental (missing content/padding collapse).
- [ ] List items and message bubbles have consistent internal padding.

---

## 6. Empty States

- [ ] Load the app with no data (new user, cleared DB, or default state). Does it look intentional or broken?
- [ ] Each panel/section should show a placeholder, illustration, or prompt — never a blank white/dark rectangle with nothing in it.
- [ ] Empty state copy is present and actionable (e.g., "No agents yet — click + to add one" not just blank).
- [ ] Loading states: spinners or skeletons must appear while async data loads. No flash of unstyled content (FOUC) before data arrives.

---

## 7. Responsive Basics

- [ ] Test at **1280×800** (laptop minimum) — no overflow, no hidden content.
- [ ] Test at **1440×900** (standard desktop) — layout fills space gracefully.
- [ ] Test at **1920×1080** (wide) — content doesn't become impossibly wide; max-width constraints work.
- [ ] Sidebars at narrow viewports: confirm they either collapse or scroll, not clip content.
- [ ] Input fields and textareas don't exceed viewport width.

---

## 8. Interactive & Animation

- [ ] Click every button and control. Confirm visual feedback (active/pressed state, loading spinner, result).
- [ ] Animations run at 60fps — use DevTools Performance panel to spot janky frames.
- [ ] Transitions use `requestAnimationFrame` / CSS transitions, not `setInterval`.
- [ ] No animation loops that never stop — check for unexpected CPU usage after 30 seconds of idle.
- [ ] Modals open and close cleanly with no layout shift.

---

## 9. First Impression

- [ ] Show the loaded UI to someone unfamiliar with the project. Their first reaction should NOT be "why does this look broken?"
- [ ] The visual hierarchy immediately communicates what the app does and where to start.
- [ ] The color palette feels intentional and consistent — not a mix of unstyled defaults and styled elements.
- [ ] Icons are all from a single consistent icon set (no mixing icon libraries without justification).
- [ ] No placeholder text (`Lorem ipsum`, `TODO`, `undefined`, `[object Object]`) in the final build.

---

## 10. Console Health

- [ ] Zero `console.error` messages on load and during typical usage.
- [ ] Zero unhandled promise rejections.
- [ ] Zero 404s for assets (images, fonts, scripts, WASM files).
- [ ] No React key warnings, prop-type errors, or hydration mismatches.

---

## How to Use

1. Open the build in **Chrome** (not the dev server if testing a production build).
2. Work through each section. Check the box or note the finding.
3. If any item fails → fix before marking the issue `done`.
4. Screenshot the final state and paste it into the issue comment as your sign-off.

**If you cannot run the browser (headless CI environment):** complete all non-browser checks, then flag that browser verification was skipped and request a human sign-off before closing.

---

## DX-Chat Specific Notes

- Tailwind v4 requires `@tailwindcss/vite` in `vite.config.ts` — this was the root cause of the BAC-85 incident. Always verify first.
- Design tokens live in `src/lib/design-system/tokens.css` — if `--color-aim-*` variables are not resolving, the token file failed to import.
- WASM assets (`sql-wasm-browser.wasm`) must be present in `/public` — their absence causes silent DB failures, not console errors.
- The AIM/ICQ aesthetic intentionally uses deep navy blues (`#1a1a2e`, `#16213e`) — these are correct, not "broken dark mode".
