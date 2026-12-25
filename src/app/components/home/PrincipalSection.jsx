
"use client";

import Image from "next/image";
import { Award, BookOpen, GraduationCap, HeartHandshake } from "lucide-react";

const H = "font-[family-name:var(--font-head)]";
const script = "font-[cursive]";

const THEMES = {
  navy: {
    deep: "#0A1B33",
    deep2: "#12306A",
    bg: "#EFF3FA",
    gold: "#F5B731",
    cream: "#FFF1CC",
    ink: "#0B1B33",
    sky: "#3B82F6",
  },
  emerald: {
    deep: "#0D3B31",
    deep2: "#134E41",
    bg: "#EEF4F0",
    gold: "#C9992B",
    cream: "#F6E9C6",
    ink: "#10231E",
    sky: "#2F8F77",
  },
  midnight: {
    deep: "#14213D",
    deep2: "#1D2F57",
    bg: "#EEF1F8",
    gold: "#E88D2A",
    cream: "#FCE9D2",
    ink: "#0F172A",
    sky: "#4A73C9",
  },
  rose: {
    deep: "#3B1745",
    deep2: "#55215F",
    bg: "#F7F0F4",
    gold: "#E0607E",
    cream: "#FBE3EA",
    ink: "#26112D",
    sky: "#A24D95",
  },
};

const PILLS = [
  { icon: BookOpen, label: "Knowledge" },
  { icon: HeartHandshake, label: "Character" },
  { icon: Award, label: "Excellence" },
];

const CARD =
  "rounded-2xl border-t-4 p-5 shadow-[0_10px_20px_-6px_rgba(0,0,0,0.35)]";

