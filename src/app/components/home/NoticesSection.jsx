"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  Inbox,
  Paperclip,
  Sun,
  Wallet,
  X,
  RefreshCw,
} from "lucide-react";

const H = "font-[family-name:var(--font-head)]";
const wrap = "mx-auto max-w-7xl px-4 sm:px-6 md:px-8";

/* default = navy blue + amber. Other looks: emerald, midnight, rose */
const THEMES = {
  navy:     { deep: "#0A1B33", deep2: "#12306A", bg: "#EFF3FA", gold: "#F5B731", goldL: "#FFD166", track: "#D6E0F0", cream: "#FFF1CC", creamInk: "#7A5A00", ink: "#0B1B33", sky: "#3B82F6" },
  emerald:  { deep: "#0D3B31", deep2: "#134E41", bg: "#EEF4F0", gold: "#C9992B", goldL: "#E9BE55", track: "#D5E3DB", cream: "#F6E9C6", creamInk: "#6B5A22", ink: "#10231E", sky: "#2F8F77" },
  midnight: { deep: "#14213D", deep2: "#1D2F57", bg: "#EEF1F8", gold: "#E88D2A", goldL: "#FFC873", track: "#D8DEEE", cream: "#FCE9D2", creamInk: "#7A4A14", ink: "#0F172A", sky: "#4A73C9" },
  rose:     { deep: "#3B1745", deep2: "#55215F", bg: "#F7F0F4", gold: "#E0607E", goldL: "#FF9DB4", track: "#EBD9E3", cream: "#FBE3EA", creamInk: "#8A2A48", ink: "#26112D", sky: "#A24D95" },
};

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com/api"
)
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

/* category: icon, chip colors, and the accent color of the left edge */
const CAT = {
  General: { icon: Bell, chip: "bg-slate-100 text-slate-700", edge: "#94A3B8" },
  Exam: { icon: ClipboardList, chip: "bg-rose-100 text-rose-700", edge: "#F43F5E" },
  Holiday: { icon: Sun, chip: "bg-emerald-100 text-emerald-700", edge: "#10B981" },
  Fee: { icon: Wallet, chip: "bg-amber-100 text-amber-800", edge: "#F59E0B" },
  Event: { icon: CalendarDays, chip: "bg-sky-100 text-sky-700", edge: "#0EA5E9" },
};

const fmt = (date) => {
  if (!date) return "Date not available";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Date not available";
  return parsed.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const day = (date) => {
  if (!date) return "--";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "--";
  return parsed.toLocaleDateString("en-IN", { day: "2-digit" });
};

const mon = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-IN", { month: "short" });
};

const isNew = (date) => {
  if (!date) return false;
  const time = new Date(date).getTime();
  if (Number.isNaN(time)) return false;
  const age = Date.now() - time;
  return age >= 0 && age < 3 * 86400000;
};

const isUpcoming = (date) => {
  if (!date) return false;
  const publishTime = new Date(date).getTime();
  return !Number.isNaN(publishTime) && publishTime > Date.now();
};

const isImage = (url = "") => /\.(png|jpe?g|webp|gif)$/i.test(url);

function getAttachmentUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

function getNoticeArray(json) {
  if (Array.isArray(json)) return json;
  return (
    json?.notices ||
    json?._data?.notices ||
    json?._data ||
    json?.data?.notices ||
    json?.data ||
    []
  );
}

function getNoticeState(notice) {
  const now = Date.now();
  const publishTime = notice.publishDate ? new Date(notice.publishDate).getTime() : null;
  const expiryTime = notice.expiryDate ? new Date(notice.expiryDate).getTime() : null;

  if (notice.status !== "Active") return "hidden";
  if (publishTime !== null && !Number.isNaN(publishTime) && publishTime > now) return "upcoming";
  if (expiryTime !== null && !Number.isNaN(expiryTime) && expiryTime < now) return "hidden";
  return "published";
}

