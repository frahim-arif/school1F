"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Dancing_Script } from "next/font/google";
import { Award, BookOpen, GraduationCap, HeartHandshake } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";
const wrap = "mx-auto max-w-7xl px-4 sm:px-6 md:px-8";
const script = Dancing_Script({ subsets: ["latin"], weight: ["600", "700"] });

/* same three looks as the other sections: emerald, midnight, rose */
const THEMES = {
  emerald:  { deep: "#0D3B31", deep2: "#134E41", deep3: "#0A2D25", bg: "#EEF4F0", gold: "#C9992B", goldL: "#E9BE55", track: "#D5E3DB", cream: "#F6E9C6", creamInk: "#6B5A22", ink: "#10231E" },
  midnight: { deep: "#14213D", deep2: "#1D2F57", deep3: "#0C1630", bg: "#EEF1F8", gold: "#E88D2A", goldL: "#FFC873", track: "#D8DEEE", cream: "#FCE9D2", creamInk: "#7A4A14", ink: "#0F172A" },
  rose:     { deep: "#3B1745", deep2: "#55215F", deep3: "#260D2E", bg: "#F7F0F4", gold: "#E0607E", goldL: "#FF9DB4", track: "#EBD9E3", cream: "#FBE3EA", creamInk: "#8A2A48", ink: "#26112D" },
};

const PILLS = [
  { icon: BookOpen, label: "Knowledge" },
  { icon: HeartHandshake, label: "Character" },
  { icon: Award, label: "Excellence" },
];

const OCTAGON = "polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)";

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

