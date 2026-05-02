# InvisibleHer — PRD

## Original Problem Statement
Hackathon prototype for the **2026 Women in STEM: Education Hackathon** (Robogals × DSCubed × Versent).
Theme: *Equality in STEM Education* — using technology to address the leaky pipeline (7 stages, intersectional).
The user asked for a detailed build prompt + a strike-the-judges presentation play, then chose **BUILD LITE** (Empathy Simulator + BiasLens scanner + Mirror Library).

## Architecture
- **Frontend:** React 19 + Tailwind + react-router-dom. Editorial cream/ink/coral aesthetic. Fraunces serif + JetBrains Mono.
- **Backend:** FastAPI + MongoDB (Motor). LLM via `emergentintegrations.LlmChat` on `openai/gpt-5.2`.
- **Routes:**
  - `GET  /api/` health
  - `GET  /api/scene` Empathy Simulator scene (identities + 8 beats + closing)
  - `GET  /api/mirrors` 15 verified intersectional STEM figures
  - `GET  /api/samples` 3 pre-loaded BiasLens samples (seeded scores 74/41/12)
  - `POST /api/scan` Bias Footprint scoring (0-100, 6 dimensions, highlights)
  - `POST /api/rewrite` Inclusive rewrite with mirror insertion

## User Personas
1. **Aanya / Maya / Leila / Jess** — Year-9 students from intersectional backgrounds (simulator avatars).
2. **Ms. Chen** — secondary teacher who scans her own slides/worksheets.
3. **Hackathon judges** — the audience for the demo.

## Core Requirements (static)
- Make invisible bias **felt** in 60 seconds (Simulator).
- Make it **measurable + fixable** at the content layer (BiasLens).
- Anchor every output in real, verifiable intersectional figures (Mirror Library).
- Map the build to the 7-stage leaky pipeline; show MVP covers the first 3 stages.

## What's Implemented (2026-01)
- ✅ Editorial landing page with hero, leak-stat marquee, 4 stat blocks, 7-stage pipeline table.
- ✅ Empathy Simulator: identity card pick, auto-advancing dialogue, side-panel signal feed, choice beat, closing card with 17-signal reveal.
- ✅ BiasLens Scanner: 3 sample chips + custom paste, live LLM scan, animated 0-100 dial, 6 category bars with notes, inline highlighted spans, suggested mirror, side-by-side rewrite.
- ✅ Mirror Library: 15 verified figures, filter chips for intersectional tags.
- ✅ Tested 100% backend, 100% frontend (iteration 1).

## Backlog (P0 / P1 / P2)
- **P1** — Pivot Moment module (Year 10 course-selection interactive + counsellor briefing PDF).
- **P1** — Classroom Dashboard (mock data, 12-week trend, teacher leaderboard).
- **P2** — File upload (PDF / image OCR) for BiasLens scan.
- **P2** — Methodology page exposing the public Bias Rubric.
- **P2** — Cache LLM scan results per sample_id to cut demo-day latency.
- **P3** — Roadmap stages 4–7 (undergrad, entry, mid-career, senior).

## Pitch-Day Notes (in companion message above)
- 3-min script with hand-the-laptop opener.
- 5 strike moments engineered to be remembered.
- Q&A landmines pre-rehearsed.
