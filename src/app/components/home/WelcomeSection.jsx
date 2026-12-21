"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";

const THEMES = {
  emerald:  { deep: "#0D3B31", bg: "#FFFFFF", soft: "#E8F1EC", gold: "#E3AE33", ink: "#10231E" },
  midnight: { deep: "#14213D", bg: "#FFFFFF", soft: "#EAEFF9", gold: "#F29A38", ink: "#0F172A" },
  rose:     { deep: "#3B1745", bg: "#FFFFFF", soft: "#F6EAF1", gold: "#F27C99", ink: "#26112D" },
};

/* Photos public/images/ me rakhein. Jo file nahi milegi wo apne aap hat jayegi.
   Captions apni photos ke hisaab se badal lein. */
const PHOTOS = [
  { src: "/images/hero-3.jpg", caption: "Our students" },
  { src: "/images/hero-8.jpg", caption: "Our campus" },
  { src: "/images/hero-2.jpg", caption: "Inside the classroom" },
  { src: "/images/hero-4.jpg", caption: "School activities" },
];

const FEATURES = [
  ["Student-focused learning", "Every child gets attention and room to grow."],
  ["Experienced and dedicated teachers", "Guidance from teachers who care."],
  ["Modern learning environment", "A space that makes learning easier."],
  ["Strong academic foundation", "Clear basics that last for years."],
];

const CARDS = [
  "bg-[color:var(--w-deep)] text-white",
  "bg-[color:var(--w-gold)] text-[color:var(--w-ink)]",
  "bg-[color:var(--w-soft)] text-[color:var(--w-ink)]",
  "bg-[color:var(--w-ink)] text-white",
];

const VALUES = ["Character", "Creativity", "Discipline", "Leadership", "Compassion", "Knowledge", "Confidence"];

