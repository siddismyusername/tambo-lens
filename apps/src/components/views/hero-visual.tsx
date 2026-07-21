"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Sparkles, TrendingUp, AlertTriangle } from "lucide-react";

type Tone = "positive" | "alert";

type Scenario = {
  q: string;
  tone: Tone;
  kpis: { label: string; value: string; delta: string; up: boolean }[];
  bars: number[];
  spike?: number;
  caption: string;
};

const SCENARIOS: Scenario[] = [
  {
    q: "What drove revenue last quarter?",
    tone: "positive",
    kpis: [
      { label: "Revenue", value: "$2.41M", delta: "+18.2%", up: true },
      { label: "New customers", value: "1,204", delta: "+9.4%", up: true },
      { label: "Avg deal", value: "$1,998", delta: "+3.1%", up: true },
    ],
    bars: [40, 52, 47, 63, 58, 74, 69, 92],
    caption: "Revenue up 18% — Enterprise expansion led EMEA growth.",
  },
  {
    q: "How are signups trending by plan?",
    tone: "positive",
    kpis: [
      { label: "Signups", value: "8,412", delta: "+12.6%", up: true },
      { label: "Pro conversion", value: "24.1%", delta: "+2.3%", up: true },
      { label: "Churn", value: "1.8%", delta: "-0.4%", up: true },
    ],
    bars: [30, 44, 39, 51, 60, 58, 76, 84],
    caption: "Pro plan is 62% of new activations and accelerating.",
  },
  {
    q: "Any anomalies in checkout latency?",
    tone: "alert",
    kpis: [
      { label: "p95 latency", value: "842ms", delta: "+141%", up: false },
      { label: "Error rate", value: "3.2%", delta: "+2.1%", up: false },
      { label: "Affected users", value: "512", delta: "live", up: false },
    ],
    bars: [24, 26, 25, 28, 27, 30, 62, 96],
    spike: 7,
    caption: "Spike detected 14:20 UTC — p95 latency 2.4× baseline.",
  },
];

type Phase = "typing" | "thinking" | "reveal";

