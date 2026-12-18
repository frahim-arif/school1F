"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineUserGroup,
  HiOutlineClipboardDocumentList,
  HiOutlineCurrencyDollar,
  HiOutlineAcademicCap,
  HiOutlineBookOpen,
  HiOutlinePhoto,
  HiOutlineBell,
  HiOutlineCog6Tooth,
  HiOutlineArrowLeftOnRectangle,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineBuildingLibrary,
  HiOutlineRectangleStack,
  HiChevronDown,
  HiChevronRight,
  HiOutlineDocumentText,
  HiOutlineChartBar,
  HiOutlineDocumentCheck,
} from "react-icons/hi2";

import logo from "@/images/logo.png";

/* ------------------------------------------------------------------ */
/*  menuItems  →  WAHI PURANA ARRAY YAHAN RAHEGA (kuch change nahi)    */
/* ------------------------------------------------------------------ */
const menuItems = [
  // ... apna pura existing menuItems array yahan paste karo ...
];

function isChildActive(pathname, href) {
  if (!pathname || !href) return false;

  if (
    href === "/admin/attendance" ||
    href === "/admin/homework" ||
    href === "/admin/dashboard" ||
    href === "/admin/academic-setup"
  ) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

/* Desktop (lg = 1024px+) detect karne ke liye */
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

export default function Sidebar({ onLogout }) {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();

  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState({}); // mobile accordion
  const [flyout, setFlyout] = useState(null); // desktop flyout { title, top }
  const closeTimer = useRef(null);

  /* ---------- Mobile: active section auto-expand ---------- */
  useEffect(() => {
    const activeMenus = {};
    menuItems.forEach((menu) => {
      if (menu.children?.some((c) => isChildActive(pathname, c.href))) {
        activeMenus[menu.title] = true;
      }
    });
    setExpanded((prev) => ({ ...prev, ...activeMenus }));
  }, [pathname]);

  /* ---------- Route change par sab band ---------- */
  useEffect(() => {
    setOpen(false);
    setFlyout(null);
  }, [pathname]);

  /* ---------- Mobile body scroll lock + Esc ---------- */
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* ---------- Flyout: Esc se band ---------- */
  useEffect(() => {
    if (!flyout) return;
    const onKey = (e) => e.key === "Escape" && setFlyout(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flyout]);

  /* ---------- Desktop se mobile jaye to flyout band ---------- */
  useEffect(() => {
    if (!isDesktop) setFlyout(null);
  }, [isDesktop]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const toggle = (title) =>
    setExpanded((prev) => ({ ...prev, [title]: !prev[title] }));

  /* ---------- Flyout helpers ---------- */
  const cancelClose = useCallback(() => {
    clearTimeout(closeTimer.current);
  }, []);

  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setFlyout(null), 180);
  }, []);

  const openFlyout = useCallback(
    (item, el) => {
      cancelClose();
      const rect = el.getBoundingClientRect();
      const estimated = Math.min(
        item.children.length * 42 + 84,
        window.innerHeight - 24
      );
      const top = Math.max(
        12,
        Math.min(rect.top - 6, window.innerHeight - estimated - 12)
      );
      setFlyout({ title: item.title, top });
    },
    [cancelClose]
  );

  const activeFlyoutItem = flyout
    ? menuItems.find((m) => m.title === flyout.title)
    : null;

  return (
    <>
      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        className="fixed left-4 top-4 z-40 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 p-2 text-white shadow-lg shadow-pink-500/30 transition hover:from-pink-500 hover:to-rose-600 focus:outline-none focus:ring-2 focus:ring-pink-300 lg:hidden"
      >
        <HiOutlineBars3 size={25} />
      </button>

      {/* MOBILE OVERLAY */}
      <AnimatePresence>
        {open && (
          <motion.button
            type="button"
            aria-label="Close navigation overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-[#1a0d08]/60 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* DESKTOP: bahar click karne par flyout band (transparent layer) */}
      {flyout && isDesktop && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 hidden lg:block"
          onClick={() => setFlyout(null)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        aria-label="Admin sidebar"
        className={`
          fixed left-0 top-0 z-50 flex h-dvh w-72 max-w-[85vw]
          flex-col overflow-hidden
          bg-gradient-to-b from-[#5a3425] via-[#3e2218] to-[#22110b]
          text-white shadow-2xl shadow-black/40
          border-r border-pink-300/10
          transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-pink-500/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-rose-400/15 blur-3xl"
        />

        {/* LOGO */}
        <div className="relative flex h-20 shrink-0 items-center justify-between border-b border-pink-200/10 px-5">
          <Link
            href="/admin/dashboard"
            onClick={() => setOpen(false)}
            className="flex min-w-0 items-center gap-3"
          >
            <Image
              src={logo}
              alt="Adarsha Markaz Academy logo"
              className="h-12 w-auto shrink-0 drop-shadow-[0_2px_8px_rgba(244,114,182,0.45)]"
            />
            <span className="min-w-0">
              <h2 className="text-[15px] font-black leading-tight tracking-tight text-pink-50">
                Adarsha Markaz Academy
              </h2>
              <p className="mt-0.5 text-xs text-pink-200/80">
                Administration Panel
              </p>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
            className="ml-2 rounded-lg p-1 text-pink-100 transition hover:bg-pink-300/15 focus:outline-none focus:ring-2 focus:ring-pink-300/60 lg:hidden"
          >
            <HiOutlineXMark size={26} />
          </button>
        </div>

        {/* MENU */}
        <nav
          aria-label="Admin navigation"
          onScroll={() => flyout && setFlyout(null)}
          className="relative min-h-0 flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:thin] [scrollbar-color:rgba(244,114,182,0.4)_transparent]"
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            const hasActiveChild = item.children?.some((c) =>
              isChildActive(pathname, c.href)
            );

            /* ---------- Parent with children ---------- */
            if (item.children) {
              const isFlyoutOpen = isDesktop && flyout?.title === item.title;
              const isExpanded = isDesktop
                ? isFlyoutOpen
                : !!expanded[item.title];

              return (
                <div key={item.title} className="mb-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      if (isDesktop) {
                        isFlyoutOpen
                          ? setFlyout(null)
                          : openFlyout(item, e.currentTarget);
                      } else {
                        toggle(item.title);
                      }
                    }}
                    onMouseEnter={(e) =>
                      isDesktop && openFlyout(item, e.currentTarget)
                    }
                    onMouseLeave={() => isDesktop && scheduleClose()}
                    aria-expanded={isExpanded}
                    aria-haspopup={isDesktop ? "menu" : undefined}
                    className={`
                      group relative flex w-full items-center justify-between rounded-xl
                      px-3.5 py-3 transition-colors duration-200
                      focus:outline-none focus:ring-2 focus:ring-pink-300/50
                      ${
                        hasActiveChild || isFlyoutOpen
                          ? "bg-pink-300/15 text-pink-50"
                          : "text-pink-100/80 hover:bg-pink-300/10 hover:text-pink-50"
                      }
                    `}
                  >
                    {hasActiveChild && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-pink-300 to-rose-500"
                      />
                    )}

                    <span className="flex min-w-0 items-center gap-3">
                      <Icon
                        size={21}
                        className={`shrink-0 transition-colors ${
                          hasActiveChild || isFlyoutOpen
                            ? "text-pink-300"
                            : "text-pink-200/70 group-hover:text-pink-300"
                        }`}
                      />
                      <span className="truncate text-left text-sm font-semibold">
                        {item.title}
                      </span>
                    </span>

                    {isDesktop ? (
                      <HiChevronRight
                        size={18}
                        className={`shrink-0 transition-all duration-300 ${
                          isFlyoutOpen
                            ? "translate-x-0.5 text-pink-300"
                            : "text-pink-200/70 group-hover:translate-x-0.5"
                        }`}
                      />
                    ) : (
                      <HiChevronDown
                        size={18}
                        className={`shrink-0 text-pink-200/70 transition-transform duration-300 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </button>

                  {/* MOBILE ACCORDION (desktop par nahi dikhega) */}
                  {!isDesktop && (
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="ml-4 mt-1.5 space-y-1 overflow-hidden border-l border-pink-300/25 pl-3"
                        >
                          {item.children.map((child) => {
                            const active = isChildActive(pathname, child.href);
                            const ChildIcon = child.icon;

                            return (
                              <Link
                                key={child.href + child.title}
                                href={child.href}
                                onClick={() => setOpen(false)}
                                aria-current={active ? "page" : undefined}
                                className={`
                                  flex min-w-0 items-center gap-2 rounded-lg
                                  px-3 py-2.5 text-sm transition-all duration-200
                                  focus:outline-none focus:ring-2 focus:ring-pink-300/50
                                  ${
                                    active
                                      ? "translate-x-0.5 bg-gradient-to-r from-pink-300 to-rose-400 font-bold text-[#3e2218] shadow-lg shadow-pink-500/30"
                                      : "text-pink-100/80 hover:translate-x-0.5 hover:bg-pink-300/10 hover:text-pink-50"
                                  }
                                `}
                              >
                                {ChildIcon && (
                                  <ChildIcon size={16} className="shrink-0" />
                                )}
                                <span className="min-w-0 truncate">
                                  {child.title}
                                </span>
                              </Link>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              );
            }

            /* ---------- Simple link ---------- */
            const active = isChildActive(pathname, item.href);

            return (
              <Link
                key={item.title}
                href={item.href}
                onClick={() => setOpen(false)}
                onMouseEnter={() => isDesktop && setFlyout(null)}
                aria-current={active ? "page" : undefined}
                className={`
                  mb-1.5 flex items-center gap-3 rounded-xl px-3.5 py-3
                  transition-colors duration-200
                  focus:outline-none focus:ring-2 focus:ring-pink-300/50
                  ${
                    active
                      ? "bg-gradient-to-r from-pink-300 to-rose-400 font-bold text-[#3e2218] shadow-lg shadow-pink-500/30"
                      : "text-pink-100/80 hover:bg-pink-300/10 hover:text-pink-50"
                  }
                `}
              >
                <Icon size={21} className="shrink-0" />
                <span className="truncate text-sm font-semibold">
                  {item.title}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* LOGOUT */}
        <div className="relative shrink-0 border-t border-pink-200/10 bg-[#22110b]/70 p-4 backdrop-blur">
          <button
            type="button"
            onClick={() => {
              if (typeof onLogout === "function") onLogout();
              else console.warn("Please connect the existing logout function.");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-pink-300/40 bg-pink-400/15 py-3 font-semibold text-pink-100 transition hover:border-transparent hover:bg-gradient-to-r hover:from-pink-400 hover:to-rose-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-pink-300/60"
          >
            <HiOutlineArrowLeftOnRectangle size={22} />
            Logout
          </button>
        </div>
      </aside>

      {/* ============ DESKTOP RIGHT-SIDE FLYOUT ============ */}
      <AnimatePresence>
        {isDesktop && flyout && activeFlyoutItem && (
          <motion.div
            key={flyout.title}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ top: flyout.top }}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            className="fixed left-72 z-[60] hidden pl-2 lg:block"
          >
            <div
              role="menu"
              aria-label={`${activeFlyoutItem.title} submenu`}
              className="relative flex max-h-[calc(100dvh-24px)] w-64 flex-col overflow-hidden rounded-2xl border border-pink-300/20 bg-gradient-to-b from-[#4a2b1f]/95 to-[#2a150e]/95 shadow-2xl shadow-black/50 ring-1 ring-black/20 backdrop-blur-xl"
            >
              {/* glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-pink-500/20 blur-3xl"
              />

              {/* Header */}
              <div className="relative flex shrink-0 items-center gap-2.5 border-b border-pink-200/10 px-4 py-3.5">
                {(() => {
                  const HeadIcon = activeFlyoutItem.icon;
                  return (
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-pink-400 to-rose-500 text-white shadow-md shadow-pink-500/30">
                      <HeadIcon size={18} />
                    </span>
                  );
                })()}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-pink-50">
                    {activeFlyoutItem.title}
                  </p>
                  <p className="text-[11px] text-pink-200/60">
                    {activeFlyoutItem.children.length} options
                  </p>
                </div>
              </div>

              {/* Items */}
              <div className="relative min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2 [scrollbar-width:thin] [scrollbar-color:rgba(244,114,182,0.4)_transparent]">
                {activeFlyoutItem.children.map((child, i) => {
                  const active = isChildActive(pathname, child.href);
                  const ChildIcon = child.icon;

                  return (
                    <motion.div
                      key={child.href + child.title}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.02, duration: 0.15 }}
                    >
                      <Link
                        href={child.href}
                        role="menuitem"
                        onClick={() => setFlyout(null)}
                        aria-current={active ? "page" : undefined}
                        className={`
                          group flex min-w-0 items-center gap-2.5 rounded-lg
                          px-3 py-2.5 text-sm transition-all duration-200
                          focus:outline-none focus:ring-2 focus:ring-pink-300/50
                          ${
                            active
                              ? "bg-gradient-to-r from-pink-300 to-rose-400 font-bold text-[#3e2218] shadow-lg shadow-pink-500/30"
                              : "text-pink-100/85 hover:bg-pink-300/10 hover:text-pink-50"
                          }
                        `}
                      >
                        {ChildIcon ? (
                          <ChildIcon size={16} className="shrink-0" />
                        ) : (
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full transition-all ${
                              active
                                ? "bg-[#3e2218]"
                                : "bg-pink-300/40 group-hover:scale-125 group-hover:bg-pink-300"
                            }`}
                          />
                        )}
                        <span className="min-w-0 flex-1 truncate">
                          {child.title}
                        </span>
                        {!active && (
                          <HiChevronRight
                            size={14}
                            className="shrink-0 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-70"
                          />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}