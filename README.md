# ✦ Aurora Atlas — Interactive Night-Sky Journey Planner

**Live:** https://kmsasikumar.github.io/frontier-aurora-atlas/
**Repo:** https://github.com/KmSasikumar/frontier-aurora-atlas

I built Aurora Atlas solo for **The Frontier** frontend challenge (19 December 2026, 6-hour build window). The brief never landed on a public page — it came through the organiser's WhatsApp — so I built what I would want judged in a frontend round: a creative, responsive, genuinely functional web experience with real logic underneath the pretty surface, not a static landing page.

## What I built

- **Animated hero** — I hand-drew a `<canvas>` starfield with three drifting aurora ribbons over a mountain silhouette. It respects `prefers-reduced-motion` (static frame, no animation).
- **Destination explorer** — 9 aurora destinations across both hemispheres (Tromsø to Tasmania), each with generative SVG card art (gradient aurora + mountains, seeded per card — zero image assets). I can search by place/highlight, filter by region, season and budget, and sort by probability, cost, latitude or name.
- **Destination detail modal** — best months, latitude, typical daily cost, highlights, and an aurora-probability meter. Keyboard friendly (Esc to close, focus moves in).
- **Explainable probability calculator** — month + latitude + cloud-cover sliders feed a deterministic model in `logic.js`: distance from the auroral oval (~67°), seasonal darkness (hemisphere-aware), and clear-sky share. Every factor shows its points and a plain-English note. Tromsø in January scores 94/100; Bengaluru in June scores 9 — and the UI shows exactly why.
- **Itinerary builder** — add/remove/reorder stops; I total the days, estimated cost, and the combined chance of at least one great night (treating stops as independent). It persists in `localStorage`, so a reload keeps my route.
- **Packing checklist** — a −20 °C-aware list with a progress bar, also persisted.
- **Polish** — animated stat counters, scroll-reveal sections, smooth scrolling, skip link, ARIA labels/live regions, visible focus rings, and a responsive layout down to phone width.

## Architecture

Static, no build step, no dependencies — I open `index.html` and it runs, online or offline.

| File | Role |
|---|---|
| `index.html` | Semantic structure, all sections, modal |
| `styles.css` | Design system, responsive grid, reduced-motion rules |
| `logic.js` | Pure logic: dataset, filtering/sorting, probability model, itinerary maths, packing progress. Runs in the browser (`window.AuroraLogic`) and in Node (`module.exports`) |
| `app.js` | DOM rendering, canvas animation, localStorage persistence, event wiring |
| `tests/logic.test.js` | 9 unit tests with Node's built-in runner |
| `KIRO-SPEC.md` | The spec I wrote before building (requirements → design → tasks) |
| `screenshots/` | Headless-Chromium screenshots from my verification run |

I deliberately split pure logic from DOM code so the maths is unit-testable without a browser — that separation is the core architectural decision of this project.

## Run & test

```bash
# just open it
open index.html            # or: python3 -m http.server

# unit tests (Node 18+, zero installs)
node --test
# → 9 pass: filtering, sorting, probability (Arctic vs tropics,
#   southern-hemisphere peak, cloud monotonicity, clamping),
#   itinerary add/remove/move purity, totals, packing progress
```

## How I verified it

Beyond unit tests, I drove the real page in headless Chromium: 9 cards render, search "igloo" narrows to Rovaniemi, the modal opens/closes, adding Tromsø + Abisko totals 7 days / $1,170 / 99% combined chance, calculator presets score 94 (Tromsø, Jan) vs 9 (Bengaluru, Jun), packing progress updates — and after a full page reload the itinerary and packing state are still there. Zero console errors. Screenshots are in `screenshots/`.

## Honest limitations

- Destination probabilities and costs are my planning estimates from latitude, season and typical cloud cover — not live space-weather data. A real trip needs a live forecast (NOAA SWPC / local met office).
- Cost estimate excludes flights, on purpose: I'd rather show an honest partial number than a precise-looking wrong one.
- No backend/accounts — persistence is per-browser `localStorage`, which is the right scope for a frontend challenge.

## AI tools disclosure

I built this with AI assistance, as the challenge window allowed: I used **Kiro-style spec-driven development** (see `KIRO-SPEC.md` — requirements, design, task list written before code), **Google Stitch** for design direction/critique of the aurora visual language, and **Codex / Muse** for code generation and review. I directed the product decisions, verified everything with tests and a real browser run, and I can explain every part of the codebase.

— Sasi Kumar Yadav, full-stack developer (Vellore Institute of Technology, class of 2026)

## Tools I used
- **Google Stitch:** Aurora Atlas design: https://stitch.google.com/projects/1305902617831258762
- **Kiro:** Build-with-spec session: https://app.kiro.dev/session/5219c77e-f52e-4e97-b0ae-18ea22a8e63f
- **Codex / Muse:** build, tests (9/9), headless verification.