export default function WelcomeSection({ school = {}, schoolName = "our school", theme = "emerald" }) {
  const T = THEMES[theme] || THEMES.emerald;
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => [`--w-${k}`, v]));

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [broken, setBroken] = useState([]);
  const touchX = useRef(null);

  const all = school.campusImage
    ? [{ src: school.campusImage, caption: "Our school" }, ...PHOTOS]
    : PHOTOS;
  const slides = all.filter(
    (p, i) => !broken.includes(p.src) && all.findIndex((q) => q.src === p.src) === i
  );
  const count = slides.length;
  const index = count ? active % count : 0;

  const go = (n) => count && setActive((n + count) % count);
  const markBroken = (src) => setBroken((b) => (b.includes(src) ? b : [...b, src]));

  const arrow =
    "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-black/15 transition hover:bg-[color:var(--w-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--w-deep)]";

  return (
    <section
      id="about"
      style={{ ...vars, scrollMarginTop: "5rem" }}
      className="bg-[color:var(--w-bg)] overflow-x-clip pt-14 text-[color:var(--w-ink)] md:pt-24"
    >
      <style>{`
        @keyframes w-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @media (prefers-reduced-motion:reduce){.w-bar{animation:none!important}}
      `}</style>

      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid items-center gap-12 md:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div className="text-center md:text-left">
            <h2 className={`${H} text-[clamp(2rem,5vw,3.5rem)] font-black leading-[1.1]`}>
              Where Every Child Has a Place to Shine
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-slate-600 md:mx-0 md:text-lg">
              Welcome to {schoolName}. We offer a nurturing and inspiring environment where students
              learn, explore and grow with confidence.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <Link href="/online-admission" className="rounded-full bg-[color:var(--w-deep)] px-7 py-3.5 text-center font-bold text-white transition hover:opacity-90">
                Apply for admission
              </Link>
              <Link href="/about" className="rounded-full border-2 border-[color:var(--w-deep)] px-7 py-3 text-center font-bold transition hover:bg-[color:var(--w-soft)]">
                Learn more about us
              </Link>
            </div>
          </div>

          {/* CARD STACK: chhoti photo, ek time par ek */}
          <div className="mx-auto w-full max-w-[280px] sm:max-w-[330px] lg:max-w-[360px]">
            <div className="relative">
              <div className="absolute inset-0 rotate-6 rounded-3xl bg-[color:var(--w-gold)]" />
              <div className="absolute inset-0 -rotate-3 rounded-3xl bg-[color:var(--w-deep)]" />
              <figure className="relative rounded-3xl bg-white p-3 shadow-xl ring-1 ring-black/10">
                <div
                  className="relative aspect-square overflow-hidden rounded-2xl bg-[color:var(--w-soft)]"
                  onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
                  onTouchEnd={(e) => {
                    const dx = e.changedTouches[0].clientX - touchX.current;
                    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
                  }}
                >
                  {slides.map((p, i) => (
                    <img
                      key={p.src}
                      src={p.src}
                      alt={`${p.caption}, ${schoolName}`}
                      aria-hidden={i !== index}
                      ref={(el) => el && el.complete && el.naturalWidth === 0 && markBroken(p.src)}
                      onError={() => markBroken(p.src)}
                      className={`absolute inset-0 h-full w-full object-cover transition duration-700 motion-reduce:transition-none ${
                        i === index ? "scale-100 opacity-100" : "scale-110 opacity-0"
                      }`}
                    />
                  ))}
                </div>
                <figcaption className={`${H} px-1 pb-1 pt-3 text-center text-lg font-bold`}>
                  {count > 0 ? slides[index].caption : schoolName}
                </figcaption>
              </figure>
            </div>

            {count > 0 && (
              <div className="mt-8 flex items-center justify-between gap-2">
                <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous photo">
                  <ChevronLeft size={18} />
                </button>
                <div className="flex flex-wrap items-center justify-center gap-1">
                  {slides.map((p, i) => (
                    <button key={p.src} type="button" onClick={() => go(i)} aria-label={`Show ${p.caption}`} className="px-0.5 py-3">
                      <span className={`block h-2 overflow-hidden rounded-full bg-black/15 transition-all ${i === index ? "w-8" : "w-2"}`}>
                        {i === index && (
                          <span
                            key={index}
                            onAnimationEnd={() => count > 1 && go(index + 1)}
                            className="w-bar block h-full origin-left bg-[color:var(--w-deep)]"
                            style={{ animation: "w-bar 5s linear forwards", animationPlayState: paused ? "paused" : "running" }}
                          />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
                <button type="button" className={arrow} onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                </button>
                <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next photo">
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* QUOTE + FEATURES: quote ruka rehta hai, cards scroll par jamte hain */}
        <div className="mt-16 grid gap-10 md:mt-24 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <span aria-hidden="true" className={`${H} block h-12 text-8xl font-black leading-none text-[color:var(--w-gold)]`}>
              “
            </span>
            <p className={`${H} text-2xl font-bold leading-snug sm:text-3xl lg:text-4xl lg:leading-snug`}>
              True education builds not only academic ability but also character, creativity,
              discipline, leadership and compassion.
            </p>
          </div>

          <ul className="space-y-6 pb-4">
            {FEATURES.map(([title, text], i) => (
              <li
                key={title}
                className={`sticky flex min-h-[190px] flex-col justify-end rounded-[28px] rounded-tr-[90px] p-6 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] sm:min-h-[220px] sm:p-8 ${CARDS[i % CARDS.length]}`}
                style={{ top: `${96 + i * 18}px` }}
              >
                <h3 className={`${H} text-xl font-black leading-tight sm:text-3xl`}>{title}</h3>
                <p className="mt-3 text-sm leading-6 opacity-85 sm:text-base">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="mt-16 flex flex-wrap md:mt-20 justify-center gap-x-10 gap-y-3 bg-[color:var(--w-soft)] px-5 py-8">
        {VALUES.map((v) => (
          <li key={v} className={`${H} text-lg font-bold md:text-2xl`}>{v}</li>
        ))}
      </ul>
    </section>
  );
}