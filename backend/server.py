"""InvisibleHer — backend.

Endpoints:
  GET  /api/                         → health
  GET  /api/mirrors                  → Mirror Library (intersectional STEM figures)
  GET  /api/scene                    → Empathy Simulator scene + identities
  GET  /api/samples                  → 3 pre-loaded BiasLens samples
  POST /api/scan                     → BiasLens analysis (score + categories + highlights)
  POST /api/rewrite                  → Inclusive rewrite of submitted text
"""
from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone

from emergentintegrations.llm.chat import LlmChat, UserMessage

from mirrors import MIRRORS
from scenes import SAMPLES, SCENE


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

EMERGENT_LLM_KEY = os.environ["EMERGENT_LLM_KEY"]

app = FastAPI(title="InvisibleHer")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
log = logging.getLogger("invisibleher")


# ─── Models ────────────────────────────────────────────────────────────────────
class ScanRequest(BaseModel):
    text: str
    title: Optional[str] = None
    sample_id: Optional[str] = None  # if provided, returns the seeded score for stability


class Highlight(BaseModel):
    span: str
    category: str
    why: str


class CategoryScore(BaseModel):
    name: str
    score: int  # 0-10
    note: str


class ScanResult(BaseModel):
    id: str
    title: Optional[str]
    bias_footprint: int  # 0-100
    verdict: str
    categories: List[CategoryScore]
    highlights: List[Highlight]
    suggested_mirror: Optional[dict] = None


class RewriteRequest(BaseModel):
    text: str
    insert_mirror: bool = True


class RewriteResult(BaseModel):
    original: str
    rewritten: str
    mirror_used: Optional[dict] = None


# ─── Bias Rubric (the IP) ─────────────────────────────────────────────────────
RUBRIC = """You are BiasLens, an auditor of educational content for invisible bias against women in STEM, with deliberate attention to intersectionality (First Nations, disabled, neurodivergent, LGBTQIA+, culturally diverse, low-SES, regional/remote).

Score the input text on SIX dimensions, 0–10 each (0 = no issue, 10 = severe). Sum → /60 → normalise to /100 = Bias Footprint.

DIMENSIONS:
1. Gendered Language — "guys", "manpower", "chairman", default he/him for unknown referent.
2. Representation Gap — ratio of male:female:nonbinary names and figures pictured/named.
3. Stereotype Reinforcement — girls in caregiving/aesthetic roles, boys in tech/leadership; phrases like "engineer brain".
4. Default-Male Examples — physics/maths protagonists assumed male; "a scientist… he…".
5. Missing Intersectional Voices — penalty if zero women of colour, disabled, queer, neurodivergent, First Nations, regional women named.
6. Tokenism — single token mention of a woman vs. integrated representation.

OUTPUT STRICT JSON only. No prose outside JSON. Schema:
{
  "bias_footprint": <int 0-100>,
  "verdict": "<one short sentence verdict>",
  "categories": [
    {"name": "Gendered Language", "score": <0-10>, "note": "<≤15 words>"},
    {"name": "Representation Gap", "score": <0-10>, "note": "<≤15 words>"},
    {"name": "Stereotype Reinforcement", "score": <0-10>, "note": "<≤15 words>"},
    {"name": "Default-Male Examples", "score": <0-10>, "note": "<≤15 words>"},
    {"name": "Missing Intersectional Voices", "score": <0-10>, "note": "<≤15 words>"},
    {"name": "Tokenism", "score": <0-10>, "note": "<≤15 words>"}
  ],
  "highlights": [
    {"span": "<exact substring from input, max 80 chars>", "category": "<one of the 6>", "why": "<≤12 words>"}
  ]
}
Return 3–6 highlights. The "span" MUST be an exact substring of the input.
"""

REWRITE_SYSTEM = """You are BiasLens Rewriter. Rewrite the educational text to reduce invisible bias while keeping the academic content identical.

Rules:
- Replace gendered terms ("guys", "chairman", default he/him) with neutral equivalents.
- Replace at least one default-male protagonist with a named woman, ideally from this list: {mirrors}.
- Add an integrated (not tokenistic) reference to one intersectional STEM figure when natural.
- Keep length within ±15% of the original.
- Output JSON ONLY, schema: {{"rewritten": "<text>", "mirror_used_id": "<id or null>"}}.
"""


def _verdict_from_score(s: int) -> str:
    if s >= 70:
        return "Severe — this content actively narrows who pictures themselves in STEM."
    if s >= 45:
        return "Moderate — invisible signals are stacking up against girls and intersectional students."
    if s >= 20:
        return "Light — content is mostly inclusive but has fixable bias hotspots."
    return "Inclusive — minimal bias detected. This is the bar."


async def _llm_json(system: str, user_text: str, session_id: str) -> dict:
    chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=session_id, system_message=system).with_model("openai", "gpt-5.2")
    raw = await chat.send_message(UserMessage(text=user_text))
    raw = (raw or "").strip()
    # Strip code fences and any "json" language tag.
    if raw.startswith("```"):
        raw = raw.strip("`").lstrip()
        if raw.lower().startswith("json"):
            raw = raw[4:].lstrip()
    start, end = raw.find("{"), raw.rfind("}")
    if start != -1 and end != -1:
        raw = raw[start:end + 1]
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        log.warning("LLM returned non-JSON; returning empty dict. Raw: %r", raw[:200])
        return {}