export default function PrincipalSection({
  principalName = "Principal",
  principalQualification = "",
  principalPhoto,
  schoolName = "our school",
  theme = "navy",
}) {
  const T = THEMES[theme] || THEMES.navy;

  const vars = Object.fromEntries(
    Object.entries(T).map(([k, v]) => [`--sg-${k}`, v])
  );

  return (
    <section
      id="principal"
      style={{ ...vars, scrollMarginTop: "5rem" }}
      className="overflow-hidden bg-[color:var(--sg-bg)] py-10 sm:py-16 md:py-24"
    >
      <style>{`
        @keyframes pr-spin {
          to { transform: rotate(360deg); }
        }

        @keyframes pr-pulse {
          0% { transform: scale(1); opacity: .7; }
          100% { transform: scale(1.22); opacity: 0; }
        }

        @keyframes pr-left {
          to { transform: translateX(-50%); }
        }

        .pr-spin {
          animation: pr-spin 40s linear infinite;
        }

        .pr-spin-fast {
          animation: pr-spin 6s linear infinite;
        }

        .pr-pulse {
          animation: pr-pulse 2.4s ease-out infinite;
        }

        .pr-move {
          animation: pr-left 40s linear infinite;
        }

        .pr-track:hover .pr-move,
        .pr-track:active .pr-move {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .pr-spin,
          .pr-spin-fast,
          .pr-pulse,
          .pr-move {
            animation: none;
          }

          .pr-pulse,
          .pr-copy {
            display: none;
          }

          .pr-track {
            overflow-x: auto;
          }
        }
      `}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="overflow-hidden rounded-[26px] bg-gradient-to-br from-[color:var(--sg-deep2)] to-[color:var(--sg-deep)] shadow-2xl shadow-black/20 sm:rounded-[36px] lg:grid lg:grid-cols-[0.85fr_1.15fr]">

          {/* PORTRAIT */}
          <div className="flex min-w-0 flex-col items-center justify-center px-6 py-10 sm:py-12">
            <div className="relative h-[175px] w-[175px] sm:h-[260px] sm:w-[260px] lg:h-[320px] lg:w-[320px]">
              <div
                aria-hidden="true"
                className="pr-pulse absolute inset-0 rounded-full border-2 border-[color:var(--sg-gold)]"
              />

              <div
                aria-hidden="true"
                className="pr-spin absolute -inset-4 rounded-full border-2 border-dashed border-[color:var(--sg-gold)] opacity-60"
              />

              <div
                aria-hidden="true"
                className="pr-spin-fast absolute -inset-1.5 rounded-full"
                style={{
                  background:
                    "conic-gradient(var(--sg-gold), var(--sg-sky), transparent 65%, var(--sg-gold))",
                }}
              />

              <div className="absolute inset-0 overflow-hidden rounded-full border-[5px] border-[color:var(--sg-deep)] bg-[color:var(--sg-deep2)]">
                {principalPhoto && (
                  <Image
                    src={principalPhoto}
                    alt={principalName}
                    fill
                    sizes="(min-width:1024px) 320px, (min-width:640px) 260px, 175px"
                    className="rounded-full object-cover object-top"
                  />
                )}
              </div>

              <div className="absolute bottom-0 right-0 grid h-11 w-11 place-items-center rounded-full bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)] shadow-xl ring-4 ring-[color:var(--sg-deep)] sm:h-14 sm:w-14">
                <GraduationCap size={22} />
              </div>
            </div>

            <p className={`${H} mt-9 text-center text-xl font-black text-white sm:text-2xl`}>
              {principalName}
            </p>

            {principalQualification && (
              <p className="mt-1 text-center text-sm text-white/75">
                {principalQualification}
              </p>
            )}
          </div>

          {/* MESSAGE SHEET */}
          <div className="relative m-3 min-w-0 rounded-[20px] bg-white py-6 shadow-[0_25px_60px_-10px_rgba(0,0,0,0.55)] sm:m-5 sm:rounded-[28px] sm:py-8">
            <div className="px-5 sm:px-8">
              <span className="block h-1 w-16 rounded-full bg-[color:var(--sg-gold)]" />

              <h2 className={`${H} mt-4 text-2xl font-black leading-tight text-[color:var(--sg-ink)] sm:text-3xl md:text-4xl`}>
                A Message From Our Principal
              </h2>

              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Guiding our students towards knowledge, character and excellence.
              </p>
            </div>

            {/* Message cards */}
            <div className="pr-track mt-3 overflow-hidden">
              <div className="pr-move flex w-max">
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    aria-hidden={copy > 0}
                    className={`flex items-stretch gap-5 py-5 pr-5 ${
                      copy > 0 ? "pr-copy" : ""
                    }`}
                  >
                    <blockquote className={`${CARD} w-[250px] border-[color:var(--sg-gold)] bg-[color:var(--sg-deep)] text-white sm:w-[320px]`}>
                      <p className={`${H} text-[15px] leading-7 sm:text-lg sm:leading-8`}>
                        “Education is the foundation upon which we build our future. Our mission is to create an
                        environment where every student feels valued, supported and inspired to achieve excellence.”
                      </p>
                    </blockquote>

                    <blockquote className={`${CARD} w-[250px] border-[color:var(--sg-sky)] bg-[color:var(--sg-cream)] text-[color:var(--sg-ink)] sm:w-[320px]`}>
                      <p className="text-sm leading-7 sm:text-base">
                        Together with our teachers, parents and community, we strive to provide every child with the
                        knowledge, confidence and values needed to become a responsible and successful citizen.
                      </p>
                    </blockquote>

                    <ul className={`${CARD} flex w-[200px] flex-col justify-center gap-3 border-[color:var(--sg-gold)] bg-[color:var(--sg-bg)]`}>
                      {PILLS.map(({ icon: Icon, label }) => (
                        <li
                          key={label}
                          className="flex items-center gap-3 font-bold text-[color:var(--sg-ink)]"
                        >
                          <Icon
                            size={20}
                            className="text-[color:var(--sg-gold)]"
                          />
                          {label}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Principal Signature */}
            <div className="mx-5 mt-2 border-t border-black/10 pt-4 sm:mx-8">
              <p className="text-xs text-slate-500 sm:text-sm">
                With warm regards
              </p>

              <p className={`${script} mt-1 text-3xl text-[color:var(--sg-deep2)] sm:text-4xl`}>
                {principalName}
              </p>

              <p className="text-xs text-slate-500 sm:text-sm">
                Principal, {schoolName}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
