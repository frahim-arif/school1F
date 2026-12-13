"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Building2, GraduationCap, Quote, Users } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";
const wrap = "mx-auto max-w-7xl px-5 md:px-8";

/* same three looks as SchoolGlanceBento: emerald, midnight, rose */
const THEMES = {
  emerald:  { deep: "#0D3B31", deep2: "#134E41", deep3: "#0A2D25", bg: "#EEF4F0", gold: "#C9992B", goldL: "#E9BE55", track: "#D5E3DB", cream: "#F6E9C6", creamInk: "#6B5A22", ink: "#10231E" },
  midnight: { deep: "#14213D", deep2: "#1D2F57", deep3: "#0C1630", bg: "#EEF1F8", gold: "#E88D2A", goldL: "#FFC873", track: "#D8DEEE", cream: "#FCE9D2", creamInk: "#7A4A14", ink: "#0F172A" },
  rose:     { deep: "#3B1745", deep2: "#55215F", deep3: "#260D2E", bg: "#F7F0F4", gold: "#E0607E", goldL: "#FF9DB4", track: "#EBD9E3", cream: "#FBE3EA", creamInk: "#8A2A48", ink: "#26112D" },
};

const FEATURES = [
  { icon: Users, title: "Student-focused learning" },
  { icon: GraduationCap, title: "Experienced and dedicated teachers" },
  { icon: Building2, title: "Modern learning environment" },
  { icon: BookOpen, title: "Strong academic foundation" },
];

const VALUES = ["Character", "Creativity", "Discipline", "Leadership", "Compassion", "Knowledge", "Confidence"];

/* 8-point star lattice, a nod to Islamic geometric tiling */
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

/* Photos: about-1.jpg and about-2.jpg in public/images/
   (school.campusImage from the API is used for the big photo if it exists) */