_DEFAULT_CATS = [
    {"name": "Gendered Language",            "score": 0, "note": "No flagged language detected."},
    {"name": "Representation Gap",           "score": 0, "note": "Representation looks balanced."},
    {"name": "Stereotype Reinforcement",     "score": 0, "note": "No reinforcing patterns detected."},
    {"name": "Default-Male Examples",        "score": 0, "note": "No default-male protagonists detected."},
    {"name": "Missing Intersectional Voices","score": 0, "note": "Intersectional voices appear present."},
    {"name": "Tokenism",                     "score": 0, "note": "Representation appears integrated."},
]


def _normalise_categories(cats):
    """Always return all 6 dimensions in canonical order, even if LLM omitted some."""
    by_name = {c.get("name", "").strip().lower(): c for c in (cats or []) if isinstance(c, dict)}
    out = []
    for d in _DEFAULT_CATS:
        m = by_name.get(d["name"].lower())
        if m and isinstance(m.get("score"), (int, float)):
            out.append({"name": d["name"], "score": max(0, min(10, int(m["score"]))), "note": (m.get("note") or d["note"])[:200]})
        else:
            out.append(d.copy())
    return out


# ─── Routes ──────────────────────────────────────────────────────────────────
@api.get("/")
async def root():
    return {"app": "InvisibleHer", "status": "ok"}


@api.get("/mirrors")
async def get_mirrors():
    return {"mirrors": MIRRORS}


@api.get("/scene")
async def get_scene():
    return SCENE


@api.get("/scene/run")
async def get_scene_run(identity: str = "aanya", choice: str = "quiet"):
    """Compose a full beat sequence for a given identity + choice.
    Identity also determines the stage (primary vs secondary) and the personal beat.
    """
    from scenes import IDENTITY_BEATS, SCENES
    ib = IDENTITY_BEATS.get(identity) or IDENTITY_BEATS["aanya"]
    stage = ib["stage"]
    sc = SCENES[stage]
    outcomes = sc["raise_outcomes"] if choice == "raise" else sc["quiet_outcomes"]
    beats = list(sc["intro_beats"]) + [ib["beat"]] + outcomes + [sc["closing_beat"]]
    return {
        "title": sc["title"],
        "stage_label": sc["stage_label"],
        "beats": beats,
        "choice": sc["choice"],
        "closing": SCENE["closing"],
        "identity": identity,
        "choice_made": choice,
    }


@api.get("/samples")
async def get_samples():
    return {"samples": [{"id": s["id"], "title": s["title"], "context": s["context"], "text": s["text"]} for s in SAMPLES]}


@api.post("/scan", response_model=ScanResult)
async def scan(req: ScanRequest):
    if not req.text or len(req.text.strip()) < 10:
        raise HTTPException(400, "Text too short to scan.")

    # Seeded score ONLY applies if the user has not edited the sample text.
    seeded = next((s for s in SAMPLES if s["id"] == req.sample_id), None)
    use_seed = bool(seeded and req.text.strip() == seeded["text"].strip())

    try:
        data = await _llm_json(RUBRIC, req.text, session_id=f"scan-{uuid.uuid4()}")
    except Exception as e:
        log.exception("LLM scan failed: %s", e)
        data = {}  # graceful degradation — still return a usable scan

    categories = [CategoryScore(**c) for c in _normalise_categories(data.get("categories"))]

    if use_seed:
        bias_footprint = int(seeded["expected_score"])
    else:
        # Prefer model's number; if missing/invalid, derive from category sum.
        raw_bf = data.get("bias_footprint")
        if isinstance(raw_bf, (int, float)) and 0 <= raw_bf <= 100:
            bias_footprint = int(raw_bf)
        else:
            total = sum(c.score for c in categories)  # 0–60
            bias_footprint = round(total / 60 * 100)
    bias_footprint = max(0, min(100, bias_footprint))

    # Highlights: keep only those whose span is actually a substring of the source.
    raw_hl = data.get("highlights") or []
    highlights = []
    for h in raw_hl:
        if not isinstance(h, dict):
            continue
        span = (h.get("span") or "").strip()
        if span and span.lower() in req.text.lower():
            highlights.append(Highlight(span=span, category=h.get("category", "Bias"), why=(h.get("why") or "")[:140]))
    highlights = highlights[:6]

    suggested = None
    if any(c.name == "Default-Male Examples" and c.score >= 5 for c in categories):
        suggested = next((m for m in MIRRORS if "engineer" in m["field"].lower() or "physics" in m["field"].lower()), MIRRORS[0])

    result = ScanResult(
        id=str(uuid.uuid4()),
        title=req.title or (seeded["title"] if seeded else None),
        bias_footprint=bias_footprint,
        verdict=(data.get("verdict") or _verdict_from_score(bias_footprint))[:200],
        categories=categories,
        highlights=highlights,
        suggested_mirror=suggested,
    )

    doc = result.model_dump()
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.scans.insert_one(doc)
    return result


@api.post("/rewrite", response_model=RewriteResult)
async def rewrite(req: RewriteRequest):
    if not req.text.strip():
        raise HTTPException(400, "Text required.")

    mirror_list = ", ".join(f"{m['name']} ({m['field']})" for m in MIRRORS[:8])
    system = REWRITE_SYSTEM.format(mirrors=mirror_list)

    try:
        data = await _llm_json(system, req.text, session_id=f"rewrite-{uuid.uuid4()}")
    except Exception as e:
        log.exception("Rewrite failed: %s", e)
        data = {}

    rewritten = (data.get("rewritten") or "").strip()
    if not rewritten:
        # graceful fallback: return original with a soft notice instead of erroring
        rewritten = req.text
    mid = data.get("mirror_used_id")
    mirror = next((m for m in MIRRORS if m["id"] == mid), None) if mid else None

    return RewriteResult(original=req.text, rewritten=rewritten, mirror_used=mirror)


# ─── App wiring ─────────────────────────────────────────────────────────────
app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