export default function NoticesSection({
  fallbackEvents = ["Annual Examination", "Parent-Teacher Meeting", "Annual Sports Day", "Cultural Programme"],
  refreshMs = 30000,
  theme = "navy",
}) {
  const T = THEMES[theme] || THEMES.navy;
  const vars = Object.fromEntries(Object.entries(T).map(([k, v]) => [`--sg-${k}`, v]));

  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading");
  const [sel, setSel] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/notices?limit=100&page=1`, {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      if (!res.ok) throw new Error(`Notices request failed (${res.status})`);

      const json = await res.json();

      if (json.success === false || json._status === false) {
        throw new Error(json.message || json._message || "Unable to load notices");
      }

      const list = getNoticeArray(json);
      if (!Array.isArray(list)) throw new Error("Invalid notice response");

      // Active notices: published + upcoming. Draft and Expired are excluded.
      const activeNotices = list
        .filter((notice) => notice.status === "Active" && getNoticeState(notice) !== "hidden")
        .sort((a, b) => {
          const dateA = new Date(a.publishDate || a.createdAt || 0).getTime();
          const dateB = new Date(b.publishDate || b.createdAt || 0).getTime();
          return dateA - dateB;
        });

      setItems(activeNotices);
      setLastUpdated(new Date());
      setState("ready");
    } catch (error) {
      console.error("Homepage notices error:", error);
      setState((previous) => (previous === "ready" ? "ready" : "error"));
    }
  }, []);

  useEffect(() => {
    load();

    const interval = setInterval(() => {
      if (!document.hidden) load();
    }, Math.max(15000, refreshMs));

    const handleVisibility = () => {
      if (!document.hidden) load();
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [load, refreshMs]);

  // Update upcoming/published badge when publish date arrives.
  useEffect(() => {
    const timer = setInterval(() => setItems((previous) => [...previous]), 30000);
    return () => clearInterval(timer);
  }, []);

  // Modal keyboard and scroll handling
  useEffect(() => {
    if (!sel) return;

    const onKey = (event) => {
      if (event.key === "Escape") setSel(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [sel]);

  const recordView = async (id) => {
    if (!id) return;
    try {
      const key = `notice-viewed-${id}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      await fetch(`${API_BASE}/api/notices/${id}/view`, { method: "POST" });
    } catch (error) {
      console.error("Notice view error:", error);
    }
  };

  const open = (notice) => {
    setSel(notice);
    recordView(notice._id);
  };

  const notices = items.slice(0, 5);
  const events = items.filter((notice) => notice.category === "Event").slice(0, 4);

  return (
    <section
      style={vars}
      className="relative overflow-hidden bg-[color:var(--sg-bg)] py-12 md:py-24"
    >
      <style>{`
        @keyframes nt-pop{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}
        .nt-pop{animation:nt-pop .35s cubic-bezier(.22,1,.36,1) both}
        @media (prefers-reduced-motion:reduce){.nt-pop{animation:none}}
      `}</style>

      <div className={`${wrap} relative grid gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:gap-6`}>
        {/* NOTICES BOARD */}
        <div className="relative overflow-hidden rounded-[26px] bg-white p-5 shadow-xl shadow-black/5 ring-1 ring-black/5 sm:rounded-[32px] sm:p-7 md:p-8">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[color:var(--sg-deep)] via-[color:var(--sg-sky)] to-[color:var(--sg-gold)]" />

          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[color:var(--sg-cream)] px-3 py-1 text-[11px] font-semibold text-[color:var(--sg-creamInk)] sm:px-3.5 sm:py-1.5 sm:text-xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--sg-gold)] opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--sg-gold)]" />
                </span>
                School updates
              </span>
              <h2 className={`${H} mt-3 text-2xl font-black text-[color:var(--sg-ink)] md:text-3xl`}>Latest Notices</h2>
              <p className="mt-1 text-xs text-slate-500">Announcements from the school office</p>
            </div>

            <span className="rounded-2xl bg-[color:var(--sg-deep)] p-3 text-[color:var(--sg-goldL)] shadow-lg shadow-black/20 sm:p-3.5">
              <Bell size={22} />
            </span>
          </div>

          <div className="mt-6 space-y-2.5 sm:space-y-3">
            {state === "loading" &&
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex animate-pulse items-center gap-4 rounded-2xl bg-[color:var(--sg-bg)] p-4">
                  <div className="h-14 w-14 rounded-xl bg-[color:var(--sg-track)]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-3/4 rounded bg-[color:var(--sg-track)]" />
                    <div className="h-3 w-1/2 rounded bg-[color:var(--sg-track)]" />
                  </div>
                </div>
              ))}

            {state === "error" && (
              <div className="rounded-2xl bg-[color:var(--sg-bg)] p-6 text-center ring-1 ring-[color:var(--sg-track)]">
                <p className="text-sm font-semibold text-[color:var(--sg-ink)]">Could not load notices right now.</p>
                <button
                  type="button"
                  onClick={() => {
                    setState("loading");
                    load();
                  }}
                  className="mt-3 rounded-lg bg-[color:var(--sg-deep)] px-4 py-2 text-sm font-bold text-white transition hover:bg-[color:var(--sg-deep2)]"
                >
                  Try again
                </button>
              </div>
            )}

            {state === "ready" && notices.length === 0 && (
              <div className="flex flex-col items-center rounded-2xl bg-[color:var(--sg-bg)] p-8 text-center">
                <Inbox size={34} className="text-[color:var(--sg-gold)]" />
                <p className="mt-3 text-sm font-semibold text-[color:var(--sg-ink)]">No notices right now</p>
                <p className="mt-1 text-xs text-slate-500">New notices from the school office will appear here.</p>
              </div>
            )}

            {state === "ready" &&
              notices.map((notice) => {
                const category = CAT[notice.category] || CAT.General;
                const Icon = category.icon;
                const upcoming = isUpcoming(notice.publishDate);

                return (
                  <button
                    type="button"
                    key={notice._id}
                    onClick={() => open(notice)}
                    style={{ borderLeftColor: category.edge }}
                    className="group flex w-full items-center gap-3 rounded-2xl border-l-4 bg-[color:var(--sg-bg)] p-3 text-left transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg hover:shadow-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--sg-gold)] sm:gap-4 sm:p-4"
                  >
                    <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[color:var(--sg-deep)] text-white shadow-md sm:h-16 sm:w-16">
                      <span className={`${H} text-xl font-black leading-none sm:text-2xl`}>{day(notice.publishDate)}</span>
                      <span className="mt-0.5 text-[10px] font-bold text-[color:var(--sg-goldL)] sm:text-xs">{mon(notice.publishDate)}</span>
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:text-[11px] ${category.chip}`}>
                          <Icon size={11} />
                          {notice.category || "General"}
                        </span>

                        {upcoming ? (
                          <span className="rounded-full bg-[color:var(--sg-gold)] px-2 py-0.5 text-[10px] font-black text-[color:var(--sg-ink)]">UPCOMING</span>
                        ) : (
                          isNew(notice.publishDate) && (
                            <span className="rounded-full bg-[color:var(--sg-deep)] px-2 py-0.5 text-[10px] font-black text-white">NEW</span>
                          )
                        )}

                        {notice.attachment && <Paperclip size={13} className="text-slate-400" />}
                      </span>

                      <span className="mt-1 block truncate text-sm font-bold text-[color:var(--sg-ink)] sm:text-base">
                        {notice.title || "Untitled Notice"}
                      </span>
                      <span className="mt-0.5 line-clamp-1 text-xs text-slate-500 sm:line-clamp-2 sm:text-sm">
                        {notice.description || ""}
                      </span>
                    </span>

                    <ArrowRight size={17} className="hidden shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[color:var(--sg-deep)] sm:block" />
                  </button>
                );
              })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 sm:mt-6">
            <Link
              href="/public-notices"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[color:var(--sg-deep2)] hover:text-[color:var(--sg-ink)] sm:text-base"
            >
              View All Notices
              <ArrowRight size={17} className="transition group-hover:translate-x-1" />
            </Link>

            {lastUpdated && (
              <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400">
                <RefreshCw size={11} />
                Updated {lastUpdated.toLocaleTimeString("en-IN")}
              </span>
            )}
          </div>
        </div>

        {/* EVENTS TIMELINE */}
        <div className="relative overflow-hidden rounded-[26px] bg-[color:var(--sg-deep)] p-5 text-white shadow-xl shadow-black/20 sm:rounded-[32px] sm:p-7 md:p-8">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[color:var(--sg-deep2)] via-[color:var(--sg-deep)] to-[color:var(--sg-deep)]" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[color:var(--sg-sky)] opacity-30 blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-60 w-60 rounded-full bg-[color:var(--sg-gold)] opacity-15 blur-[90px]" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "24px 24px" }}
          />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 sm:px-3.5 sm:py-1.5 sm:text-xs">
              <span className="h-1.5 w-1.5 rotate-45 bg-[color:var(--sg-gold)]" />
              School calendar
            </span>
            <h2 className={`${H} mt-3 text-2xl font-black md:text-3xl`}>Upcoming Events</h2>

            {/* vertical timeline line runs behind the date tiles */}
            <div className="relative mt-6 space-y-2.5 before:absolute before:bottom-6 before:left-7 before:top-6 before:w-px before:bg-white/20 sm:space-y-3">
              {events.length > 0
                ? events.map((notice) => {
                    const upcoming = isUpcoming(notice.publishDate);
                    return (
                      <button
                        type="button"
                        key={notice._id}
                        onClick={() => open(notice)}
                        className="group relative flex w-full items-center gap-3.5 rounded-2xl bg-white/10 p-3 text-left ring-1 ring-white/15 backdrop-blur transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--sg-gold)] sm:gap-4 sm:p-4"
                      >
                        <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)] shadow-md">
                          <span className={`${H} text-xl font-black leading-none`}>{day(notice.publishDate)}</span>
                          <span className="mt-0.5 text-[10px] font-bold">{mon(notice.publishDate)}</span>
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className="block truncate text-sm font-bold sm:text-base">{notice.title}</span>
                            {upcoming && (
                              <span className="rounded-full bg-[color:var(--sg-goldL)] px-2 py-0.5 text-[9px] font-black text-[color:var(--sg-ink)]">UPCOMING</span>
                            )}
                          </span>
                          <span className="mt-0.5 line-clamp-1 text-xs text-white/70">{notice.description}</span>
                        </span>

                        <ArrowRight size={16} className="shrink-0 text-white/60 transition group-hover:translate-x-1" />
                      </button>
                    );
                  })
                : fallbackEvents.map((event) => (
                    <div
                      key={event}
                      className="relative flex items-center gap-3.5 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur sm:gap-4 sm:p-4"
                    >
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[color:var(--sg-gold)] text-[color:var(--sg-ink)] shadow-md">
                        <CalendarDays size={22} />
                      </span>
                      <span>
                        <span className="block text-sm font-bold sm:text-base">{event}</span>
                        <span className="mt-0.5 block text-xs text-white/70">Date will be announced</span>
                      </span>
                    </div>
                  ))}
            </div>

            <Link
              href="/public-notices"
              className="group mt-5 inline-flex items-center gap-2 rounded-xl bg-[color:var(--sg-gold)] px-5 py-3 text-sm font-bold text-[color:var(--sg-ink)] shadow-lg transition hover:brightness-110 sm:mt-6"
            >
              See all updates
              <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* NOTICE DETAIL MODAL */}
      {sel && (
        <div
          style={vars}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[color:var(--sg-deep)]/70 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setSel(null)}
          role="dialog"
          aria-modal="true"
          aria-label={sel.title}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="nt-pop relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
          >
            {/* navy header strip */}
            <div className="relative bg-[color:var(--sg-deep)] px-6 pb-5 pt-6 text-white sm:px-8 sm:pt-7">
              <div className="absolute inset-x-0 bottom-0 h-1 bg-[color:var(--sg-gold)]" />
              <button
                type="button"
                onClick={() => setSel(null)}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={18} />
              </button>

              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${(CAT[sel.category] || CAT.General).chip}`}>
                  {sel.category || "General"}
                </span>
                {sel.audience && (
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/85">{sel.audience}</span>
                )}
                {isUpcoming(sel.publishDate) && (
                  <span className="rounded-full bg-[color:var(--sg-gold)] px-2.5 py-1 text-xs font-bold text-[color:var(--sg-ink)]">UPCOMING</span>
                )}
              </div>

              <h3 className={`${H} mt-3 text-xl font-black leading-snug sm:text-2xl`}>{sel.title}</h3>

              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-white/75">
                <CalendarDays size={13} />
                Published {fmt(sel.publishDate)}
              </p>
              {sel.expiryDate && <p className="mt-1 text-xs text-white/75">Valid till {fmt(sel.expiryDate)}</p>}
            </div>

            <div className="p-6 sm:p-8">
              <p className="whitespace-pre-line text-sm leading-7 text-slate-700 sm:text-base">{sel.description}</p>

              {sel.attachment && (
                <div className="mt-5">
                  {isImage(sel.attachment) && (
                    <a href={getAttachmentUrl(sel.attachment)} target="_blank" rel="noopener noreferrer">
                      <img
                        src={getAttachmentUrl(sel.attachment)}
                        alt={sel.attachmentOriginalName || sel.title || "Notice attachment"}
                        className="mb-3 max-h-72 w-full rounded-2xl object-contain ring-1 ring-slate-200"
                      />
                    </a>
                  )}

                  <a
                    href={getAttachmentUrl(sel.attachment)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-2 rounded-xl bg-[color:var(--sg-deep)] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-black/20 transition hover:bg-[color:var(--sg-deep2)]"
                  >
                    <Paperclip size={16} />
                    <span className="truncate">{sel.attachmentOriginalName || "Open attachment"}</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}