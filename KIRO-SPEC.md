# KIRO-SPEC — Aurora Atlas (The Frontier, 19 Dec 2026)

Spec-driven build: I wrote requirements → design → tasks before code, then
implemented task-by-task and verified each requirement.

## 1. Requirements

- **R1 Hero:** animated canvas starfield + aurora; `prefers-reduced-motion` → static.
- **R2 Explorer:** ≥8 destinations, both hemispheres; search + region/season/budget
  filters + ≥3 sort orders; live result count; empty state.
- **R3 Detail:** modal per destination — best months, probability meter, highlights,
  cost, latitude; Esc/backdrop close; focus management.
- **R4 Calculator:** month/latitude/cloud sliders → 0–100 score with per-factor
  explanation; hemisphere-aware (southern peak Jun–Jul); presets.
- **R5 Itinerary:** add (deduped)/remove/reorder; totals = days, cost,
  P(≥1 great night); persists across reload (`localStorage`).
- **R6 Packing:** checklist with % progress; persists across reload.
- **R7 Quality:** responsive (360px→desktop), a11y (skip link, labels, live
  regions, focus-visible), zero console errors, no build step, no external assets.
- **R8 Tests:** pure logic unit-tested with `node --test`, all passing.
- **R9 Ship:** public GitHub repo + GitHub Pages live URL verified HTTP 200.

## 2. Design

- **Stack decision:** vanilla HTML/CSS/JS. In a 6-hour window a framework adds
  build risk and zero user value here; no-build also means instant load + offline.
- **Separation:** `logic.js` = pure functions + dataset (UMD: browser + Node);
  `app.js` = DOM/canvas/storage only. This is what makes R8 possible.
- **Probability model (deterministic, explainable):**
  `score = oval(≤55) + darkness(≤30) + clearSky(≤15)`, clamped 0–100.
  - oval: `55 − | |lat| − 67 | × 2.4` (auroral oval peaks ~67°)
  - darkness: `30 − 7.5 × months-from-darkest` (Jan north / Jul south)
  - clearSky: `(100 − cloud%) × 0.15`
- **Art:** generative inline SVG per card (seeded stars, gradient ribbon,
  mountains) — no image files, no hotlinks, works offline.
- **Persistence keys:** `aurora-atlas-itinerary-v1`, `aurora-atlas-packing-v1`.
- **Visual language (Stitch critique applied):** deep-navy night, teal→violet→pink
  aurora gradient, glass panels, one accent gradient reused for CTAs/meters/rings.

## 3. Tasks

- [x] Dataset + `logic.js` (filter/sort/probability/itinerary/packing)
- [x] `tests/logic.test.js` — 9 tests green
- [x] `index.html` semantic sections + modal
- [x] `styles.css` design system, responsive, reduced-motion
- [x] `app.js` rendering, canvas, persistence, calculator, checklist
- [x] Headless-Chromium verification: add → reload → persists; 0 console errors; screenshots
- [x] README (first person) + this spec + AI-tools disclosure
- [x] Git history, public repo `frontier-aurora-atlas`, GitHub Pages, curl 200

## 4. Verification record

- `node --test` → 9/9 pass.
- Headless Chromium: 9 cards; search "igloo" → 1; modal opens/Esc closes;
  Tromsø+Abisko = 7 days, $1,170, 99%; calculator 94 vs 9 on presets;
  reload keeps itinerary + packing; console errors: none.
- Screenshots: `screenshots/01-hero.png` … `06-mobile.png`.