/* principalPhoto = the static import:  import principalPhoto from "../images/principal.jpg"  */
export default function PrincipalSection({
  principalName = "Principal",
  principalQualification = "",
  principalPhoto,
  schoolName = "our school",
  theme = "emerald",
}) {
  const T = THEMES[theme] || THEMES.emerald;
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => [`--sg-${k}`, v]));
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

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
      { threshold: 0.12 }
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
      id="principal"
      style={{ ...vars, scrollMarginTop: "5rem" }}
      className="relative overflow-hidden bg-[color:var(--sg-bg)] py-12 sm:py-16 md:py-24"
    >
      <style>{`
        @keyframes pr-spin{to{transform:rotate(360deg)}}
        @keyframes pr-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        .pr-spin{animation:pr-spin 50s linear infinite}
        .pr-bob{animation:pr-bob 4s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.pr-spin,.pr-bob{animation:none}}
      `}</style>

      <div className={wrap}>
        {/* one big panel: portrait on the green side, message on a white sheet */}
        <div
          ref={ref}
          className="relative overflow-hidden rounded-[28px] bg-[color:var(--sg-deep)] shadow-2xl shadow-black/20 sm:rounded-[36px] lg:grid lg:grid-cols-[0.85fr_1.15fr] lg:rounded-[44px]"
        >
          <Stars id={`pr-bg-${theme}`} opacity={0.08} size={48} />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--sg-gold)] to-transparent" />

          {/* PORTRAIT */}
          <div className={`relative flex flex-col items-center px-6 pb-20 pt-10 sm:pt-12 lg:justify-center lg:pb-12 lg:pt-14 ${reveal("-translate-y-6 lg:-translate-x-10 lg:translate-y-0")}`}>
            <div className="relative h-[230px] w-[230px] sm:h-[290px] sm:w-[290px] lg:h-[340px] lg:w-[340px]">
              {/* rotating dashed octagon orbit */}
              <svg viewBox="0 0 100 100" className="pr-spin absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)] text-[color:var(--sg-goldL)]" aria-hidden="true">
                <polygon
                  points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                  vectorEffect="non-scaling-stroke"
                  opacity="0.7"
                />
              </svg>

              {/* gold octagon frame + photo */}
              <div className="absolute inset-0 bg-[color:var(--sg-gold)] p-[6px]" style={{ clipPath: OCTAGON }}>
                <div className="relative h-full w-full bg-[color:var(--sg-deep2)]" style={{ clipPath: OCTAGON }}>
                  {principalPhoto && (
                    <Image
                      src={principalPhoto}
                      alt={principalName}
                      fill
                      sizes="(min-width:1024px) 340px, (min-width:640px) 290px, 230px"
                      className="object-cover object-top"
                    />
                  )}
                </div>
              </div>

              {/* floating cap badge */}
              <div className="pr-bob absolute -bottom-1 -right-1 flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)] shadow-xl ring-4 ring-[color:var(--sg-deep)] sm:h-14 sm:w-14">
                <GraduationCap size={24} />
              </div>
            </div>

            {/* name block */}
            <div className="relative mt-8 text-center sm:mt-10">
              <p className={`${H} text-xl font-black leading-tight text-white sm:text-2xl`}>{principalName}</p>
              <p className="mt-2 inline-block rounded-full bg-[color:var(--sg-gold)] px-3.5 py-1 text-xs font-bold text-[color:var(--sg-ink)] sm:text-sm">
                Principal
              </p>
              {principalQualification && (
                <p className="mt-2 text-xs text-white/75 sm:text-sm">{principalQualification}</p>
              )}
            </div>
          </div>

          {/* MESSAGE SHEET (overlaps the green panel on mobile) */}
          <div
            className={`relative -mt-12 mb-3 ml-3 mr-3 rounded-[22px] bg-white p-5 shadow-xl shadow-black/10 sm:mx-5 sm:mb-5 sm:rounded-[28px] sm:p-8 md:p-10 lg:m-5 lg:-mt-0 lg:flex lg:flex-col lg:justify-center ${reveal("translate-y-8 lg:translate-x-10 lg:translate-y-0")}`}
            style={{ transitionDelay: shown ? "150ms" : "0ms" }}
          >
            <span className="mb-4 block h-1 w-16 rounded-full bg-[color:var(--sg-gold)]" />
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[color:var(--sg-cream)] px-3 py-1 text-xs font-semibold text-[color:var(--sg-creamInk)] sm:px-3.5 sm:py-1.5">
              <span className="h-1.5 w-1.5 rotate-45 bg-[color:var(--sg-gold)]" />
              Principal&apos;s message
            </span>

            <h2 className={`${H} mt-3 text-2xl font-black leading-tight text-[color:var(--sg-ink)] sm:text-3xl md:text-4xl`}>
              A Message From Our Principal
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Guiding our students towards knowledge, character and excellence.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {PILLS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--sg-bg)] px-3 py-1.5 text-xs font-semibold text-[color:var(--sg-ink)] sm:text-sm"
                >
                  <Icon size={14} className="text-[color:var(--sg-gold)]" />
                  {label}
                </span>
              ))}
            </div>

            <figure className="relative mt-6">
              <span
                aria-hidden="true"
                className={`${H} pointer-events-none absolute -top-5 -left-1 select-none text-[80px] font-black leading-none text-[color:var(--sg-gold)] opacity-30 sm:text-[110px]`}
              >
                “
              </span>
              <blockquote className="relative">
                <p className={`${H} text-[15px] leading-7 text-[color:var(--sg-ink)] sm:text-lg sm:leading-8 md:text-[21px] md:leading-9`}>
                  Education is the foundation upon which we build our future. Our mission is to create an
                  environment where every student feels valued, supported and inspired to achieve excellence.
                </p>
                <p className="mt-4 text-[13px] leading-6 text-slate-600 sm:text-base sm:leading-7">
                  Together with our teachers, parents and community, we strive to provide every child with the
                  knowledge, confidence and values needed to become a responsible and successful citizen.
                </p>
              </blockquote>

              <figcaption className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-[color:var(--sg-track)] pt-5">
                <div>
                  <p className="text-xs text-slate-500 sm:text-sm">With warm regards</p>
                  <p className={`${script.className} mt-1 text-3xl leading-none text-[color:var(--sg-deep)] sm:text-4xl`}>
                    {principalName}
                  </p>
                </div>
                <div className="text-xs sm:text-right sm:text-sm">
                  <p className="font-bold text-[color:var(--sg-ink)]">
                    {principalName}
                    {principalQualification ? `, ${principalQualification}` : ""}
                  </p>
                  <p className="mt-0.5 text-slate-500">Principal, {schoolName}</p>
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}