export function HeroVisual() {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<Phase>("typing");
  const s = SCENARIOS[idx];

  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) =>
      new Promise<void>((res) => timers.push(setTimeout(res, ms)));

    (async () => {
      let i = 0;
      // brief initial pause so the first frame isn't mid-animation
      await wait(500);
      while (!cancelled) {
        setIdx(i);
        setPhase("typing");
        setTyped("");
        const q = SCENARIOS[i].q;
        for (let c = 1; c <= q.length; c++) {
          if (cancelled) return;
          setTyped(q.slice(0, c));
          await wait(34);
        }
        await wait(450);
        setPhase("thinking");
        await wait(950);
        setPhase("reveal");
        await wait(4600);
        i = (i + 1) % SCENARIOS.length;
      }
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  const accent = s.tone === "alert" ? "#f59e0b" : "#34d399";
  const revealed = phase === "reveal";

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <style>{HERO_CSS}</style>

      {/* animated aurora behind the frame */}
      <div className="pointer-events-none absolute -inset-24 -z-10">
        <div className="hero-blob hero-blob--a" />
        <div className="hero-blob hero-blob--b" />
        <div className="hero-blob hero-blob--c" />
      </div>

      {/* browser frame */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c0c0e]/90 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        {/* chrome */}
        <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.02] px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <div className="mx-auto flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-white/40">
            app.tambolens.com
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Live
          </div>
        </div>

        {/* prompt bar */}
        <div className="border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
            <Sparkles className="h-4 w-4 shrink-0 text-white/50" />
            <span className="text-sm text-white/90">
              {typed}
              {phase === "typing" && (
                <span className="ml-0.5 inline-block h-4 w-[2px] -translate-y-[1px] animate-pulse bg-white/70 align-middle" />
              )}
            </span>
          </div>
        </div>

        {/* answer canvas */}
        <div className="relative min-h-[340px] px-5 py-6">
          {!revealed ? (
            <ThinkingState phase={phase} />
          ) : (
            <div key={idx} className="space-y-6">
              {/* caption line */}
              <div
                className="hero-fade flex items-center gap-2 text-sm"
                style={{ animationDelay: "40ms" }}
              >
                {s.tone === "alert" ? (
                  <AlertTriangle
                    className="h-4 w-4 shrink-0"
                    style={{ color: accent }}
                  />
                ) : (
                  <TrendingUp
                    className="h-4 w-4 shrink-0"
                    style={{ color: accent }}
                  />
                )}
                <span className="text-white/80">{s.caption}</span>
              </div>

              {/* KPI row */}
              <div className="grid grid-cols-3 gap-3">
                {s.kpis.map((k, i) => (
                  <div
                    key={k.label}
                    className="hero-fade rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    style={{ animationDelay: `${140 + i * 90}ms` }}
                  >
                    <p className="truncate text-[11px] uppercase tracking-wide text-white/40">
                      {k.label}
                    </p>
                    <p className="mt-1.5 text-2xl font-semibold tracking-tight">
                      {k.value}
                    </p>
                    <p
                      className="mt-1 flex items-center gap-1 text-xs font-medium"
                      style={{ color: k.up ? "#34d399" : "#f59e0b" }}
                    >
                      <ArrowUp
                        className={`h-3 w-3 ${k.up ? "" : "rotate-180"}`}
                      />
                      {k.delta}
                    </p>
                  </div>
                ))}
              </div>

              {/* bar chart */}
              <div
                className="hero-fade rounded-xl border border-white/10 bg-white/[0.02] p-5"
                style={{ animationDelay: "420ms" }}
              >
                <div className="flex h-32 items-end gap-2">
                  {s.bars.map((h, i) => {
                    const hot = s.spike !== undefined && i >= s.spike;
                    const c = hot ? "#f59e0b" : accent;
                    return (
                      <div
                        key={i}
                        className="hero-bar flex-1 rounded-t-[3px]"
                        style={{
                          height: `${h}%`,
                          background: `linear-gradient(to top, ${c}, ${c}55)`,
                          animationDelay: `${480 + i * 55}ms`,
                        }}
                      />
                    );
                  })}
                </div>
                <div className="mt-3 flex justify-between font-mono text-[10px] text-white/25">
                  {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"].map(
                    (m) => (
                      <span key={m}>{m}</span>
                    )
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ThinkingState({ phase }: { phase: Phase }) {
  return (
    <div className="space-y-6">
      {phase === "thinking" && (
        <div className="flex items-center gap-2 text-sm text-white/50">
          <span className="hero-dot" />
          <span className="hero-dot" style={{ animationDelay: "160ms" }} />
          <span className="hero-dot" style={{ animationDelay: "320ms" }} />
          <span className="ml-2 font-mono text-xs">
            planning query against schema…
          </span>
        </div>
      )}
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="hero-shimmer h-[92px] rounded-xl border border-white/10"
          />
        ))}
      </div>
      <div className="hero-shimmer h-[168px] rounded-xl border border-white/10" />
    </div>
  );
}

const HERO_CSS = `
@keyframes heroFade {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.hero-fade { animation: heroFade 0.55s cubic-bezier(0.22,1,0.36,1) both; }

@keyframes heroGrow {
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
}
.hero-bar {
  transform-origin: bottom;
  animation: heroGrow 0.6s cubic-bezier(0.22,1,0.36,1) both;
}

@keyframes heroShimmer {
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}
.hero-shimmer {
  background: linear-gradient(90deg, rgba(255,255,255,0.015) 0%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.015) 100%);
  background-size: 800px 100%;
  animation: heroShimmer 1.4s linear infinite;
}

@keyframes heroDot {
  0%, 100% { opacity: 0.25; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-3px); }
}
.hero-dot {
  width: 6px; height: 6px; border-radius: 9999px;
  background: currentColor; display: inline-block;
  animation: heroDot 1s ease-in-out infinite;
}

.hero-blob {
  position: absolute;
  border-radius: 9999px;
  filter: blur(80px);
  opacity: 0.5;
}
.hero-blob--a {
  top: -10%; left: 10%; width: 420px; height: 420px;
  background: radial-gradient(circle, rgba(52,211,153,0.35), transparent 65%);
  animation: heroFloatA 14s ease-in-out infinite;
}
.hero-blob--b {
  top: 0; right: 5%; width: 460px; height: 460px;
  background: radial-gradient(circle, rgba(96,165,250,0.35), transparent 65%);
  animation: heroFloatB 17s ease-in-out infinite;
}
.hero-blob--c {
  bottom: -20%; left: 35%; width: 500px; height: 500px;
  background: radial-gradient(circle, rgba(167,139,250,0.28), transparent 65%);
  animation: heroFloatC 20s ease-in-out infinite;
}
@keyframes heroFloatA {
  0%, 100% { transform: translate(0,0) scale(1); }
  50% { transform: translate(60px,40px) scale(1.15); }
}
@keyframes heroFloatB {
  0%, 100% { transform: translate(0,0) scale(1); }
  50% { transform: translate(-50px,50px) scale(1.1); }
}
@keyframes heroFloatC {
  0%, 100% { transform: translate(0,0) scale(1); }
  50% { transform: translate(30px,-40px) scale(1.12); }
}
@keyframes heroDrift {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
.hero-drift { animation: heroDrift 6s ease-in-out infinite; }
.hero-drift--slow { animation: heroDrift 8.5s ease-in-out infinite; }

@keyframes heroMarquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.hero-marquee { animation: heroMarquee 26s linear infinite; }

@media (prefers-reduced-motion: reduce) {
  .hero-fade, .hero-bar, .hero-shimmer, .hero-dot,
  .hero-blob--a, .hero-blob--b, .hero-blob--c,
  .hero-drift, .hero-drift--slow, .hero-marquee { animation: none !important; }
  .hero-fade, .hero-bar { opacity: 1; transform: none; }
}
`;
