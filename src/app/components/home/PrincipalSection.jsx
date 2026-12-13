"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Dancing_Script } from "next/font/google";
import { Award, BookOpen, GraduationCap, HeartHandshake, Quote } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";
const wrap = "mx-auto max-w-7xl px-4 sm:px-6 md:px-8";
const script = Dancing_Script({ subsets: ["latin"], weight: ["600", "700"] });

/* default = navy blue + amber. Other looks kept so all sections can match. */
const THEMES = {
  navy:     { deep: "#0A1B33", deep2: "#12306A", bg: "#EFF3FA", gold: "#F5B731", goldL: "#FFD166", track: "#D6E0F0", ink: "#0B1B33", sky: "#60A5FA" },
  emerald:  { deep: "#0D3B31", deep2: "#134E41", bg: "#EEF4F0", gold: "#C9992B", goldL: "#E9BE55", track: "#D5E3DB", ink: "#10231E", sky: "#7CC4AE" },
  midnight: { deep: "#14213D", deep2: "#1D2F57", bg: "#EEF1F8", gold: "#E88D2A", goldL: "#FFC873", track: "#D8DEEE", ink: "#0F172A", sky: "#8FB0F0" },
  rose:     { deep: "#3B1745", deep2: "#55215F", bg: "#F7F0F4", gold: "#E0607E", goldL: "#FF9DB4", track: "#EBD9E3", ink: "#26112D", sky: "#D9A0C8" },
};

const PILLS = [
  { icon: BookOpen, label: "Knowledge" },
  { icon: HeartHandshake, label: "Character" },
  { icon: Award, label: "Excellence" },
];

/* principalPhoto = the static import:  import principalPhoto from "../images/principal.jpg"  */
export default function PrincipalSection({
  principalName = "Principal",
  principalQualification = "",
  principalPhoto,
  schoolName = "our school",
  theme = "navy",
}) {
  const T = THEMES[theme] || THEMES.navy;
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
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const rv = `transition duration-[900ms] ease-out motion-reduce:transition-none ${
    shown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
  }`;
  const delay = (ms) => ({ transitionDelay: shown ? `${ms}ms` : "0ms" });

  return (
    <section
      id="principal"
      style={{ ...vars, scrollMarginTop: "5rem" }}
      className="relative overflow-hidden bg-[color:var(--sg-bg)] pb-14 sm:pb-20 md:pb-24"
    >
      <style>{`
        @keyframes pr-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        .pr-bob{animation:pr-bob 4s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.pr-bob{animation:none}}
      `}</style>

      {/* navy header band with heading */}
      <div className="relative bg-[color:var(--sg-deep)] pb-28 pt-12 sm:pb-32 sm:pt-16 md:pb-40 md:pt-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "26px 26px" }}
        />
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[color:var(--sg-sky)] opacity-25 blur-[90px] md:h-96 md:w-96" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-[color:var(--sg-gold)]" />

        <div className={`${wrap} relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between`}>
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-medium text-[color:var(--sg-goldL)]">
              <span className="h-px w-8 bg-[color:var(--sg-gold)]" />
              Principal&apos;s message
            </p>
            <h2 className={`${H} mt-3 max-w-2xl text-3xl font-black leading-tight text-white sm:text-4xl md:text-5xl`}>
              A Message From Our Principal
            </h2>
            <p className="mt-3 max-w-xl text-sm text-white/75 sm:text-base">
              Guiding our students towards knowledge, character and excellence.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PILLS.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/20 sm:text-sm"
              >
                <Icon size={14} className="text-[color:var(--sg-goldL)]" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* portrait card + message card, pulled up over the band */}
      <div
        ref={ref}
        className={`${wrap} relative -mt-20 grid gap-8 sm:-mt-24 md:-mt-28 lg:grid-cols-[340px_1fr] lg:items-stretch lg:gap-10 xl:grid-cols-[380px_1fr]`}
      >
        {/* PORTRAIT */}
        <div className={`${rv} mx-auto w-full max-w-[340px] sm:max-w-[380px] lg:max-w-none`}>
          <div className="relative h-full">
            <div className="absolute -bottom-3 -left-3 right-3 top-3 rounded-[28px] bg-[color:var(--sg-gold)]" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-[color:var(--sg-deep2)] shadow-2xl ring-4 ring-white lg:aspect-auto lg:h-full lg:min-h-[460px]">
              {principalPhoto && (
                <Image
                  src={principalPhoto}
                  alt={principalName}
                  fill
                  sizes="(min-width:1280px) 380px, (min-width:1024px) 340px, (min-width:640px) 380px, 340px"
                  className="object-cover object-top"
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[color:var(--sg-deep)] via-[color:var(--sg-deep)]/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <span className="inline-block rounded-full bg-[color:var(--sg-gold)] px-3 py-1 text-xs font-bold text-[color:var(--sg-ink)]">
                  Principal
                </span>
                <p className={`${H} mt-2 text-xl font-black leading-tight text-white sm:text-2xl`}>{principalName}</p>
                {principalQualification && <p className="mt-1 text-xs text-white/80 sm:text-sm">{principalQualification}</p>}
              </div>
              <span className="pr-bob absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[color:var(--sg-deep)] shadow-lg">
                <GraduationCap size={22} />
              </span>
            </div>
          </div>
        </div>

        {/* MESSAGE */}
        <figure
          style={delay(150)}
          className={`${rv} relative flex flex-col justify-center rounded-[28px] bg-white p-6 shadow-xl shadow-black/10 ring-1 ring-black/5 sm:p-9 md:p-12`}
        >
          <Quote size={44} className="text-[color:var(--sg-gold)]" />
          <blockquote className="mt-4">
            <p className={`${H} text-lg leading-8 text-[color:var(--sg-ink)] sm:text-xl sm:leading-9 md:text-[26px] md:leading-[2.6rem]`}>
              Education is the foundation upon which we build our future. Our mission is to create an
              environment where every student feels valued, supported and inspired to achieve excellence.
            </p>
            <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              Together with our teachers, parents and community, we strive to provide every child with the
              knowledge, confidence and values needed to become a responsible and successful citizen.
            </p>
          </blockquote>

          <figcaption className="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-t border-[color:var(--sg-track)] pt-6">
            <div>
              <p className="text-xs text-slate-500 sm:text-sm">With warm regards</p>
              <p className={`${script.className} mt-1 text-4xl leading-none text-[color:var(--sg-deep2)] sm:text-5xl`}>
                {principalName}
              </p>
            </div>
            <div className="text-sm sm:text-right">
              <p className="font-bold text-[color:var(--sg-ink)]">
                {principalName}
                {principalQualification ? `, ${principalQualification}` : ""}
              </p>
              <p className="mt-0.5 text-slate-500">Principal, {schoolName}</p>
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}