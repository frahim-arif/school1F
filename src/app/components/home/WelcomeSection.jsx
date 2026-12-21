"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Building2, ChevronLeft, ChevronRight, GraduationCap, Pause, Play, Users } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";

const THEMES = {
  emerald:  { deep: "#0D3B31", bg: "#FFFFFF", soft: "#E8F1EC", gold: "#E3AE33", ink: "#10231E" },
  midnight: { deep: "#14213D", bg: "#FFFFFF", soft: "#EAEFF9", gold: "#F29A38", ink: "#0F172A" },
  rose:     { deep: "#3B1745", bg: "#FFFFFF", soft: "#F6EAF1", gold: "#F27C99", ink: "#26112D" },
};

/* Photos public/images/ me rakhein. Jo file nahi milegi wo apne aap hat jayegi.
   Captions apni photos ke hisaab se badal lein. */
const PHOTOS = [
  { src: "/images/hero-2.jpg", caption: "Our students" },
  { src: "/images/school-campus.jpg", caption: "Our campus" },
  { src: "/images/hero-8.jpg", caption: "Inside the classroom" },
  { src: "/images/hero-4.jpg", caption: "School activities" },
];

const FEATURES = [
  ["Student-focused learning", "Every child gets attention and room to grow.", Users, "from-blue-600 to-indigo-700"],
  ["Experienced and dedicated teachers", "Guidance from teachers who care.", GraduationCap, "from-emerald-600 to-teal-700"],
  ["Modern learning environment", "A space that makes learning easier.", Building2, "from-orange-600 to-red-600"],
  ["Strong academic foundation", "Clear basics that last for years.", BookOpen, "from-fuchsia-600 to-purple-700"],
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
    "grid h-9 w-9 place-items-center rounded-full bg-white/90 text-black shadow transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--w-gold)]";

  return (
    <section
      id="about"
      style={{ ...vars, scrollMarginTop: "5rem" }}
      className="bg-[color:var(--w-bg)] overflow-hidden pt-14 text-[color:var(--w-ink)] md:pt-24"
    >
      <style>{`
        @keyframes w-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes w-right{from{transform:translateX(-50%)}to{transform:translateX(0)}}
        .w-move{animation:w-right 35s linear infinite}
        .w-track:hover .w-move,.w-track:active .w-move{animation-play-state:paused}
        @media (prefers-reduced-motion:reduce){.w-bar,.w-move{animation:none!important}.w-copy{display:none}.w-track{overflow-x:auto}}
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

          {/* PHOTO SLIDER */}
          <div className="mx-auto w-full max-w-[420px]">
            <div
              className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[color:var(--w-soft)] shadow-lg"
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
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
                />
              ))}
              {count > 0 && (
                <>
                  <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-10 font-bold text-white">
                    {slides[index].caption}
                  </p>
                  <button type="button" className={`${arrow} absolute left-3 top-1/2 -translate-y-1/2`} onClick={() => go(index - 1)} aria-label="Previous photo">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" className={`${arrow} absolute right-3 top-1/2 -translate-y-1/2`} onClick={() => go(index + 1)} aria-label="Next photo">
                    <ChevronRight size={18} />
                  </button>
                  <button type="button" className={`${arrow} absolute right-3 top-3`} onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
                    {paused ? <Play size={16} /> : <Pause size={16} />}
                  </button>
                  <span
                    key={index}
                    onAnimationEnd={() => count > 1 && go(index + 1)}
                    className="w-bar absolute bottom-0 left-0 h-1 w-full origin-left bg-[color:var(--w-gold)]"
                    style={{ animation: "w-bar 5s linear forwards", animationPlayState: paused ? "paused" : "running" }}
                  />
                </>
              )}
            </div>

            {count > 1 && (
              <div className="mt-3 flex justify-center gap-2">
                {slides.map((p, i) => (
                  <button
                    key={p.src}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show ${p.caption}`}
                    className={`aspect-[4/3] w-full max-w-[76px] overflow-hidden rounded-lg border-2 transition ${
                      i === index ? "border-[color:var(--w-gold)]" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={p.src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QUOTE + FEATURES: ek line, left se right */}
<div
  className="w-track mt-10 overflow-hidden py-2 sm:mt-14 sm:py-3 md:mt-20"
  style={{
    maskImage: "linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)",
    WebkitMaskImage: "linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)",
  }}
>
  <div className="w-move flex w-max ![animation-duration:25s] md:![animation-duration:40s]">
    {[0, 1].map((copy) => (
      <ul
        key={copy}
        aria-hidden={copy > 0}
        className={`flex min-w-[100vw] shrink-0 items-center justify-around gap-2 pr-2 text-[length:clamp(0.75rem,2.4vw,1.125rem)] sm:gap-3 sm:pr-3 lg:gap-4 lg:pr-4 ${copy > 0 ? "w-copy" : ""}`}
      >
        <li className={`${H} shrink-0 whitespace-nowrap rounded-full bg-[color:var(--w-soft)] px-[1.4em] py-[0.7em] font-bold`}>
          “True education builds character, creativity, discipline, leadership and compassion.”
        </li>
        {FEATURES.map(([title, , Icon, color]) => (
          <li
            key={title}
            className={`flex shrink-0 items-center gap-[0.6em] whitespace-nowrap rounded-full bg-gradient-to-r px-[1.4em] py-[0.7em] font-bold text-white shadow-md ${color}`}
          >
            <Icon className="h-[1.25em] w-[1.25em] shrink-0" />
            {title}
          </li>
        ))}
      </ul>
    ))}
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