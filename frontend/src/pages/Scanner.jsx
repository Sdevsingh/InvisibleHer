import { useEffect, useState } from "react";
import { ax } from "@/App";

function Dial({ value }) {
  const r = 54, c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const tone = value >= 70 ? "var(--coral)" : value >= 45 ? "#D08C3A" : value >= 20 ? "#8C8B3A" : "var(--moss)";
  return (
    <div className="relative w-[160px] h-[160px]" data-testid="bias-dial">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--line)" strokeWidth="6" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={tone} strokeWidth="6" strokeLinecap="round" className="dial-ring" style={{strokeDashoffset: offset}} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-[56px] leading-none">{value}</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-2)] mt-1">/ 100</span>
      </div>
    </div>
  );
}

function highlight(text, highlights) {
  if (!highlights?.length) return text;
  let out = text;
  // Replace longest first to avoid nesting issues
  const sorted = [...highlights].sort((a, b) => b.span.length - a.span.length);
  sorted.forEach((h, i) => {
    const safe = h.span.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(safe, "i"), `§§${i}§§`);
  });
  const parts = out.split(/(§§\d+§§)/);
  return parts.map((p, idx) => {
    const m = p.match(/§§(\d+)§§/);
    if (m) {
      const h = sorted[Number(m[1])];
      return <mark key={idx} className="bias" title={`${h.category}: ${h.why}`}>{h.span}</mark>;
    }
    return <span key={idx}>{p}</span>;
  });
}

