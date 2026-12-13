"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Building2, MapPin } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";
const wrap = "mx-auto max-w-7xl px-5 md:px-8";

/* three looks: emerald (madrasa green + gold), midnight (navy + saffron), rose (plum + coral) */
const THEMES = {
  emerald:  { deep: "#0D3B31", deep2: "#134E41", deep3: "#0A2D25", bg: "#EEF4F0", gold: "#C9992B", goldL: "#E9BE55", track: "#D5E3DB", cream: "#F6E9C6", creamInk: "#6B5A22", ink: "#10231E", s1: "#7CC4AE", s2: "#2F8F77" },
  midnight: { deep: "#14213D", deep2: "#1D2F57", deep3: "#0C1630", bg: "#EEF1F8", gold: "#E88D2A", goldL: "#FFC873", track: "#D8DEEE", cream: "#FCE9D2", creamInk: "#7A4A14", ink: "#0F172A", s1: "#8FB0F0", s2: "#4A73C9" },
  rose:     { deep: "#3B1745", deep2: "#55215F", deep3: "#260D2E", bg: "#F7F0F4", gold: "#E0607E", goldL: "#FF9DB4", track: "#EBD9E3", cream: "#FBE3EA", creamInk: "#8A2A48", ink: "#26112D", s1: "#D9A0C8", s2: "#A24D95" },
};

function useCountUp(target, start) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf, t0;
    const step = (t) => {
      if (!t0) t0 = t;
      const p = Math.min((t - t0) / 1600, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [start, target]);
  return n;
}

/* 8-point star lattice (two overlapping squares), a nod to Islamic geometric tiling */
function Stars({ id, color = "#fff", size = 44, opacity = 0.12 }) {
  const a = size * 0.2, b = size * 0.6, c = size / 2;
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" stroke={color} strokeWidth="1">
            <rect x={a} y={a} width={b} height={b} />
            <rect x={a} y={a} width={b} height={b} transform={`rotate(45 ${c} ${c})`} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </svg>
  );
}

function toMin(s, fallback) {
  const m = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i.exec(s || "");
  if (!m) return fallback;
  let h = +m[1] % 12;
  if (/pm/i.test(m[3] || "")) h += 12;
  return h * 60 + (+m[2] || 0);
}
const pol = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
};

