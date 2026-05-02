import { Link } from "react-router-dom";

const STATS = [
  { num: "25%", label: "of Year 12 IT, physics & engineering enrolments are girls" },
  { num: "36%", label: "of STEM uni students in Australia identified as female (2021)" },
  { num: "16%", label: "pay gap in STEM industries (2023)" },
  { num: "4,000h", label: "of classroom signal a girl absorbs before Year 10 subject selection" },
];

const PIPELINE = [
  { stage: "Early Education", influencer: "Parents",            barrier: "Gender stereotypes · perceptions of self" },
  { stage: "Primary School",  influencer: "Educators · Peers",  barrier: "STEM self-confidence · access to extracurriculars" },
  { stage: "High School",     influencer: "Career counsellors", barrier: "Year 10/11/12 course selection" },
  { stage: "Undergraduate",   influencer: "Employers",          barrier: "'Perceived as male-dominated' · harassment" },
  { stage: "Entry Career",    influencer: "Mentors",            barrier: "Networking · confidence to apply" },
  { stage: "Mid Career",      influencer: "Senior sponsors",    barrier: "Unrecognised career breaks" },
  { stage: "Senior Career",   influencer: "Senior sponsors",    barrier: "Gender-biased tenure · re-entry" },
];

export default function Landing() {
  return (
    <div data-testid="landing-page">
      {/* Hero */}
      <section className="px-8 md:px-14 pt-16 pb-24 grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">
          ⌗ 01
        </div>
        <div className="col-span-12 md:col-span-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-6">
            A prototype · Robogals × DSCubed × Versent · 2026
          </p>
          <h1 className="font-display text-[52px] md:text-[88px] leading-[0.92] tracking-tight">
            The bias you can't <span className="italic">see</span><br/>
            is the bias that <span className="accent-underline">leaks</span><br/>
            the pipeline.
          </h1>
          <p className="mt-10 max-w-[58ch] text-[19px] md:text-[21px] leading-relaxed text-[var(--ink-2)]">
            Existing solutions try to fix the girl. <em>InvisibleHer</em> fixes the room she walks into — the
            worksheets, the slides, the textbook example, the moment her teacher says <span className="font-mono text-[15px]">"alright guys"</span>.
            We score it. We rewrite it.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/simulator" className="btn-primary" data-testid="cta-simulator">⏵  Enter the Simulator</Link>
            <Link to="/scanner"   className="btn-ghost"   data-testid="cta-scanner"  >Try BiasLens →</Link>
          </div>
        </div>
        <aside className="col-span-12 md:col-span-3 md:pl-6 md:border-l border-[var(--line)] mt-10 md:mt-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-4">A new metric</p>
          <p className="font-display text-[64px] leading-none">/100</p>
          <p className="font-display text-[28px] mt-1">Bias Footprint</p>
          <p className="text-[14px] text-[var(--ink-2)] mt-3 leading-relaxed">
            A score that didn't exist this morning. Six dimensions, one number, one rewriteable artefact.
          </p>
        </aside>
      </section>

      {/* Bias-strip marquee */}
      <section className="border-y border-[var(--line)] bg-[var(--cream-2)] overflow-hidden">
        <div className="flex marquee-track whitespace-nowrap py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-[var(--ink-2)]">
          {Array(2).fill(null).map((_, i) => (
            <div key={i} className="flex gap-12 px-6">
              <span>↳ "alright guys"</span><span>· chairman ·</span><span>"a man pushes a cart"</span>
              <span>· "engineer brain" ·</span><span>"physics is more of a guy thing"</span><span>· boys see me at lunch ·</span>
              <span>"good lad"</span><span>· "manpower" ·</span><span>he calculated the trajectory</span><span>· she was decorative ·</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="px-8 md:px-14 py-20 grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">⌗ 02</div>
        <div className="col-span-12 md:col-span-11">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-3">The leak, in numbers</p>
          <h2 className="font-display text-[36px] md:text-[56px] leading-[1] mb-12 max-w-[20ch]">Australia is losing a generation of women between Year 8 and Year 12.</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-y-10 md:gap-x-10">
            {STATS.map((s) => (
              <div key={s.label} data-testid={`stat-${s.num}`} className="border-t border-[var(--ink)] pt-4">
                <p className="font-display text-[64px] md:text-[80px] leading-none">{s.num}</p>
                <p className="text-[14px] mt-3 leading-snug text-[var(--ink-2)] max-w-[28ch]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pipeline */}
      <section className="px-8 md:px-14 py-20 bg-[var(--cream-2)] border-y border-[var(--line)]">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">⌗ 03</div>
          <div className="col-span-12 md:col-span-11">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--ink-2)] mb-3">Where we play</p>
            <h2 className="font-display text-[36px] md:text-[56px] leading-[1] max-w-[22ch] mb-12">The 7 stages of the leaky pipeline — and the 3 we attack first.</h2>
            <div className="border-t border-[var(--ink)]">
              {PIPELINE.map((p, i) => {
                const active = i < 3;
                return (
                  <div key={p.stage} data-testid={`pipeline-${i}`} className={`grid grid-cols-12 gap-3 py-5 border-b border-[var(--line)] ${active ? "" : "opacity-50"}`}>
                    <div className="col-span-1 font-mono text-[12px] tabular-nums text-[var(--ink-2)]">{String(i+1).padStart(2,'0')}</div>
                    <div className="col-span-11 md:col-span-3 font-display text-[22px]">{p.stage}</div>
                    <div className="col-span-12 md:col-span-3 font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--ink-2)] flex items-center">{p.influencer}</div>
                    <div className="col-span-12 md:col-span-4 text-[15px] text-[var(--ink-2)] flex items-center">{p.barrier}</div>
                    <div className="col-span-12 md:col-span-1 flex md:justify-end items-center">
                      {active ? <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-2 py-1" style={{background:"var(--coral)", color:"var(--cream)"}}>MVP</span>
                              : <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-2)]">roadmap</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-8 md:px-14 py-24 grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-1 font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--ink-2)] hidden md:block">⌗ 04</div>
        <div className="col-span-12 md:col-span-8">
          <h2 className="font-display text-[40px] md:text-[68px] leading-[0.96] max-w-[18ch]">
            The pipeline doesn't leak because girls aren't smart enough.
          </h2>
          <p className="font-display text-[28px] md:text-[36px] mt-6 italic" style={{color:"var(--coral)"}}>
            It leaks because the room is wrong.
          </p>
          <p className="mt-8 max-w-[58ch] text-[18px] text-[var(--ink-2)] leading-relaxed">
            We built the score that grades the room. And the rewrite that fixes it. Start with 60 seconds inside one.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/simulator" className="btn-primary" data-testid="cta-simulator-2">Be her for 60 seconds</Link>
            <Link to="/scanner"   className="btn-ghost"   data-testid="cta-scanner-2"  >Score a worksheet</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
