"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Play,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  MessagesSquare,
  LineChart,
  ShieldAlert,
  Boxes,
  Plus,
  Minus,
  Check,
  TrendingUp,
} from "lucide-react";
import { HeroVisual } from "./hero-visual";

type AuthMode = "signin" | "signup";

/* ── Content ───────────────────────────────────────────────────────────────── */

const CAPABILITIES = [
  {
    id: "01",
    icon: MessagesSquare,
    title: "Ask in plain English",
    body: "Query any connected database the way you'd ask a teammate. Tambo Lens translates intent into safe, guard‑railed SQL and returns answers — not raw rows.",
  },
  {
    id: "02",
    icon: LineChart,
    title: "Generative dashboards",
    body: "Charts, tables, and KPI grids assemble themselves around your question. Pin what matters and a live dashboard builds itself as you explore.",
  },
  {
    id: "03",
    icon: Boxes,
    title: "Schema‑aware by design",
    body: "A continuously‑refreshed model of your tables, columns, and relationships means answers are grounded in how your data is actually shaped.",
  },
  {
    id: "04",
    icon: ShieldAlert,
    title: "Anomaly detection",
    body: "Continuous scans surface the spikes, drops, and drifts that matter — pushed to an alerts feed before they become incidents.",
  },
];

const INTEGRATIONS = [
  "PostgreSQL",
  "MySQL",
  "Snowflake",
  "BigQuery",
  "Redshift",
  "SQLite",
  "Supabase",
  "Databricks",
];

const FAQ = [
  {
    q: "How does Tambo Lens understand my database?",
    a: "On connect, Tambo Lens introspects your schema — tables, columns, types, and relationships — to build a live model of your data. Every question is grounded in that model, so answers reflect how your data is actually structured.",
  },
  {
    q: "Is my data safe?",
    a: "Connection strings are encrypted at rest. Generated queries pass through guardrails that enforce read‑only access and block destructive or unbounded operations before anything touches your database.",
  },
  {
    q: "Do I have to write SQL?",
    a: "No. Ask in natural language and Tambo Lens generates the query for you. If you want the SQL, it's always one click away — inspect it, edit it, or run your own.",
  },
  {
    q: "Can I try it without connecting a database?",
    a: "Yes. The demo account comes pre‑connected to a sample database so you can explore chat, generative dashboards, and anomaly detection in seconds.",
  },
];

/* ── Component ─────────────────────────────────────────────────────────────── */