export default function WelcomeSection({ school = {}, schoolName = "our school", theme = "emerald" }) {
  const T = THEMES[theme] || THEMES.emerald;
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => [`--sg-${k}`, v]));
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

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

  const reveal = (from) =>
    `transition duration-[900ms] ease-out motion-reduce:transition-none ${
      shown ? "translate-x-0 translate-y-0 opacity-100" : `${from} opacity-0`
    }`;

  return (
    <section
      id="about"
      style={{ ...vars, scrollMarginTop: "5rem" }}
      className="relative overflow-hidden bg-[color:var(--sg-bg)] pt-20 md:pt-28"
    >
      <style>{`
        @keyframes wl-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes wl-spin{to{transform:rotate(360deg)}}
        @keyframes wl-marquee{to{transform:translateX(-50%)}}
        @keyframes wl-ping{0%{box-shadow:0 0 0 0 rgba(16,185,129,.55)}100%{box-shadow:0 0 0 10px rgba(16,185,129,0)}}
        .wl-float{animation:wl-float 4.5s ease-in-out infinite}
        .wl-spin{animation:wl-spin 24s linear infinite}
        .wl-marquee{animation:wl-marquee 30s linear infinite}
        .wl-marquee-wrap:hover .wl-marquee{animation-play-state:paused}
        .wl-ping{animation:wl-ping 1.8s ease-out infinite}
        @media (prefers-reduced-motion:reduce){.wl-float,.wl-spin,.wl-marquee,.wl-ping{animation:none}}
      `}</style>

      {/* star lattice background, fades out toward the bottom */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ maskImage: "linear-gradient(to bottom, #000, transparent 85%)", WebkitMaskImage: "linear-gradient(to bottom, #000, transparent 85%)" }}
      >
        <Stars id={`wl-bg-${theme}`} color={T.deep} opacity={0.08} size={52} />
      </div>

      <div ref={ref} className={`${wrap} relative grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20`}>
        {/* PHOTO COLLAGE */}
        <div className={`mx-auto w-full max-w-[470px] ${reveal("-translate-x-10")}`}>
          <div
            className="relative pb-14 pr-6 sm:pr-10"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setTilt({
                x: ((e.clientX - r.left) / r.width - 0.5) * 9,
                y: -((e.clientY - r.top) / r.height - 0.5) * 9,
              });
            }}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{
              transform: `perspective(1100px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
              transition: "transform .25s ease-out",
            }}
          >
            {/* offset arch shadow shape */}
            <div className="absolute -bottom-2 left-5 right-1 top-6 rounded-t-[999px] rounded-b-3xl bg-[color:var(--sg-track)]" />

            {/* main photo: gold-framed arch */}
            <div className="relative rounded-t-[999px] rounded-b-3xl border-2 border-[color:var(--sg-gold)] bg-[color:var(--sg-bg)] p-2 shadow-2xl shadow-black/20">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[18px] bg-gradient-to-br from-[color:var(--sg-deep2)] to-[color:var(--sg-deep3)]">
                <Stars id={`wl-ph-${theme}`} color={T.gold} opacity={0.3} size={30} />
                <img
                  src={school.campusImage || "/images/about-1.jpg"}
                  alt={`${schoolName} students`}
                  onError={(e) => (e.currentTarget.style.display = "none")}
                  className="relative h-full w-full object-cover object-[60%_40%] transition duration-700 hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
            </div>

            {/* small overlapping photo */}
            <div className="absolute bottom-0 right-0 aspect-square w-[46%] overflow-hidden rounded-3xl border-[6px] border-[color:var(--sg-bg)] bg-[color:var(--sg-deep2)] shadow-xl">
              <img
                src="/images/about-2.jpg"
                alt={`${schoolName} campus`}
                onError={(e) => (e.currentTarget.style.display = "none")}
                className="h-full w-full object-cover transition duration-700 hover:scale-110"
              />
            </div>

            {/* rotating-ring badge */}
            <div className="wl-float absolute right-0 top-14 h-28 w-28 sm:-right-2">
              <div className="absolute inset-0 rounded-full bg-[color:var(--sg-deep)] shadow-xl ring-2 ring-[color:var(--sg-gold)]" />
              <svg viewBox="0 0 120 120" className="wl-spin absolute inset-0 h-full w-full text-[color:var(--sg-goldL)]">
                <defs>
                  <path id={`wl-ring-${theme}`} d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
                </defs>
                <text fontSize="9" fontWeight="700" fill="currentColor" textLength="290" lengthAdjust="spacing">
                  <textPath href={`#wl-ring-${theme}`}>ADARSHA MARKAZ ACADEMY • LAHARIGHAT •</textPath>
                </text>
              </svg>
              <div className="absolute inset-[26px] flex flex-col items-center justify-center rounded-full bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)]">
                <span className="text-[9px] font-bold leading-none">Estd.</span>
                <span className={`${H} text-base font-black leading-tight`}>2014</span>
              </div>
            </div>

            {/* floating admissions card */}
            <Link
              href="/online-admission"
              className="group absolute bottom-24 left-0 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-xl ring-1 ring-black/10 backdrop-blur transition hover:-translate-y-1 sm:-left-4"
            >
              <span className="wl-ping h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
              <span className="leading-tight">
                <span className="block text-sm font-bold text-[color:var(--sg-ink)]">Admissions open</span>
                <span className="block text-xs text-slate-500">Apply online today</span>
              </span>
              <ArrowRight size={16} className="text-[color:var(--sg-deep)] transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* TEXT */}
        <div className={reveal("translate-x-10")} style={{ transitionDelay: shown ? "150ms" : "0ms" }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-[color:var(--sg-cream)] px-3.5 py-1.5 text-xs font-semibold text-[color:var(--sg-creamInk)]">
            <span className="h-1.5 w-1.5 rotate-45 bg-[color:var(--sg-gold)]" />
            Welcome to {schoolName}
          </span>

          <h2 className={`${H} mt-4 text-3xl font-black leading-[1.15] text-[color:var(--sg-ink)] md:text-4xl lg:text-[44px]`}>
            Where Every Child Has a Place to Shine
          </h2>
          <span className="mt-4 block h-1 w-20 rounded-full bg-[color:var(--sg-gold)]" />

          <p className="mt-6 text-base leading-7 text-slate-600 md:text-lg md:leading-8">
            Our school provides a nurturing and inspiring environment where students are encouraged to learn,
            explore and grow with confidence.
          </p>

          <div className="relative mt-6 overflow-hidden rounded-2xl bg-[color:var(--sg-deep)] p-5 pl-6 text-white shadow-lg shadow-black/10">
            <Stars id={`wl-q-${theme}`} color={T.gold} opacity={0.16} size={36} />
            <span className="absolute inset-y-4 left-0 w-1 rounded-r-full bg-[color:var(--sg-gold)]" />
            <Quote size={22} className="relative text-[color:var(--sg-goldL)]" />
            <p className={`${H} relative mt-1 text-[15px] leading-7 text-white/90`}>
              We believe that true education develops not only academic ability but also character, creativity,
              discipline, leadership and compassion.
            </p>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title }) => (
              <li
                key={title}
                className="group flex items-center gap-3.5 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:ring-[color:var(--sg-gold)]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[color:var(--sg-deep)] text-[color:var(--sg-goldL)] shadow-md shadow-black/15 transition duration-300 group-hover:rotate-6">
                  <Icon size={20} />
                </span>
                <span className="text-sm font-bold leading-snug text-[color:var(--sg-ink)]">{title}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/about"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[color:var(--sg-deep)] px-6 py-3.5 font-bold text-white transition hover:bg-[color:var(--sg-deep2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--sg-gold)]"
            >
              Learn More About Us
              <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/online-admission"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[color:var(--sg-gold)] px-6 py-3.5 font-bold text-[color:var(--sg-ink)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--sg-deep)]"
            >
              Apply for Admission
            </Link>
          </div>
        </div>
      </div>

      {/* VALUES MARQUEE */}
      <div className="wl-marquee-wrap relative mt-20 overflow-hidden bg-[color:var(--sg-deep)] py-5 md:mt-24 md:py-6">
        <Stars id={`wl-m-${theme}`} color={T.gold} opacity={0.14} size={36} />
        <div className="wl-marquee relative flex w-max items-center">
          {[...VALUES, ...VALUES, ...VALUES, ...VALUES].map((v, i) => (
            <span key={i} className="flex items-center">
              <span className={`${H} px-6 text-lg font-bold text-white md:px-8 md:text-2xl`}>{v}</span>
              <span className="h-2 w-2 rotate-45 bg-[color:var(--sg-gold)]" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}