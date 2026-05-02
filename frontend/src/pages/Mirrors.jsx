import { useEffect, useState } from "react";
import { ax } from "@/App";

const FILTERS = [
  "First Nations", "Black", "Asian", "Latina", "disability", "blind",
  "neurodivergent", "autistic", "immigrant", "Indigenous Australian",
];

export default function Mirrors() {
  const [mirrors, setMirrors] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => { ax.get("/mirrors").then(r => setMirrors(r.data.mirrors)); }, []);

  const filtered = active ? mirrors.filter(m => m.tags.some(t => t.toLowerCase().includes(active.toLowerCase()))) : mirrors;

  return (
    <div data-testid="mirrors-page" className="px-8 md:px-14 py-12">
      <div className="grid grid-cols-12 gap-6 mb-10">
        <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">⌗ ML</div>
        <div className="col-span-12 md:col-span-11">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-3">Mirror Library</p>
          <h1 className="font-display text-[40px] md:text-[64px] leading-[0.95] max-w-[22ch]">When a girl reads a textbook, who does she see?</h1>
          <p className="mt-5 max-w-[60ch] text-[17px] text-[var(--ink-2)] leading-relaxed">
            A curated set of intersectional STEM figures BiasLens uses to replace default-male examples.
            Every entry is a real person with a verifiable claim.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8" data-testid="mirror-filters">
        <button onClick={() => setActive(null)} className={`font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 border rounded-full ${active===null ? "bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)]" : "border-[var(--line)]"}`}>All ({mirrors.length})</button>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setActive(f)} data-testid={`filter-${f}`} className={`font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 border rounded-full ${active===f ? "bg-[var(--coral)] text-[var(--cream)] border-[var(--coral)]" : "border-[var(--line)]"}`}>{f}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => (
          <article key={m.id} data-testid={`mirror-${m.id}`} className="border border-[var(--line)] bg-white/40 p-6 hover:border-[var(--ink)] transition-colors">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-2)]">{m.era} · {m.field}</p>
            <h3 className="font-display text-[26px] leading-tight mt-2">{m.name}</h3>
            <p className="text-[14px] text-[var(--ink-2)] mt-3 leading-snug">{m.blurb}</p>
            <div className="mt-4 flex flex-wrap gap-1">
              {m.tags.map(t => <span key={t} className="font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 border border-[var(--line)]">{t}</span>)}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