export function AuthView() {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "signup") {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name }),
        });
        const data = await res.json();
        if (!data.success) {
          setError(data.error || "Failed to create account");
          setLoading(false);
          return;
        }
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(
          mode === "signin"
            ? "Invalid email or password"
            : "Account created but sign-in failed. Try signing in."
        );
      } else {
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError("");
    setDemoLoading(true);

    try {
      const initRes = await fetch("/api/init", { method: "POST" });
      const initData = await initRes.json();
      if (!initData.success) {
        setError(initData.error || "Failed to initialize demo environment.");
        setDemoLoading(false);
        return;
      }

      const result = await signIn("credentials", {
        email: "demo@tambolens.com",
        password: "demo1234",
        redirect: false,
      });

      if (result?.error) {
        setError("Demo login failed. Make sure the database is initialized.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setDemoLoading(false);
    }
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#0d0c0b] text-white antialiased selection:bg-white selection:text-black">
      {/* ── Floating Nav (glass) ──────────────────────────────────────────── */}
      <header className="fixed inset-x-0 top-4 z-50 px-4">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 rounded-full border border-white/15 bg-gradient-to-b from-white/[0.12] to-white/[0.04] pl-5 pr-2 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.18)] backdrop-blur-2xl backdrop-saturate-150">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5"
          >
            <LensMark />
            <span className="text-sm font-semibold tracking-tight">
              Tambo Lens
            </span>
          </button>

          <nav className="hidden items-center gap-7 md:flex">
            {[
              { label: "Product", id: "product" },
              { label: "How it works", id: "how" },
              { label: "FAQ", id: "faq" },
            ].map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-sm text-white/60 transition-colors hover:text-white"
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={() => scrollTo("get-started")}
              className="hidden rounded-full px-4 py-2 text-sm text-white/70 transition-colors hover:text-white sm:block"
            >
              Sign in
            </button>
            <button
              onClick={handleDemoLogin}
              disabled={demoLoading || loading}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white/90 disabled:opacity-60"
            >
              {demoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Try the demo
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/10">
        {/* white spotlight glow — lifts the hero off the page */}
        <div className="pointer-events-none absolute left-1/2 top-[-18%] h-[640px] w-[1050px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.30),rgba(255,255,255,0.10)_40%,transparent_72%)] blur-2xl" />
        {/* soft top wash */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-white/[0.12] to-transparent" />

        {/* grid backdrop */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 90% 70% at 60% 0%, black 30%, transparent 100%)",
          }}
        />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 pb-24 pt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10 lg:pt-40">
          {/* LEFT — copy */}
          <div className="text-center lg:text-left">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-white/60">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2fb7a4] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#2fb7a4]" />
              </span>
              Intent‑driven analytics
            </div>

            <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.2rem]">
              Talk to your data.
              <br />
              <span className="bg-gradient-to-r from-[#f6c56b] via-[#f4a63d] to-[#ef7a4d] bg-clip-text text-transparent">
                Watch it answer
              </span>{" "}
              itself.
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-balance text-lg leading-relaxed text-white/55 lg:mx-0">
              Tambo Lens connects to Postgres, Snowflake, or BigQuery in
              minutes — then turns plain‑English questions into guarded SQL,
              live dashboards, and anomaly alerts. No pipelines. No BI backlog.
            </p>

            <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:justify-start">
              <button
                onClick={handleDemoLogin}
                disabled={demoLoading || loading}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-white/90 disabled:opacity-60"
              >
                {demoLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                Try with demo account
              </button>
              <button
                onClick={() => scrollTo("get-started")}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/[0.08]"
              >
                Create an account
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* trust chips */}
            <div className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2 lg:justify-start">
              {[
                "Read‑only & encrypted",
                "Answers in seconds",
                "8+ databases",
              ].map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-2 text-xs text-white/45"
                >
                  <Check className="h-3.5 w-3.5 text-[#f4b13d]" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* RIGHT — live product demo with floating cards */}
          <div className="relative">
            <HeroVisual />

            {/* floating insight bubble */}
            <div className="hero-drift absolute -left-4 top-24 hidden w-52 rounded-xl border border-white/10 bg-[#101012]/90 p-3 shadow-2xl backdrop-blur-md lg:block">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2fb7a4]/15">
                  <TrendingUp className="h-3.5 w-3.5 text-[#6fd6c6]" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] text-white/45">
                    Revenue · QoQ
                  </p>
                  <p className="text-sm font-semibold text-white">+18.2%</p>
                </div>
              </div>
            </div>

            {/* floating anomaly alert */}
            <div className="hero-drift--slow absolute -right-4 bottom-16 hidden w-56 rounded-xl border border-[#ef6a4a]/25 bg-[#160e0a]/90 p-3 shadow-2xl backdrop-blur-md lg:block">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ef6a4a]/15">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#f2916f]" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] text-white/45">
                    Anomaly detected
                  </p>
                  <p className="truncate text-sm font-semibold text-white">
                    p95 latency 2.4×
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Integrations marquee */}
        <div className="relative border-t border-white/10 py-6">
          <p className="mb-5 text-center font-mono text-[11px] uppercase tracking-widest text-white/35">
            Connects to the databases you already run
          </p>
          <div
            className="relative overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
            }}
          >
            <div className="hero-marquee flex w-max gap-14">
              {[...INTEGRATIONS, ...INTEGRATIONS].map((name, i) => (
                <span
                  key={`${name}-${i}`}
                  className="whitespace-nowrap text-base font-medium text-white/35"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Capabilities (Section 02) ─────────────────────────────────────── */}
      <section id="product" className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionLabel index="02" label="Product" />
          <h2 className="mt-6 max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            One layer between your questions and your data.
          </h2>

          <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <div
                key={c.id}
                className="group relative bg-[#0d0c0b] p-8 transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                    <c.icon className="h-5 w-5 text-white/80" />
                  </div>
                  <span className="font-mono text-xs text-white/30">
                    {c.id}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-semibold tracking-tight">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/50">
                  {c.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works (Section 03) ─────────────────────────────────────── */}
      <section id="how" className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionLabel index="03" label="How it works" />
          <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-3">
            {[
              {
                step: "Connect",
                body: "Point Tambo Lens at a database with a connection string. It's encrypted, introspected, and modeled — read‑only, always.",
              },
              {
                step: "Ask",
                body: "Type a question. Tambo Lens plans the query against your schema, runs it behind guardrails, and returns a real answer.",
              },
              {
                step: "Watch it build",
                body: "Results render as charts and tables. Pin them into dashboards, and let anomaly scans keep watch in the background.",
              },
            ].map((s, i) => (
              <div key={s.step} className="relative">
                <span className="font-mono text-sm text-white/30">
                  0{i + 1}
                </span>
                <div className="mt-4 h-px w-full bg-white/10" />
                <h3 className="mt-5 text-xl font-semibold tracking-tight">
                  {s.step}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/50">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Get started / Auth (Section 04) ───────────────────────────────── */}
      <section
        id="get-started"
        className="relative overflow-hidden border-b border-white/10"
      >
        <div className="pointer-events-none absolute left-1/2 top-0 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(244,177,61,0.12),transparent_60%)] blur-2xl" />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-16 px-6 py-24 lg:grid-cols-2">
          {/* Left copy */}
          <div className="flex flex-col justify-center">
            <SectionLabel index="04" label="Get started" />
            <h2 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Start asking your
              <br />
              data questions.
            </h2>
            <p className="mt-5 max-w-md text-white/55">
              Spin up the demo instantly, or create an account to connect your
              own database. No setup, no pipelines, no dashboards to configure.
            </p>

            <button
              onClick={handleDemoLogin}
              disabled={demoLoading || loading}
              className="mt-8 inline-flex w-fit items-center gap-2 rounded-md border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/[0.08] disabled:opacity-60"
            >
              {demoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Explore with the demo account
            </button>
          </div>

          {/* Right — auth card */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 backdrop-blur-sm">
            <div className="mb-6 flex gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-1">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMode(m);
                    setError("");
                  }}
                  className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                    mode === m
                      ? "bg-white text-black"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {m === "signin" ? "Sign in" : "Sign up"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <Field
                  id="name"
                  label="Name"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={setName}
                  disabled={loading}
                />
              )}
              <Field
                id="email"
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={setEmail}
                disabled={loading}
              />
              <Field
                id="password"
                label="Password"
                type="password"
                placeholder={
                  mode === "signup" ? "At least 6 characters" : "Your password"
                }
                value={password}
                onChange={setPassword}
                disabled={loading}
                minLength={mode === "signup" ? 6 : undefined}
              />

              {error && (
                <div className="flex items-center gap-2 rounded-md border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || demoLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-4 py-3 text-sm font-medium text-black transition-colors hover:bg-white/90 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "signin" ? "Sign in" : "Create account"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-white/40">
              {mode === "signin" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    onClick={() => {
                      setMode("signup");
                      setError("");
                    }}
                    className="text-white underline-offset-4 hover:underline"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={() => {
                      setMode("signin");
                      setError("");
                    }}
                    className="text-white underline-offset-4 hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ (Section 05) ──────────────────────────────────────────────── */}
      <section id="faq" className="border-b border-white/10">
        <div className="mx-auto max-w-3xl px-6 py-24">
          <SectionLabel index="05" label="FAQ" />
          <h2 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
            Questions, answered.
          </h2>
          <div className="mt-12 divide-y divide-white/10 border-y border-white/10">
            {FAQ.map((item, i) => {
              const open = openFaq === i;
              return (
                <div key={item.q}>
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="text-base font-medium">{item.q}</span>
                    {open ? (
                      <Minus className="h-4 w-4 shrink-0 text-white/50" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-white/50" />
                    )}
                  </button>
                  {open && (
                    <p className="pb-5 pr-10 text-sm leading-relaxed text-white/55">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA banner ────────────────────────────────────────────────────── */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center">
          <h2 className="mx-auto max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Your database can answer for itself.
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={handleDemoLogin}
              disabled={demoLoading || loading}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-white/90 disabled:opacity-60"
            >
              {demoLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Try the demo
            </button>
            <button
              onClick={() => scrollTo("get-started")}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-white/15 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/[0.06]"
            >
              Create an account
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <LensMark />
            <span className="text-sm font-semibold">Tambo Lens</span>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-white/35">
            Intent‑driven analytics · Built with Tambo
          </p>
          <div className="flex items-center gap-4 text-xs text-white/40">
            <span>SOC 2</span>
            <span className="h-1 w-1 rounded-full bg-white/20" />
            <span>Encrypted at rest</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ── Bits ──────────────────────────────────────────────────────────────────── */

function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-white/40">
      <span>{index}</span>
      <span className="h-px w-8 bg-white/20" />
      <span>{label}</span>
    </div>
  );
}

function Field({
  id,
  label,
  type,
  placeholder,
  value,
  onChange,
  disabled,
  minLength,
}: {
  id: string;
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  minLength?: number;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-white/70">
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        disabled={disabled}
        minLength={minLength}
        className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-white/30 focus:bg-white/[0.05] disabled:opacity-50"
      />
    </div>
  );
}

function LensMark() {
  return (
    <span className="relative flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/5">
      <span className="h-3 w-3 rounded-full border border-white/70" />
      <span className="absolute h-1.5 w-1.5 rounded-full bg-white" />
    </span>
  );
}
