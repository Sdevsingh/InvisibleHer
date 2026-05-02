import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ax } from "@/App";

const FILTERS = [
  "Australian", "First Nations", "Black", "Asian", "Latina",
  "disability", "blind", "neurodivergent", "autistic", "immigrant",
];

export default function Mirrors() {
  const [mirrors, setMirrors] = useState([]);
  const [active, setActive] = useState(null);
  const [openId, setOpenId] = useState(null);

  useEffect(() => { ax.get("/mirrors").then(r => setMirrors(r.data.mirrors)); }, []);

  const filtered = active ? mirrors.filter(m => m.tags.some(t => t.toLowerCase().includes(active.toLowerCase()))) : mirrors;
  const open = mirrors.find(m => m.id === openId);

  // Lock body scroll while modal is open.
  useEffect(() => {
    document.body.style.overflow = openId ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [openId]);

  return (
    <div data-testid="mirrors-page" className="px-8 md:px-14 py-12">
      <div className="grid grid-cols-12 gap-6 mb-10">
        <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">⌗ ML</div>
        <div className="col-span-12 md:col-span-11">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-3">Mirror Library</p>
          <h1 className="font-display text-[40px] md:text-[64px] leading-[0.95] max-w-[22ch]">When a girl reads a textbook, who does she see?</h1>
          <p className="mt-5 max-w-[60ch] text-[17px] text-[var(--ink-2)] leading-relaxed">
            A curated set of <em>living</em> intersectional STEM figures BiasLens uses to replace default-male examples.
            Every entry is a real person with a verifiable claim. Tap a card to open her profile.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8" data-testid="mirror-filters">
        <button onClick={() => setActive(null)} data-testid="filter-all" className={`font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 border rounded-full ${active===null ? "bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)]" : "border-[var(--line)]"}`}>All ({mirrors.length})</button>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setActive(f)} data-testid={`filter-${f}`} className={`font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 border rounded-full ${active===f ? "bg-[var(--coral)] text-[var(--cream)] border-[var(--coral)]" : "border-[var(--line)]"}`}>{f}</button>
        ))}
      </div>

      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {filtered.map((m) => (
            <motion.button
              layoutId={`card-${m.id}`}
              key={m.id}
              data-testid={`mirror-${m.id}`}
              onClick={() => setOpenId(m.id)}
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0}}
              transition={{duration: 0.35}}
              whileHover={{y: -3, borderColor: "var(--ink)"}}
              className="text-left border border-[var(--line)] bg-white/40 p-6 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--coral)]"
            >
              <motion.p layoutId={`era-${m.id}`} className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-2)]">{m.era} · {m.field}</motion.p>
              <motion.h3 layoutId={`name-${m.id}`} className="font-display text-[26px] leading-tight mt-2">{m.name}</motion.h3>
              <motion.p layoutId={`blurb-${m.id}`} className="text-[14px] text-[var(--ink-2)] mt-3 leading-snug">{m.blurb}</motion.p>
              <div className="mt-4 flex flex-wrap gap-1">
                {m.tags.slice(0,4).map(t => <span key={t} className="font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 border border-[var(--line)]">{t}</span>)}
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--coral)]">↳ Open profile</p>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Profile modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}
            transition={{duration: 0.25}}
            style={{background: "rgba(14, 27, 44, 0.78)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)"}}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10"
            onClick={() => setOpenId(null)}
            data-testid="mirror-modal"
          >
            <motion.article
              layoutId={`card-${open.id}`}
              onClick={(e) => e.stopPropagation()}
              className="bg-[var(--cream)] max-w-3xl w-full max-h-[90vh] overflow-auto border border-[var(--ink)] relative"
              transition={{type: "spring", stiffness: 220, damping: 28}}
            >
              <button onClick={() => setOpenId(null)} data-testid="mirror-modal-close"
                className="absolute top-4 right-4 font-mono text-[11px] uppercase tracking-[0.15em] px-3 py-1.5 border border-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--cream)] transition-colors z-10">
                Close ✕
              </button>

              <div className="p-8 md:p-12 border-b border-[var(--line)]">
                <motion.p layoutId={`era-${open.id}`} className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--coral)]">{open.era} · {open.field}</motion.p>
                <motion.h2 layoutId={`name-${open.id}`} className="font-display text-[44px] md:text-[64px] leading-[0.95] mt-3">{open.name}</motion.h2>
                <motion.p layoutId={`blurb-${open.id}`} className="mt-4 text-[16px] md:text-[18px] text-[var(--ink-2)] leading-relaxed max-w-[60ch]">{open.blurb}</motion.p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {open.tags.map(t => <span key={t} className="font-mono text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 border border-[var(--line)]">{t}</span>)}
                </div>
              </div>

              {open.quote && (
                <motion.blockquote
                  initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} transition={{delay: 0.2, duration: 0.4}}
                  className="px-8 md:px-12 py-8 md:py-10 bg-[var(--cream-2)] border-b border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-3">In her words</p>
                  <p className="font-display italic text-[24px] md:text-[32px] leading-[1.2] max-w-[40ch]" style={{color:"var(--ink)"}}>
                    "{open.quote}"
                  </p>
                </motion.blockquote>
              )}

              {open.achievements?.length > 0 && (
                <motion.section
                  initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} transition={{delay: 0.3, duration: 0.4}}
                  className="px-8 md:px-12 py-8 border-b border-[var(--line)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-4">Selected work</p>
                  <ul className="space-y-2">
                    {open.achievements.map((a, i) => (
                      <motion.li key={i}
                        initial={{opacity: 0, x: -8}} animate={{opacity: 1, x: 0}} transition={{delay: 0.35 + i*0.06, duration: 0.3}}
                        className="flex gap-3 items-baseline">
                        <span className="font-mono text-[10px] tabular-nums text-[var(--coral)]">{String(i+1).padStart(2,"0")}</span>
                        <span className="text-[15px] leading-relaxed">{a}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.section>
              )}

              {open.why_matters && (
                <motion.section
                  initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} transition={{delay: 0.5, duration: 0.4}}
                  className="px-8 md:px-12 py-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-3">Why she's a Mirror</p>
                  <p className="text-[16px] leading-relaxed max-w-[60ch] text-[var(--ink-2)]">{open.why_matters}</p>
                </motion.section>
              )}
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
