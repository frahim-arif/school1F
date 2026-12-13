"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, GraduationCap, RefreshCw, Star, TrendingUp, Users } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";
const wrap = "mx-auto max-w-7xl px-4 sm:px-6 md:px-8";
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com").replace(/\/+$/, "");

/* default = navy blue + amber. Other looks: emerald, midnight, rose */
const THEMES = {
  navy:     { deep: "#0A1B33", deep2: "#12306A", gold: "#F5B731", goldL: "#FFD166", ink: "#0B1B33", sky: "#3B82F6" },
  emerald:  { deep: "#0D3B31", deep2: "#134E41", gold: "#C9992B", goldL: "#E9BE55", ink: "#10231E", sky: "#2F8F77" },
  midnight: { deep: "#14213D", deep2: "#1D2F57", gold: "#E88D2A", goldL: "#FFC873", ink: "#0F172A", sky: "#4A73C9" },
  rose:     { deep: "#3B1745", deep2: "#55215F", gold: "#E0607E", goldL: "#FF9DB4", ink: "#26112D", sky: "#A24D95" },
};

/* Counts up to the number inside a string like "1,234", "12+" or "—" (shown as-is). */
function useCountUp(value, start) {
  const raw = String(value ?? "");
  const target = parseInt(raw.replace(/[^0-9]/g, ""), 10);
  const numeric = Number.isFinite(target) && /\d/.test(raw);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!start || !numeric) return;
    let raf;
    let t0;
    const step = (t) => {
      if (!t0) t0 = t;
      const p = Math.min((t - t0) / 1600, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [start, numeric, target]);

  if (!numeric) return raw;
  return n.toLocaleString("en-IN") + (raw.includes("+") ? "+" : "");
}

function StatTile({ icon: Icon, value, title, index, shown }) {
  const display = useCountUp(value, shown);
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-md transition duration-700 ease-out hover:-translate-y-1 hover:bg-white/15 motion-reduce:transition-none sm:rounded-3xl sm:p-6 ${
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
      style={{ transitionDelay: shown ? `${index * 110}ms` : "0ms" }}
    >
      {/* gold edge that grows on hover */}
      <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-[color:var(--sg-gold)] transition duration-500 group-hover:scale-x-100 motion-reduce:transition-none" />
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)] shadow-lg shadow-black/20 transition duration-500 group-hover:rotate-6 sm:h-12 sm:w-12 sm:rounded-2xl">
        <Icon size={20} />
      </span>
      <p className={`${H} relative mt-3 text-3xl font-black tabular-nums text-white sm:mt-4 sm:text-4xl lg:text-5xl`}>
        {display}
      </p>
      <p className="relative mt-0.5 text-xs font-semibold text-white/80 sm:text-sm">{title}</p>
    </div>
  );
}

/* One rolling digit (a 0-9 strip that slides to the right number) */
function Digit({ d }) {
  return (
    <span className="relative inline-block h-[1.3em] w-[0.82em] overflow-hidden rounded-md bg-black/40 ring-1 ring-white/20 sm:rounded-lg">
      <span
        className="flex flex-col transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
        style={{ transform: `translateY(-${d * 10}%)`, height: "1300%" }}
      >
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className="flex h-[1.3em] flex-none items-center justify-center font-black leading-none text-[color:var(--sg-goldL)]">
            {i}
          </span>
        ))}
      </span>
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/60" />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent" />
    </span>
  );
}

function Odometer({ value, shown }) {
  const text = value === null ? "—" : value.toLocaleString("en-IN");
  const chars = text.split("");
  return (
    <div className={`${H} flex items-center gap-1 text-[28px] sm:gap-1.5 sm:text-[44px]`} aria-label={text}>
      {chars.map((c, i) =>
        /\d/.test(c) ? (
          <Digit key={`${chars.length}-${i}`} d={shown ? Number(c) : 0} />
        ) : (
          <span key={`${chars.length}-${i}`} className="px-0.5 font-black text-white/70">
            {c}
          </span>
        )
      )}
    </div>
  );
}

/* Props: values you already compute in page.jsx.
   `visitors` is the NUMBER from useVisitors() (or null). The panel keeps itself
   up to date by polling GET /api/visitors every `pollMs`.
   topColor / bottomColor = colour of the wave edges, match the sections above and below. */
