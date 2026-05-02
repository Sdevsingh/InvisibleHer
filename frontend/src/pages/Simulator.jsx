import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ax } from "@/App";

const BEAT_MS = 5200;

export default function Simulator() {
  const navigate = useNavigate();
  const [meta, setMeta] = useState(null);          // identity options + closing
  const [identity, setIdentity] = useState(null);
  const [run, setRun] = useState(null);            // scene-run payload
  const [phase, setPhase] = useState("intro");     // intro | choice | outcome | closing | done
  const [beatIdx, setBeatIdx] = useState(0);       // index inside the current phase's beat list
  const [signals, setSignals] = useState([]);
  const [counter, setCounter] = useState(0);
  const [chosen, setChosen] = useState(null);      // 'raise' | 'quiet' | null
  const timerRef = useRef(null);

  useEffect(() => { ax.get("/scene").then(r => setMeta(r.data)); }, []);

  // When identity changes, fetch the run payload (we'll filter beats by phase ourselves).
  useEffect(() => {
    if (!identity) return;
    ax.get(`/scene/run?identity=${identity.id}&choice=quiet`).then(r => setRun(r.data));
  }, [identity]);

  // Refetch when choice is made, so outcome beats reflect the branch.
  useEffect(() => {
    if (!identity || !chosen) return;
    ax.get(`/scene/run?identity=${identity.id}&choice=${chosen}`).then(r => setRun(r.data));
  }, [chosen, identity]);

  // Slice beats by phase. Total order: intro(0..2) -> personal(3) -> choice -> outcome(5..7) -> closing(8)
  const beats = run?.beats || [];
  const introBeats = beats.slice(0, 4);            // 3 intro + 1 personal
  const outcomeBeats = beats.slice(4, 7);          // 3 outcome
  const closingBeat = beats[7];

  function pushSignal(sig, bump = 1) {
    if (!sig) return;
    setSignals(s => [{ ...sig, key: `${Date.now()}-${Math.random()}` }, ...s]);
    setCounter(c => c + bump);
  }

  // Advance the intro/personal phase.
  useEffect(() => {
    if (!run || phase !== "intro") return;
    if (beatIdx >= introBeats.length) {
      // Intro done → go to choice
      setPhase("choice");
      setBeatIdx(0);
      return;
    }
    const beat = introBeats[beatIdx];
    timerRef.current = setTimeout(() => {
      pushSignal(beat?.signal, Math.floor(Math.random() * 2) + 1);
      setBeatIdx(i => i + 1);
    }, BEAT_MS);
    return () => clearTimeout(timerRef.current);
  }, [run, phase, beatIdx, introBeats.length]); // eslint-disable-line

  // Advance outcome phase after a choice is made.
  useEffect(() => {
    if (!run || phase !== "outcome") return;
    if (beatIdx >= outcomeBeats.length) {
      setPhase("closing_beat");
      setBeatIdx(0);
      return;
    }
    const beat = outcomeBeats[beatIdx];
    timerRef.current = setTimeout(() => {
      pushSignal(beat?.signal, Math.floor(Math.random() * 2) + 1);
      setBeatIdx(i => i + 1);
    }, BEAT_MS);
    return () => clearTimeout(timerRef.current);
  }, [run, phase, beatIdx, outcomeBeats.length]); // eslint-disable-line

  // Closing beat (single beat) → done.
  useEffect(() => {
    if (!run || phase !== "closing_beat") return;
    timerRef.current = setTimeout(() => {
      pushSignal(closingBeat?.signal, 2);
      setPhase("done");
    }, BEAT_MS);
    return () => clearTimeout(timerRef.current);
  }, [run, phase, closingBeat]); // eslint-disable-line

  function makeChoice(opt) {
    pushSignal(run?.choice?.signal, 2);
    setChosen(opt);
    setPhase("outcome");
    setBeatIdx(0);
  }

  function reset() {
    clearTimeout(timerRef.current);
    setIdentity(null); setRun(null); setPhase("intro"); setBeatIdx(0);
    setSignals([]); setCounter(0); setChosen(null);
  }

  if (!meta) return <div className="p-14 font-mono text-sm">Loading…</div>;

  // ── Identity selection ────────────────────────────────────────────
  if (!identity) {
    const primary = meta.identities.filter(i => i.stage === "primary");
    const secondary = meta.identities.filter(i => i.stage !== "primary");
    return (
      <div className="scene scene-vignette relative min-h-[80vh] flex items-center" data-testid="simulator-identity-screen">
        <div className="px-8 md:px-14 py-20 max-w-5xl mx-auto relative z-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-6">Empathy Simulator · ~60 seconds</p>
          <h1 className="font-display text-[48px] md:text-[72px] leading-[0.95] mb-10">Pick a card.<br/><span className="italic" style={{color:"var(--coral)"}}>Be her</span> for the next minute.</h1>

          <p className="font-mono text-[11px] uppercase tracking-[0.25em] opacity-60 mb-3">Primary School · Year 4</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
            {primary.map((id) => <IdentityCard key={id.id} id={id} onClick={() => setIdentity(id)} />)}
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.25em] opacity-60 mb-3">High School · Year 9</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {secondary.map((id) => <IdentityCard key={id.id} id={id} onClick={() => setIdentity(id)} />)}
          </div>

          <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.2em] opacity-50 max-w-[60ch]">
            Each identity sees a different beat in this scene. Each choice you make changes what happens next. Both stages are part of our MVP.
          </p>
        </div>
      </div>
    );
  }

  // ── Loading run payload ───────────────────────────────────────────
  if (!run) return <div className="scene min-h-[80vh] p-14 font-mono text-sm text-white/60">Composing the scene…</div>;

  // ── Closing card ──────────────────────────────────────────────────
  if (phase === "done") {
    return (
      <div className="scene scene-vignette relative min-h-[80vh]" data-testid="simulator-closing">
        <motion.div initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.6}} className="relative z-10 px-8 md:px-14 py-20 max-w-5xl mx-auto">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-6">{run.title} · END · {run.stage_label}</p>
          <p className="font-display text-[120px] md:text-[200px] leading-none count-pop" style={{color:"var(--coral)"}}>{meta.closing.signal_count}</p>
          <h1 className="font-display text-[36px] md:text-[56px] leading-[1] mt-4 max-w-[22ch]">{meta.closing.headline}</h1>
          <p className="mt-6 text-[20px] md:text-[24px] opacity-80 max-w-[40ch]">{meta.closing.subline}</p>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] opacity-60">
            You played as {identity.label} · You chose to {chosen === "raise" ? (identity.stage === "primary" ? "put your hand up" : "raise your hand") : (identity.stage === "primary" ? "look down" : "stay quiet")}.
          </p>
          <p className="mt-10 max-w-[55ch] opacity-70 leading-relaxed">
            Now imagine the textbook this class is teaching from. The slide deck. The Year 10 elective brochure.
            Each is a layer of the same signal. We can score every one of them.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button onClick={() => navigate("/scanner")} className="btn-primary" data-testid="closing-go-scanner">Score the worksheet →</button>
            <button onClick={reset} className="btn-ghost" data-testid="closing-replay">Replay with another identity</button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Live scene ────────────────────────────────────────────────────
  let currentBeat = null;
  if (phase === "intro")        currentBeat = introBeats[beatIdx];
  if (phase === "outcome")      currentBeat = outcomeBeats[beatIdx];
  if (phase === "closing_beat") currentBeat = closingBeat;
  const showChoice = phase === "choice";

  return (
    <div className="scene scene-vignette relative min-h-[80vh]" data-testid="simulator-scene">
      <div className="relative z-10 px-8 md:px-14 py-12 grid grid-cols-12 gap-6 items-start">
        <div className="col-span-12 lg:col-span-8">
          <div className="flex items-center justify-between mb-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60">{run.title} · {run.stage_label}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60">You are <span style={{color:"var(--coral)"}}>{identity.label}</span></p>
          </div>

          <div className="min-h-[420px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {showChoice ? (
                <motion.div key="choice" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0}} transition={{duration:0.4}} data-testid="scene-choice">
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-4">A moment</p>
                  <p className="font-display text-[34px] md:text-[44px] leading-[1.05] mb-8 max-w-[28ch]">{run.choice.prompt}</p>
                  <div className="flex flex-col md:flex-row gap-3">
                    {run.choice.options.map((opt) => (
                      <button key={opt.id} onClick={() => makeChoice(opt.id)} data-testid={`scene-choice-${opt.id}`}
                        className="text-left border border-white/20 hover:border-[var(--coral)] p-5 transition-all flex-1 hover:bg-white/5">
                        <p className="font-display text-[22px]">{opt.label}</p>
                        <p className="text-[13px] opacity-60 mt-1 italic">{opt.outcome}</p>
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div key={`${phase}-${beatIdx}`} initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} exit={{opacity:0}} transition={{duration:0.5}} data-testid="scene-dialogue">
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-60 mb-3">{currentBeat?.speaker}</p>
                  <p className="font-display text-[28px] md:text-[40px] leading-[1.15] cursor-blink max-w-[34ch]">"{currentBeat?.text}"</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Beat progress (8 segments total) */}
          <div className="mt-12 flex gap-1">
            {Array.from({length: 8}).map((_, i) => {
              const completed =
                (phase === "intro"        && i < beatIdx) ||
                (phase === "choice"       && i < 4) ||
                (phase === "outcome"      && i < 4 + beatIdx) ||
                (phase === "closing_beat" && i < 7) ||
                (phase === "done");
              return <div key={i} className={`h-[3px] flex-1 ${completed ? "bg-[var(--coral)]" : "bg-white/15"}`} />;
            })}
          </div>
        </div>

        <aside className="col-span-12 lg:col-span-4 lg:sticky lg:top-6 border border-white/15 bg-black/30 backdrop-blur-md p-5">
          <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] opacity-70">Invisible Signal Feed</p>
            <span className="w-2 h-2 rounded-full bg-[var(--coral)] pulse-coral" />
          </div>
          <motion.div key={counter} initial={{scale: 0.7, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{type: "spring", stiffness: 260, damping: 20}}
            className="text-[64px] font-display leading-none" style={{color:"var(--coral)"}} data-testid="signal-counter">{counter}</motion.div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-60 mt-1">bias signals</p>

          <ul className="mt-6 space-y-3 max-h-[360px] overflow-auto pr-1">
            <AnimatePresence initial={false}>
              {signals.length === 0 && <li className="text-[13px] opacity-50">Listening…</li>}
              {signals.map((s) => (
                <motion.li key={s.key} layout initial={{opacity:0, x:-8}} animate={{opacity:1, x:0}} exit={{opacity:0}}
                  data-testid="signal-item" className="border-l-2 pl-3 py-1" style={{borderColor:"var(--coral)"}}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--coral)]">{s.category}</p>
                  <p className="text-[14px] opacity-90 leading-snug">{s.note}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </aside>
      </div>
    </div>
  );
}

function IdentityCard({ id, onClick }) {
  return (
    <motion.button
      whileHover={{x: 4, borderColor: "rgba(255,90,78,1)"}}
      transition={{duration: 0.2}}
      data-testid={`identity-${id.id}`}
      onClick={onClick}
      className="text-left border border-white/20 p-6 transition-colors hover:bg-white/5 group"
    >
      <p className="font-display text-[28px] group-hover:text-[var(--coral)] transition-colors">{id.label}</p>
      <p className="font-mono text-[12px] uppercase tracking-[0.15em] opacity-60 mt-2">{id.tags}</p>
    </motion.button>
  );
}
