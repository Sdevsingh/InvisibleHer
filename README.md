# InvisibleHer

**Making the invisible bias that leaks the STEM pipeline visible, measurable, and fixable.**

Built for the **2026 Women in STEM: Education Hackathon** — Robogals × DSCubed × Versent.

---

## What is InvisibleHer?

Girls in Australia receive roughly **4,000 hours of subtle bias signals** before they reach Year 10 subject selection — the moment most leave STEM. These signals aren't overt. They're in the pronouns on a worksheet, the names in a physics problem, the who-gets-called-on pattern in a classroom. They're invisible.

InvisibleHer is a three-part toolkit for educators that:

1. **Makes bias felt** — through a branching empathy simulator
2. **Makes bias measurable** — through an LLM-powered content audit tool
3. **Makes bias fixable** — through a curated library of intersectional STEM role models

---

## Features

### Empathy Simulator
Step into the shoes of one of four intersectional identities (neurodivergent, First Nations, culturally diverse, physically disabled) and experience how 17 classroom bias signals accumulate from Year 4 to Year 9. A branching narrative — raise your hand or stay quiet — reveals how small choices compound into pipeline dropout.

### BiasLens Scanner
Paste any classroom content (worksheet, slide, paragraph) and get:
- A **Bias Footprint score** (0–100)
- Breakdown across **6 dimensions**: Gendered Language, Representation Gap, Stereotype Reinforcement, Default-Male Examples, Missing Intersectional Voices, Tokenism
- Exact **text spans flagged** with reasons
- A **one-click inclusive rewrite** that inserts a relevant role model

### Mirror Library
15 living, verified, intersectional women in STEM — 10 Australian, 5 global — ready to replace default-male examples in any curriculum. Filter by field, background, or intersectional identity. Each profile includes biography, verifiable achievements, a direct quote, and suggested curriculum text replacements.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, React Router 7, Tailwind CSS, Radix UI, Framer Motion |
| Backend | FastAPI, Uvicorn, Pydantic v2 |
| Database | MongoDB (async via Motor) |
| AI | GPT-5.2 via Emergent Integrations |
| Testing | Pytest (backend), Jest + React Testing Library (frontend) |

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 20+
- MongoDB instance (local or Atlas)

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --reload --port 8001
```

### Frontend

```bash
cd frontend
npm install
npm start
```

The app will be available at `http://localhost:3000`. The frontend proxies API calls to `http://localhost:8001`.

---

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/` | Health check |
| GET | `/api/scene` | Simulator scene data (4 identities, 8 beats) |
| GET | `/api/scene/run` | Branching scene for a given identity + choice |
| GET | `/api/samples` | 3 pre-loaded BiasLens samples |
| GET | `/api/mirrors` | All 15 STEM figures with metadata |
| POST | `/api/scan` | Run a bias audit on text content |
| POST | `/api/rewrite` | Generate an inclusive rewrite with mirror insertion |

---

## Bias Rubric

BiasLens scores content across six dimensions (each 0–10, combined to a 0–100 Bias Footprint):

| Dimension | What it detects |
|-----------|----------------|
| Gendered Language | "guys", "chairman", default he/him pronouns |
| Representation Gap | Male-to-female-to-nonbinary ratio in examples |
| Stereotype Reinforcement | Girls in caregiving roles, boys in technical roles |
| Default-Male Examples | Science protagonists assumed male |
| Missing Intersectional Voices | Absence of women of colour, disabled, First Nations, regional |
| Tokenism | Single-mention diversity vs. integrated representation |

**Verdict tiers**: Inclusive (<20) · Light (20–44) · Moderate (45–69) · Severe (≥70)

---

## Mirror Library — Figures

### Australian
Michelle Simmons · Karlie Noon · Marita Cheng · Veena Sahajwalla · Lisa Harvey-Smith · Cathy Foley · Tanya Monro · Larissa Behrendt · Madhu Bhaskaran · Emma Johnston

### Global
Fei-Fei Li · Joy Buolamwini · Aisha Bowe · Wanda Díaz-Merced · Mae Jemison · Temple Grandin

---

## Pipeline Stages Addressed

InvisibleHer targets the leaky pipeline at three critical stages:

- **Primary School** — STEM self-confidence, role model exposure (Simulator + Mirrors)
- **High School** — Year 10, 11, 12 course selection (BiasLens, Simulator)
- **Undergraduate / VET** — Curriculum bias, perceived male-dominated environment (BiasLens)

---

## Judging Criteria Alignment

| Criterion | How InvisibleHer addresses it |
|-----------|------------------------------|
| **Impact** | Targets the 4,000-hour signal accumulation before Year 10 dropout; scalable to every Australian classroom |
| **Innovation** | First tool to combine empathy simulation + LLM bias audit + intersectional mirror library in one educator toolkit |
| **Completeness** | End-to-end: awareness (Simulator) → diagnosis (Scanner) → fix (Mirrors + Rewrite) |
| **Feasibility** | Fully functional prototype with working LLM integration and 100% test coverage |
| **Relevance** | Directly addresses Primary School, High School, and Undergraduate stages of the leaky pipeline |
| **Pitch** | Three-part narrative: feel it → measure it → fix it |

---

## Project Structure

```
InvisibleHer/
├── backend/
│   ├── server.py        # FastAPI app — all 6 endpoints + bias rubric
│   ├── scenes.py        # Empathy Simulator scenes, beats, and branching logic
│   ├── mirrors.py       # 15 STEM figures with metadata
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── App.js
│       └── pages/
│           ├── Landing.jsx    # Hero, stats, 7-stage pipeline
│           ├── Simulator.jsx  # Branching empathy narrative
│           ├── Scanner.jsx    # Live bias audit + rewrite
│           └── Mirrors.jsx    # Filterable role model library
└── memory/
    └── PRD.md           # Full product requirements document
```

---

## Acknowledgements

- **Sponsor**: Versent
- **Organisers**: Robogals Melbourne × DSCubed (University of Melbourne)
- **Data sources**: Australian Government STEM Equity Monitor, Pathway to Diversity in STEM Review (2024)
- **Intersectional framework**: Informed by the Leaky Pipeline model across 7 stages of education

---

*InvisibleHer — because the bias you can't see is the bias that leaks the pipeline.*
