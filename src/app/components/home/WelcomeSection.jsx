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
  { src: "/images/about-1.jpg", caption: "Our students" },
  { src: "/images/about-2.jpg", caption: "Our campus" },
  { src: "/images/about-3.jpg", caption: "Inside the classroom" },
  { src: "/images/about-4.jpg", caption: "School activities" },
];

const FEATURES = [
  ["Student-focused learning", "Every child gets attention and room to grow."],
  ["Experienced and dedicated teachers", "Guidance from teachers who care."],
  ["Modern learning environment", "A space that makes learning easier."],
  ["Strong academic foundation", "Clear basics that last for years."],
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
  const slides = all.filter((p) => !broken.includes(p.src));
  const count = slides.length;
  const index = count ? active % count : 0;

  const go = (n) => count && setActive((n + count) % count);
  const markBroken = (src) => setBroken((b) => (b.includes(src) ? b : [...b, src]));

  const arrow =
    "grid h-11 w-11 place-items-center rounded-full border border-white/40 text-white transition hover:bg-white hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

  return (
    <section
      id="about"
      style={{ ...vars, scrollMarginTop: "5rem" }}
      className="bg-[color:var(--w-bg)] pt-20 text-[color:var(--w-ink)] md:pt-28"
    >
      <style>{`
        @keyframes w-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes w-zoom{from{transform:scale(1)}to{transform:scale(1.08)}}
        @media (prefers-reduced-motion:reduce){.w-bar,.w-zoom{animation:none!important}}
      `}</style>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <h2 className={`${H} text-4xl font-black leading-[1.08] md:text-6xl`}>
            Where Every Child Has a Place to Shine
          </h2>
          <p className="text-base leading-8 text-slate-600 md:text-lg">
            Welcome to {schoolName}. We offer a nurturing and inspiring environment where students
            learn, explore and grow with confidence.
          </p>
        </div>

        {/* SLIDESHOW: ek time par ek photo */}
        <div
          className="relative mt-10 aspect-[4/5] overflow-hidden rounded-[28px] bg-[color:var(--w-deep)] sm:aspect-[16/10] lg:aspect-[21/10]"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
          }}
        >
          {slides.map((p, i) => (
            <div
              key={p.src}
              aria-hidden={i !== index}
              className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0"}`}
            >
              <img
                src={p.src}
                alt={`${p.caption}, ${schoolName}`}
                ref={(el) => el && el.complete && el.naturalWidth === 0 && markBroken(p.src)}
                onError={() => markBroken(p.src)}
                className="w-zoom h-full w-full object-cover"
                style={{ animation: i === index ? "w-zoom 7s ease-out forwards" : "none" }}
              />
            </div>
          ))}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent" />

          {count > 0 && (
            <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <p className={`${H} text-2xl font-bold text-white md:text-3xl`}>{slides[index].caption}</p>
                <div className="flex gap-2">
                  <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous photo">
                    <ChevronLeft size={20} />
                  </button>
                  <button type="button" className={arrow} onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
                    {paused ? <Play size={18} /> : <Pause size={18} />}
                  </button>
                  <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next photo">
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              {/* progress lines: bharte hi agli photo aati hai */}
              <div className="mt-4 flex gap-2">
                {slides.map((p, i) => (
                  <button key={p.src} type="button" onClick={() => go(i)} aria-label={`Show ${p.caption}`} className="flex-1 py-2">
                    <span className="block h-1 overflow-hidden rounded-full bg-white/30">
                      {i < index && <span className="block h-full bg-white" />}
                      {i === index && (
                        <span
                          key={index}
                          onAnimationEnd={() => count > 1 && go(index + 1)}
                          className="w-bar block h-full origin-left bg-[color:var(--w-gold)]"
                          style={{ animation: "w-bar 5s linear forwards", animationPlayState: paused ? "paused" : "running" }}
                        />
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* QUOTE + FEATURES */}
        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className={`${H} border-l-4 border-[color:var(--w-gold)] pl-6 text-2xl font-bold leading-relaxed md:text-3xl`}>
              True education builds not only academic ability but also character, creativity,
              discipline, leadership and compassion.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/online-admission" className="rounded-full bg-[color:var(--w-deep)] px-7 py-3.5 text-center font-bold text-white transition hover:opacity-90">
                Apply for admission
              </Link>
              <Link href="/about" className="rounded-full border-2 border-[color:var(--w-deep)] px-7 py-3 text-center font-bold transition hover:bg-[color:var(--w-soft)]">
                Learn more about us
              </Link>
            </div>
          </div>

          <dl className="divide-y divide-black/10 border-y border-black/10">
            {FEATURES.map(([title, text]) => (
              <div key={title} className="py-4">
                <dt className={`${H} text-lg font-bold`}>{title}</dt>
                <dd className="mt-1 text-sm text-slate-600">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ul className="mt-20 flex flex-wrap justify-center gap-x-10 gap-y-3 bg-[color:var(--w-soft)] px-5 py-8">
        {VALUES.map((v) => (
          <li key={v} className={`${H} text-lg font-bold md:text-2xl`}>{v}</li>
        ))}
      </ul>
    </section>
  );
}