const STEPS = ["Nursery", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const stage = (i) => (i <= 4 ? 0 : i <= 8 ? 1 : 2);
const STAGE_NAME = ["Primary", "Middle", "Secondary"];

function Tile({ shown, i, span = "", className = "", children }) {
  return (
    <div
      className={`${shown ? "sg-in" : "opacity-0"} relative overflow-hidden rounded-[28px] p-5 md:p-7 ${span} ${className}`}
      style={shown ? { animationDelay: `${i * 110}ms` } : undefined}
    >
      {children}
    </div>
  );
}

export default function SchoolGlanceBento({ facts = [], schoolName = "Adarsha Markaz Academy", theme = "emerald" }) {
  const T = THEMES[theme] || THEMES.emerald;
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => [`--sg-${k}`, v]));
  const STAGE_COLOR = [T.s1, T.s2, T.deep];
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const [hot, setHot] = useState(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setShown(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const get = (label, fb) => facts.find((f) => f.label === label)?.value || fb;
  const est = get("Established", "2014");
  const classes = get("Classes", "Nursery to Class XII");
  const timing = get("School timing", "9:00 AM – 12:35 PM");
  const board = get("School board", "ASSEB (Received Prior Permission)");
  const affil = get("Affiliated to", "Markazul Ma\u2019arif, Hojai");

  const years = Math.max(new Date().getFullYear() - (parseInt(est, 10) || 2014), 0);
  const yearsCount = useCountUp(years, shown);
  const [tStart, tEnd] = timing.split(/\s*[–-]\s*/);
  const [boardMain, boardNote] = board.replace(")", "").split(" (");

  /* clock dial for school hours */
  const s = toMin(tStart, 540), e = toMin(tEnd, 755);
  const dur = (e - s + 1440) % 1440;
  const a0 = ((s % 720) / 720) * 360;
  const a1 = a0 + (dur / 720) * 360;
  const [x0, y0] = pol(70, 70, 52, a0);
  const [x1, y1] = pol(70, 70, 52, a1);
  const arc = `M${x0} ${y0} A52 52 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  const ticks = Array.from({ length: 12 }, (_, k) => k * 30);

  return (
    <section style={vars} className="relative bg-[color:var(--sg-bg)] pb-10 md:pb-14">
      <style>{`
        @keyframes sg-in{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
        @keyframes sg-rise{from{transform:scaleY(0)}to{transform:scaleY(1)}}
        @keyframes sg-spin{to{transform:rotate(360deg)}}
        @keyframes sg-sweep{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
        .sg-in{animation:sg-in .7s cubic-bezier(.22,1,.36,1) both}
        .sg-rise{animation:sg-rise .6s cubic-bezier(.22,1,.36,1) both}
        .sg-spin{animation:sg-spin 24s linear infinite}
        .sg-sweep{stroke-dasharray:1;animation:sg-sweep 1.6s .5s cubic-bezier(.22,1,.36,1) both}
        @media (prefers-reduced-motion:reduce){.sg-in,.sg-rise,.sg-spin,.sg-sweep{animation:none!important;opacity:1!important}}
      `}</style>

      {/* header band */}
      <div className="relative overflow-hidden bg-[color:var(--sg-deep)] pb-24 pt-12 md:pb-32 md:pt-16">
        <Stars id={`sg-h-${theme}`} opacity={0.1} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[color:var(--sg-gold)] to-transparent" />
        <div className={`${wrap} relative text-center`}>
          <p className="text-sm font-medium text-white/80">School at a glance</p>
          <h2 className={`${H} mx-auto mt-3 max-w-3xl text-2xl font-black leading-tight text-white sm:text-3xl md:text-5xl`}>
            {schoolName}, in five facts
          </h2>
        </div>
      </div>

      <div className={`${wrap} -mt-14 md:-mt-20`}>
        <div ref={ref} className="grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-12 lg:gap-5">
          {/* 1. Established: gold arch window */}
          <Tile
            i={0}
            shown={shown}
            span="md:col-span-2 lg:col-span-4 lg:row-span-2"
            className="flex flex-col items-center justify-between bg-[color:var(--sg-deep)] text-white shadow-xl shadow-black/25"
          >
            <Stars id={`sg-e-${theme}`} opacity={0.08} />
            <p className="relative self-start text-sm font-medium text-white/80">Established</p>
            <div className="relative mt-6 w-full max-w-[250px] rounded-t-[999px] border-2 border-[color:var(--sg-gold)] p-2">
              <div className="relative overflow-hidden rounded-t-[999px] bg-gradient-to-b from-[color:var(--sg-deep2)] to-[color:var(--sg-deep3)] px-3 pb-6 pt-20 text-center ring-1 ring-[color:var(--sg-gold)]">
                <Stars id={`sg-a-${theme}`} color={T.gold} opacity={0.28} size={30} />
                <p className={`${H} relative text-6xl font-black leading-none tracking-tight text-[color:var(--sg-goldL)] sm:text-7xl`}>{est}</p>
                <p className="relative mt-5 text-[13px] text-white/80">Teaching since</p>
              </div>
            </div>
            <div className="relative mt-6 flex items-center gap-3 self-start">
              <span className={`${H} rounded-xl bg-[color:var(--sg-gold)] px-3.5 py-2 text-xl font-black text-[color:var(--sg-ink)]`}>{yearsCount}+</span>
              <p className="text-[13px] leading-5 text-white/90 md:text-sm">
                years of teaching,
                <br />
                learning and growing
              </p>
            </div>
          </Tile>

          {/* 2. Classes: staircase with named steps */}
          <Tile i={1} shown={shown} span="md:col-span-2 lg:col-span-8" className="bg-white shadow-lg shadow-black/5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-slate-500 md:text-sm">Classes</p>
                <p className={`${H} mt-0.5 text-xl font-black text-[color:var(--sg-ink)] md:text-3xl`}>{classes}</p>
              </div>
              <div className="min-w-[84px] rounded-2xl bg-[color:var(--sg-bg)] px-3 py-2 text-center" aria-live="polite">
                <p className={`${H} text-lg font-black text-[color:var(--sg-deep)] md:text-2xl`}>{hot === null ? "13" : STEPS[hot]}</p>
                <p className="text-[11px] text-slate-500">{hot === null ? "levels" : STAGE_NAME[stage(hot)]}</p>
              </div>
            </div>

            <div className="mt-6 flex h-28 items-end gap-1 sm:h-32 sm:gap-1.5 md:h-40" onMouseLeave={() => setHot(null)}>
              {STEPS.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onMouseEnter={() => setHot(i)}
                  onFocus={() => setHot(i)}
                  onBlur={() => setHot(null)}
                  aria-label={i === 0 ? "Nursery" : `Class ${label}`}
                  className="group flex h-full flex-1 flex-col justify-end outline-none"
                >
                  <span
                    className={`block origin-bottom rounded-t-lg transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-[color:var(--sg-gold)] ${
                      shown ? "sg-rise" : "scale-y-0"
                    }`}
                    style={{
                      height: `${22 + i * (78 / 12)}%`,
                      background: i === 12 ? T.gold : STAGE_COLOR[stage(i)],
                      opacity: hot === null || hot === i ? 1 : 0.35,
                      animationDelay: shown ? `${350 + i * 60}ms` : undefined,
                    }}
                  />
                  <span className={`mt-1.5 hidden text-center text-[10px] font-semibold md:block ${hot === i ? "text-[color:var(--sg-deep)]" : "text-slate-400"}`}>
                    {i === 0 ? "N" : label}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
              {STAGE_NAME.map((n, i) => (
                <span key={n} className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: STAGE_COLOR[i] }} />
                  {n}
                </span>
              ))}
            </div>
          </Tile>

          {/* 3. Timing: real clock dial with school hours highlighted */}
          <Tile i={2} shown={shown} span="lg:col-span-4" className="bg-white shadow-lg shadow-black/5">
            <div className="flex items-center gap-4 sm:flex-col sm:items-stretch sm:gap-3">
              <p className="hidden text-sm font-medium text-slate-500 sm:block">School timing</p>
              <svg viewBox="0 0 140 140" className="h-28 w-28 shrink-0 sm:mx-auto sm:h-40 sm:w-40" role="img" aria-label={`School hours ${timing}`}>
                <circle cx="70" cy="70" r="64" fill={T.bg} />
                <circle cx="70" cy="70" r="52" fill="none" stroke={T.track} strokeWidth="10" />
                {ticks.map((d) => {
                  const [ax, ay] = pol(70, 70, 60, d);
                  const [bx, by] = pol(70, 70, 64, d);
                  return <line key={d} x1={ax} y1={ay} x2={bx} y2={by} stroke={T.deep} strokeWidth={d % 90 === 0 ? 2.5 : 1} />;
                })}
                <path d={arc} pathLength="1" fill="none" stroke={T.gold} strokeWidth="10" strokeLinecap="round" className={shown ? "sg-sweep" : ""} />
                <text x="70" y="68" textAnchor="middle" fontSize="19" fontWeight="800" fill={T.deep}>
                  {Math.floor(dur / 60)}h {String(dur % 60).padStart(2, "0")}m
                </text>
                <text x="70" y="84" textAnchor="middle" fontSize="9" fill="#64748B">
                  every school day
                </text>
              </svg>
              <div className="min-w-0 flex-1 sm:hidden">
                <p className="text-[13px] font-medium text-slate-500">School timing</p>
                <p className={`${H} mt-0.5 text-base font-black text-[color:var(--sg-ink)]`}>{timing}</p>
              </div>
              <div className="hidden items-center justify-between sm:flex">
                <div>
                  <p className="text-[11px] text-slate-500">Bell rings</p>
                  <p className={`${H} text-base font-black text-[color:var(--sg-ink)]`}>{tStart}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500">School ends</p>
                  <p className={`${H} text-base font-black text-[color:var(--sg-ink)]`}>{tEnd}</p>
                </div>
              </div>
            </div>
          </Tile>

          {/* 4. Board: rotating stamp */}
          <Tile i={3} shown={shown} span="lg:col-span-4" className="flex items-center gap-4 bg-[color:var(--sg-cream)] shadow-lg shadow-black/5 sm:gap-5">
            <div className="relative h-24 w-24 shrink-0 text-[color:var(--sg-deep)] sm:h-32 sm:w-32">
              <svg viewBox="0 0 120 120" className="sg-spin absolute inset-0 h-full w-full">
                <defs>
                  <path id={`sg-circle-${theme}`} d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text fontSize="9.5" fontWeight="700" fill="currentColor" textLength="284" lengthAdjust="spacing">
                  <textPath href={`#sg-circle-${theme}`}>ASSEB • PRIOR PERMISSION • ASSEB • PRIOR PERMISSION •</textPath>
                </text>
              </svg>
              <span className="absolute inset-[20px] flex items-center justify-center rounded-full bg-[color:var(--sg-deep)] text-[color:var(--sg-goldL)] sm:inset-[28px]">
                <ShieldCheck className="h-6 w-6 sm:h-8 sm:w-8" />
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[color:var(--sg-creamInk)] md:text-sm">School board</p>
              <p className={`${H} mt-0.5 text-xl font-black text-[color:var(--sg-ink)] sm:text-2xl`}>{boardMain}</p>
              {boardNote && <p className="mt-1 text-[13px] leading-5 text-[color:var(--sg-creamInk)] sm:text-sm">{boardNote}</p>}
            </div>
          </Tile>

          {/* 5. Affiliation banner */}
          <Tile
            i={4}
            shown={shown}
            span="md:col-span-2 lg:col-span-12"
            className="flex flex-col gap-4 bg-[color:var(--sg-deep)] text-white shadow-xl shadow-black/20 sm:flex-row sm:items-center sm:justify-between"
          >
            <Stars id={`sg-b-${theme}`} color={T.gold} opacity={0.18} />
            <div className="relative flex items-center gap-4 sm:gap-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)] sm:h-14 sm:w-14">
                <Building2 className="h-6 w-6 sm:h-7 sm:w-7" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-white/80 md:text-sm">Affiliated to</p>
                <p className={`${H} mt-0.5 text-xl font-black leading-snug md:text-3xl`}>{affil}</p>
              </div>
            </div>
            <span className="relative inline-flex items-center gap-2 self-start rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 sm:self-auto">
              <MapPin size={16} className="text-[color:var(--sg-goldL)]" />
              Assam, India
            </span>
          </Tile>
        </div>
      </div>
    </section>
  );
}