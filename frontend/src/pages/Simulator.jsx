import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ax } from "@/App";

export default function Simulator() {
  const navigate = useNavigate();
  const [scene, setScene] = useState(null);
  const [identity, setIdentity] = useState(null);
  const [beatIdx, setBeatIdx] = useState(0);
  const [signals, setSignals] = useState([]);
  const [counter, setCounter] = useState(0);
  const [choiceMade, setChoiceMade] = useState(null);
  const [done, setDone] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => { ax.get("/scene").then(r => setScene(r.data)); }, []);

  // Auto-advance dialogue beats; pause on choice beats.
  useEffect(() => {
    if (!identity || !scene || done) return;
    const beat = scene.beats[beatIdx];
    if (!beat) { setDone(true); return; }
    if (beat.choice && choiceMade === null) return; // wait for input
    timerRef.current = setTimeout(() => {
      // Add the signal for this beat
      if (beat.signal) {
        setSignals(s => [{ ...beat.signal, key: `${beatIdx}-${Date.now()}` }, ...s]);
        setCounter(c => c + (beat.choice ? 2 : Math.floor(Math.random() * 2) + 1));
      }
      setBeatIdx(i => i + 1);
      setChoiceMade(null);
    }, beat.choice ? 600 : 5200);
    return () => clearTimeout(timerRef.current);
  }, [beatIdx, identity, scene, choiceMade, done]);

  if (!scene) return <div className="p-14 font-mono text-sm">Loading…</div>;

  // ── Identity selection screen ──────────────────────────────────────────
  if (!identity) {
    return (
      <div className="scene scene-vignette relative min-h-[80vh] flex items-center" data-testid="simulator-identity-screen">
        <div className="px-8 md:px-14 py-20 max-w-5xl mx-auto relative z-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-6">Empathy Simulator · 60 seconds</p>
          <h1 className="font-display text-[48px] md:text-[72px] leading-[0.95] mb-10">Pick a card.<br/><span className="italic" style={{color:"var(--coral)"}}>Be her</span> for the next minute.</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scene.identities.map((id) => (
              <button
                key={id.id}
                data-testid={`identity-${id.id}`}
                onClick={() => setIdentity(id)}
                className="text-left border border-white/20 hover:border-[var(--coral)] p-6 transition-all hover:translate-x-1 hover:bg-white/5 group"
              >
                <p className="font-display text-[28px] group-hover:text-[var(--coral)] transition-colors">{id.label}</p>
                <p className="font-mono text-[12px] uppercase tracking-[0.15em] opacity-60 mt-2">{id.tags}</p>
              </button>
            ))}
          </div>
          <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.2em] opacity-50 max-w-[60ch]">
            Note: this scene is composited from real classroom audits and intersectionality research. The teacher is fictional. The signals are not.
          </p>
        </div>
      </div>
    );
  }

  // ── Closing card ───────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="scene scene-vignette relative min-h-[80vh]" data-testid="simulator-closing">
        <div className="relative z-10 px-8 md:px-14 py-20 max-w-5xl mx-auto">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-6">{scene.title} · END</p>
          <p className="font-display text-[120px] md:text-[200px] leading-none count-pop" style={{color:"var(--coral)"}}>{scene.closing.signal_count}</p>
          <h1 className="font-display text-[36px] md:text-[56px] leading-[1] mt-4 max-w-[22ch]">{scene.closing.headline}</h1>
          <p className="mt-6 text-[20px] md:text-[24px] opacity-80 max-w-[40ch]">{scene.closing.subline}</p>
          <p className="mt-10 max-w-[55ch] opacity-70 leading-relaxed">
            Now imagine the textbook this class is teaching from. The slide deck. The Year 10 elective brochure.
            Each is a layer of the same signal. We can score every one of them.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button onClick={() => navigate("/scanner")} className="btn-primary" data-testid="closing-go-scanner">Score the worksheet →</button>
            <button onClick={() => { setIdentity(null); setBeatIdx(0); setSignals([]); setCounter(0); setDone(false); }} className="btn-ghost" data-testid="closing-replay">Replay</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Live scene ─────────────────────────────────────────────────────────
  const beat = scene.beats[beatIdx];
  return (
    <div className="scene scene-vignette relative min-h-[80vh]" data-testid="simulator-scene">
      <div className="relative z-10 px-8 md:px-14 py-12 grid grid-cols-12 gap-6 items-start">
        {/* Stage */}
        <div className="col-span-12 lg:col-span-8">
          <div className="flex items-center justify-between mb-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60">{scene.title}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60">You are <span style={{color:"var(--coral)"}}>{identity.label}</span></p>
          </div>

          <div className="min-h-[420px] flex flex-col justify-center">
            {beat?.choice ? (
              <div data-testid="scene-choice">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-4">A moment</p>
                <p className="font-display text-[34px] md:text-[44px] leading-[1.05] mb-8 max-w-[28ch]">{beat.prompt}</p>
                <div className="flex flex-col md:flex-row gap-3">
                  {beat.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => setChoiceMade(oi)}
                      data-testid={`scene-choice-${oi}`}
                      disabled={choiceMade !== null}
                      className={`text-left border ${choiceMade === oi ? "border-[var(--coral)] bg-white/5" : "border-white/20 hover:border-[var(--coral)]"} p-5 transition-all flex-1 disabled:opacity-50`}
                    >
                      <p className="font-display text-[22px]">{opt.label}</p>
                      {choiceMade === oi && <p className="text-[14px] opacity-70 mt-2 italic">{opt.outcome}</p>}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div data-testid="scene-dialogue">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-3">{beat?.speaker}</p>
                <p className="font-display text-[32px] md:text-[46px] leading-[1.1] cursor-blink max-w-[26ch]">"{beat?.text}"</p>
              </div>
            )}
          </div>

          {/* Beat progress */}
          <div className="mt-12 flex gap-1">
            {scene.beats.map((_, i) => (
              <div key={i} className={`h-[3px] flex-1 ${i <= beatIdx ? "bg-[var(--coral)]" : "bg-white/15"}`} />
            ))}
          </div>
        </div>

        {/* Side panel — invisible signal feed */}
        <aside className="col-span-12 lg:col-span-4 lg:sticky lg:top-6 border border-white/15 bg-black/30 backdrop-blur-md p-5">
          <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-70">Invisible Signal Feed</p>
            <span className="w-2 h-2 rounded-full bg-[var(--coral)] pulse-coral" />
          </div>
          <div className="text-[64px] font-display leading-none count-pop" style={{color:"var(--coral)"}} key={counter} data-testid="signal-counter">{counter}</div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-60 mt-1">bias signals</p>

          <ul className="mt-6 space-y-3 max-h-[360px] overflow-auto pr-1">
            {signals.length === 0 && <li className="text-[13px] opacity-50">Listening…</li>}
            {signals.map((s) => (
              <li key={s.key} data-testid="signal-item" className="border-l-2 pl-3 py-1" style={{borderColor:"var(--coral)"}}>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--coral)]">{s.category}</p>
                <p className="text-[14px] opacity-90 leading-snug">{s.note}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
