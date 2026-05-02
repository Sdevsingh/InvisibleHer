"""InvisibleHer backend pytest suite."""
import os
import pytest
import requests

BASE = os.environ.get("REACT_APP_BACKEND_URL", "https://build-demo-34.preview.emergentagent.com").rstrip("/")
API = f"{BASE}/api"
TIMEOUT = 90


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# --- health ---
def test_root(client):
    r = client.get(f"{API}/", timeout=TIMEOUT)
    assert r.status_code == 200
    assert r.json().get("app") == "InvisibleHer"


# --- scene ---
def test_scene(client):
    r = client.get(f"{API}/scene", timeout=TIMEOUT)
    assert r.status_code == 200
    d = r.json()
    assert len(d["identities"]) == 4
    assert len(d["beats"]) == 8
    assert "closing" in d and d["closing"]["signal_count"] == 17


# --- mirrors ---
def test_mirrors(client):
    r = client.get(f"{API}/mirrors", timeout=TIMEOUT)
    assert r.status_code == 200
    ms = r.json()["mirrors"]
    assert len(ms) == 15
    for m in ms:
        for k in ("id", "name", "field", "blurb", "tags"):
            assert k in m, f"missing {k} in {m}"


# --- samples ---
def test_samples(client):
    r = client.get(f"{API}/samples", timeout=TIMEOUT)
    assert r.status_code == 200
    ids = {s["id"] for s in r.json()["samples"]}
    assert ids == {"yr8-physics-worksheet", "khan-paragraph", "rewritten-inclusive"}


# --- scan: seeded scores ---
@pytest.mark.parametrize("sid,expected", [
    ("yr8-physics-worksheet", 74),
    ("khan-paragraph", 41),
    ("rewritten-inclusive", 12),
])
def test_scan_seeded(client, sid, expected):
    samples = client.get(f"{API}/samples", timeout=TIMEOUT).json()["samples"]
    text = next(s for s in samples if s["id"] == sid)["text"]
    r = client.post(f"{API}/scan", json={"text": text, "sample_id": sid}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["bias_footprint"] == expected
    assert len(d["categories"]) == 6
    for c in d["categories"]:
        assert 0 <= c["score"] <= 10
    assert 3 <= len(d["highlights"]) <= 6
    for h in d["highlights"]:
        assert h["span"] in text, f"highlight span not substring: {h['span']!r}"
    assert isinstance(d["verdict"], str) and d["verdict"]


# --- scan: custom text (LLM live) ---
def test_scan_custom_llm(client):
    text = "A man pushes a cart. The chairman approved the plan. Each scientist must remember he should test."
    r = client.post(f"{API}/scan", json={"text": text}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    d = r.json()
    assert 50 <= d["bias_footprint"] <= 100
    assert len(d["highlights"]) >= 3


# --- scan validation ---
def test_scan_too_short(client):
    r = client.post(f"{API}/scan", json={"text": "hi"}, timeout=TIMEOUT)
    assert r.status_code == 400


# --- rewrite ---
def test_rewrite(client):
    original = (
        "A man pushes a cart with 100 N of force. The chairman of the engineering "
        "committee approved his design. Each scientist must remember he is responsible."
    )
    r = client.post(f"{API}/rewrite", json={"text": original, "insert_mirror": True}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["original"] == original
    assert d["rewritten"] and d["rewritten"] != original
    # meaningful change: should remove "chairman" or "he"
    rw = d["rewritten"].lower()
    assert ("chairman" not in rw) or ("guys" not in rw)