export default function StatsSection({
  studentsValue = "—",
  teachersValue = "—",
  yearsOfService = 0,
  visitors = null,
  apiBase = API_BASE,
  pollMs = 30000,
  theme = "navy",
  topColor = "text-white",
  bottomColor = "text-slate-50",
}) {
  const T = THEMES[theme] || THEMES.navy;
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => [`--sg-${k}`, v]));

  const ref = useRef(null);
  const baseRef = useRef(null);
  const [shown, setShown] = useState(false);
  const [live, setLive] = useState(null);
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // keep the visitor total live
  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        setSpin(true);
        const res = await fetch(`${apiBase}/api/visitors`, { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        const total = Number(json?.data?.total ?? json?.total);
        if (alive && Number.isFinite(total)) setLive(total);
      } catch {
        /* keep last value */
      } finally {
        setTimeout(() => alive && setSpin(false), 900);
      }
    };
    const id = setInterval(load, pollMs);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [apiBase, pollMs]);

  const current = live ?? (Number.isFinite(visitors) ? visitors : null);
  useEffect(() => {
    if (current !== null && baseRef.current === null) baseRef.current = current;
  }, [current]);
  const delta = current !== null && baseRef.current !== null ? current - baseRef.current : 0;

  const stats = [
    { icon: GraduationCap, value: studentsValue, title: "Students" },
    { icon: Users, value: teachersValue, title: "Teachers" },
    { icon: Star, value: `${yearsOfService}+`, title: "Years of service" },
  ];

  return (
    <section style={vars} className="relative overflow-hidden bg-[color:var(--sg-deep)] pb-16 pt-14 md:pb-24 md:pt-20">
      <style>{`
        @keyframes st-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(40px,24px)}}
        .st-drift{animation:st-drift 16s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.st-drift{animation:none}}
      `}</style>

      {/* standard background: diagonal gradient + two soft glows + faint dot grid */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[color:var(--sg-deep2)] via-[color:var(--sg-deep)] to-[color:var(--sg-deep)]" />
      <div className="st-drift pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[color:var(--sg-sky)] opacity-30 blur-[100px]" />
      <div className="st-drift pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[color:var(--sg-gold)] opacity-15 blur-[100px]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "26px 26px" }}
      />

      {/* shallow wave edges: set topColor / bottomColor to match neighbouring sections */}
      <svg className={`pointer-events-none absolute inset-x-0 top-0 block h-5 w-full md:h-9 ${topColor}`} viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0 0H1440V44C1200 6 960 6 720 34C480 62 240 62 0 28Z" />
      </svg>
      <svg className={`pointer-events-none absolute inset-x-0 bottom-0 block h-5 w-full rotate-180 md:h-9 ${bottomColor}`} viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0 0H1440V44C1200 6 960 6 720 34C480 62 240 62 0 28Z" />
      </svg>

      <div ref={ref} className={`${wrap} relative grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14`}>
        {/* LEFT: heading + live visitors */}
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-[color:var(--sg-goldL)]">
            <span className="h-px w-8 bg-[color:var(--sg-gold)]" />
            Our achievements
          </p>
          <h2 className={`${H} mt-3 text-3xl font-black leading-tight text-white md:text-4xl lg:text-[46px]`}>
            Growing Through Excellence
          </h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-white/75 sm:text-base">
            A growing school family, and a community that keeps growing with us.
          </p>

          {/* live visitors panel */}
          <div
            className={`relative mt-6 overflow-hidden rounded-[24px] bg-black/30 p-4 shadow-2xl shadow-black/30 ring-1 ring-white/15 backdrop-blur-md transition duration-700 motion-reduce:transition-none sm:p-6 ${
              shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[color:var(--sg-gold)] via-[color:var(--sg-sky)] to-transparent" />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)] sm:h-12 sm:w-12 sm:rounded-2xl">
                  <Eye size={21} />
                  <span className="absolute -right-1 -top-1 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[color:var(--sg-deep)]" />
                  </span>
                </span>
                <div>
                  <p className={`${H} text-base font-black text-white sm:text-lg`}>Website visitors</p>
                  <p className="text-[11px] font-bold text-emerald-300 sm:text-xs">Live, updates automatically</p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80 ring-1 ring-white/15">
                <RefreshCw size={12} className={spin ? "animate-spin text-[color:var(--sg-goldL)]" : "text-white/50"} />
                {Math.round(pollMs / 1000)}s
              </span>
            </div>

            <div className="relative mt-5 flex justify-center sm:justify-start">
              <Odometer value={current} shown={shown} />
            </div>

            {delta > 0 && (
              <p className="relative mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-300 sm:justify-start">
                <TrendingUp size={14} /> +{delta.toLocaleString("en-IN")} since you opened this page
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: stat tiles + CTA */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {stats.map((s, i) => (
            <StatTile key={s.title} {...s} index={i} shown={shown} />
          ))}

          <Link
            href="/online-admission"
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[color:var(--sg-gold)] p-4 text-[color:var(--sg-ink)] shadow-xl shadow-black/20 transition duration-700 ease-out hover:-translate-y-1 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none sm:rounded-3xl sm:p-6 ${
              shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
            style={{ transitionDelay: shown ? "330ms" : "0ms" }}
          >
            <div className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-white/30 blur-2xl" />
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--sg-deep)] text-[color:var(--sg-goldL)] transition group-hover:rotate-45 sm:h-12 sm:w-12 sm:rounded-2xl">
              <ArrowUpRight size={20} />
            </span>
            <div className="relative mt-3 sm:mt-4">
              <p className={`${H} text-lg font-black leading-tight sm:text-2xl`}>Join our school family</p>
              <p className="mt-1 text-xs font-semibold opacity-80 sm:text-sm">Apply for admission</p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}