export default function Scanner() {
  const [samples, setSamples] = useState([]);
  const [text, setText] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [rewriting, setRewriting] = useState(false);
  const [rewrite, setRewrite] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    ax.get("/samples").then(r => {
      setSamples(r.data.samples);
      // pre-load the first sample so the demo is instant
      if (r.data.samples?.length) {
        setActiveId(r.data.samples[0].id);
        setText(r.data.samples[0].text);
      }
    });
  }, []);

  async function runScan() {
    setError(""); setLoading(true); setResult(null); setRewrite(null);
    try {
      const r = await ax.post("/scan", { text, sample_id: activeId, title: samples.find(s=>s.id===activeId)?.title });
      setResult(r.data);
    } catch (e) {
      setError(e.response?.data?.detail || "Scan failed.");
    } finally { setLoading(false); }
  }

  async function runRewrite() {
    setRewriting(true); setRewrite(null);
    try {
      const r = await ax.post("/rewrite", { text, insert_mirror: true });
      setRewrite(r.data);
    } catch (e) {
      setError(e.response?.data?.detail || "Rewrite failed.");
    } finally { setRewriting(false); }
  }

  return (
    <div data-testid="scanner-page" className="px-8 md:px-14 py-12">
      {/* Header */}
      <div className="grid grid-cols-12 gap-6 mb-10">
        <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">⌗ BL</div>
        <div className="col-span-12 md:col-span-11">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-3">BiasLens · v0.1</p>
          <h1 className="font-display text-[40px] md:text-[64px] leading-[0.95] max-w-[20ch]">Score the room. <span className="italic" style={{color:"var(--coral)"}}>Then rewrite it.</span></h1>
          <p className="mt-5 max-w-[60ch] text-[17px] text-[var(--ink-2)] leading-relaxed">
            Drop in a worksheet, a slide, a paragraph. Six dimensions, one number, one rewriteable artefact.
            Demo samples are pre-loaded — click one and hit Scan.
          </p>
        </div>
      </div>

      {/* Sample chips */}
      <div className="flex flex-wrap gap-2 mb-6" data-testid="sample-chips">
        {samples.map(s => (
          <button
            key={s.id}
            data-testid={`sample-${s.id}`}
            onClick={() => { setActiveId(s.id); setText(s.text); setResult(null); setRewrite(null); setError(""); }}
            className={`font-mono text-[11px] uppercase tracking-[0.15em] px-4 py-2 border rounded-full transition-all ${activeId===s.id ? "bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)]" : "border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--cream)]"}`}
          >{s.title}</button>
        ))}
        <button
          data-testid="sample-custom"
          onClick={() => { setActiveId(null); setText(""); setResult(null); setRewrite(null); setError(""); }}
          className={`font-mono text-[11px] uppercase tracking-[0.15em] px-4 py-2 border border-dashed rounded-full ${!activeId ? "bg-[var(--coral)] text-[var(--cream)] border-[var(--coral)]" : "border-[var(--ink-2)] text-[var(--ink-2)]"}`}
        >+ Paste your own</button>
      </div>

      {/* Workspace */}
      <div className="grid grid-cols-12 gap-6">
        {/* Input + highlights */}
        <div className="col-span-12 lg:col-span-7 border border-[var(--line)] bg-white/40">
          <div className="border-b border-[var(--line)] px-5 py-3 flex items-center justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)]">Source</p>
            <p className="font-mono text-[10px] tabular-nums text-[var(--ink-2)]">{text.length} chars</p>
          </div>
          {result ? (
            <div data-testid="result-highlighted" className="p-6 whitespace-pre-wrap leading-relaxed text-[15px]">{highlight(text, result.highlights)}</div>
          ) : (
            <textarea
              data-testid="source-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste a worksheet, a slide, a paragraph…"
              className="w-full min-h-[420px] p-6 bg-transparent outline-none font-sans text-[15px] leading-relaxed resize-none"
            />
          )}
          <div className="border-t border-[var(--line)] px-5 py-4 flex flex-wrap gap-3 items-center">
            <button data-testid="scan-btn" onClick={runScan} disabled={loading || !text.trim()} className="btn-primary disabled:opacity-50">
              {loading ? "Scanning…" : "↳ Scan for bias"}
            </button>
            {result && (
              <button data-testid="rewrite-btn" onClick={runRewrite} disabled={rewriting} className="btn-ghost disabled:opacity-50">
                {rewriting ? "Rewriting…" : "Rewrite inclusively →"}
              </button>
            )}
            {result && (
              <button data-testid="reset-btn" onClick={() => { setResult(null); setRewrite(null); }} className="font-mono text-[11px] uppercase tracking-[0.15em] underline text-[var(--ink-2)] ml-auto">edit text</button>
            )}
          </div>
        </div>

        {/* Result */}
        <div className="col-span-12 lg:col-span-5">
          {error && <div data-testid="error" className="p-4 mb-4 border" style={{borderColor:"var(--coral)", color:"var(--coral)"}}>{error}</div>}

          {!result && !loading && (
            <div className="border border-dashed border-[var(--line)] p-8 text-[var(--ink-2)]">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] mb-3">Awaiting scan</p>
              <p className="text-[15px] leading-relaxed">Hit <span className="font-mono">SCAN</span> to compute the Bias Footprint. The score is a 0–100 composite of six dimensions defined in our public rubric.</p>
            </div>
          )}

          {loading && (
            <div data-testid="loading" className="border border-[var(--line)] p-8 animate-pulse">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] mb-3">Reading the room…</p>
              <p className="font-display text-[28px]">Counting pronouns. Checking for chairmen. Looking for the missing women.</p>
            </div>
          )}

          {result && (
            <div data-testid="result-panel">
              <div className="border border-[var(--ink)] bg-[var(--cream-2)] p-6 flex items-start gap-6">
                <Dial value={result.bias_footprint} />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)]">Bias Footprint</p>
                  <p className="font-display text-[24px] leading-tight mt-1 max-w-[24ch]">{result.verdict}</p>
                </div>
              </div>

              <div className="mt-6 border border-[var(--line)] bg-white/40">
                <div className="px-5 py-3 border-b border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)]">Six dimensions</p>
                </div>
                <div className="p-5 space-y-3">
                  {result.categories.map((c) => (
                    <div key={c.name} data-testid={`cat-${c.name}`}>
                      <div className="flex justify-between items-baseline">
                        <span className="font-mono text-[11px] uppercase tracking-[0.15em]">{c.name}</span>
                        <span className="font-mono text-[12px] tabular-nums">{c.score}/10</span>
                      </div>
                      <div className="h-[6px] bg-[var(--line)] mt-1 mb-1">
                        <div className="h-full" style={{ width: `${c.score * 10}%`, background: c.score >= 7 ? "var(--coral)" : c.score >= 4 ? "#D08C3A" : "var(--moss)" }} />
                      </div>
                      <p className="text-[12px] text-[var(--ink-2)] leading-snug">{c.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {result.suggested_mirror && (
                <div className="mt-6 border border-[var(--line)] p-5 bg-[var(--cream-2)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-2">Add a Mirror — suggested</p>
                  <p className="font-display text-[22px] leading-tight">{result.suggested_mirror.name}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--ink-2)] mt-1">{result.suggested_mirror.field}</p>
                  <p className="text-[14px] text-[var(--ink-2)] mt-2 leading-snug">{result.suggested_mirror.blurb}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rewrite */}
      {rewrite && (
        <div data-testid="rewrite-panel" className="mt-10 border-t border-[var(--ink)] pt-10">
          <div className="grid grid-cols-12 gap-6 mb-6">
            <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">⌗ RW</div>
            <div className="col-span-12 md:col-span-11">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-2">Rewritten</p>
              <h2 className="font-display text-[32px] md:text-[44px] leading-[1] max-w-[24ch]">Same content. <span className="italic" style={{color:"var(--coral)"}}>Different room.</span></h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-[var(--line)] bg-white/40">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] px-5 py-3 border-b border-[var(--line)]">Original</p>
              <pre className="p-5 whitespace-pre-wrap font-sans text-[14px] leading-relaxed">{rewrite.original}</pre>
            </div>
            <div className="border border-[var(--ink)] bg-[var(--cream-2)]">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] px-5 py-3 border-b border-[var(--ink)]">Rewritten</p>
              <pre className="p-5 whitespace-pre-wrap font-sans text-[14px] leading-relaxed">{rewrite.rewritten}</pre>
            </div>
          </div>
          {rewrite.mirror_used && (
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--ink-2)]">
              ↳ Mirror inserted: <span className="text-[var(--ink)]">{rewrite.mirror_used.name}</span> · {rewrite.mirror_used.field}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
