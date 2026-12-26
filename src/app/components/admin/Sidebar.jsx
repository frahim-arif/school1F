"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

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
  HiOutlineMagnifyingGlass,
  HiChevronDown,
  HiChevronRight,
  HiOutlineDocumentText,
  HiOutlineChartBar,
  HiOutlineDocumentCheck,
} from "react-icons/hi2";

// Logo is stored at: src/images/logo.png
import logo from "@/images/logo.png";

/* ------------------------------------------------------------------ */
/*  MENU DATA                                                          */
/* ------------------------------------------------------------------ */
const menuItems = [
  { title: "Dashboard", icon: HiOutlineHome, href: "/admin/dashboard" },

  {
    title: "Front Office",
    icon: HiOutlineBuildingLibrary,
    children: [
      { title: "Dashboard", href: "/admin/front-office" },
      { title: "Admission Enquiry", href: "/admin/front-office/admission-enquiry" },
      { title: "Visitor Book", href: "/admin/front-office/visitors" },
      { title: "Phone Call Log", href: "/admin/front-office/calls" },
      { title: "Postal / Dispatch Records", href: "/admin/front-office/postal-records" },
      { title: "Complaints", href: "/admin/front-office/complaints" },
      { title: "Front Office Settings", href: "/admin/front-office/settings" },
    ],
  },
  {
    title: "Students",
    icon: HiOutlineUsers,
    children: [
      { title: "Dashboard", href: "/admin/students" },
      { title: "All Students", href: "/admin/students" },
      { title: "Add Student", href: "/admin/students/create" },
      { title: "Student Details", href: "/admin/students/details" },
      { title: "Student Categories", href: "/admin/students/categories" },
      { title: "Student House / Groups", href: "/admin/students/houses" },
      { title: "Promotion", href: "/admin/students/promotion" },
      { title: "Student ID Cards", href: "/admin/students/id-cards" },
      { title: "Student Attendance", href: "/admin/attendance/student" },
      { title: "Student Reports", href: "/admin/students/reports" },
    ],
  },
  {
    title: "Academics",
    icon: HiOutlineAcademicCap,
    children: [
      { title: "Academic Overview", href: "/admin/academic-setup" },
      { title: "Classes", href: "/admin/academic-setup/classes", icon: HiOutlineRectangleStack },
      { title: "Sections", href: "/admin/academic-setup/sections", icon: HiOutlineUserGroup },
      { title: "Subjects", href: "/admin/academic-setup/subjects", icon: HiOutlineBookOpen },
      { title: "Class–Subject Assignment", href: "/admin/academic-setup/class-subjects", icon: HiOutlineBookOpen },
      { title: "Timetable", href: "/admin/academic-setup/timetable" },
      { title: "Class Timetable", href: "/admin/academic-setup/class-timetable" },
      { title: "Teacher Timetable", href: "/admin/academic-setup/teacher-timetable" },
      { title: "Academic Calendar", href: "/admin/academic-setup/calendar" },
      { title: "Syllabus", href: "/admin/academic-setup/syllabus" },
      { title: "Academic Settings", href: "/admin/academic-setup/settings" },
    ],
  },
  {
    title: "Attendance",
    icon: HiOutlineClipboardDocumentList,
    children: [
      { title: "Dashboard", href: "/admin/attendance" },
      { title: "Take Attendance", href: "/admin/attendance/take" },
      { title: "Today", href: "/admin/attendance/today" },
      { title: "Student Attendance", href: "/admin/attendance/student" },
      { title: "Teacher Attendance", href: "/admin/attendance/teacher" },
      { title: "Staff Attendance", href: "/admin/attendance/staff" },
      { title: "Attendance History", href: "/admin/attendance/history" },
      { title: "Leave Management", href: "/admin/attendance/leave" },
      { title: "Holidays", href: "/admin/attendance/holidays" },
      { title: "Biometric Attendance", href: "/admin/attendance/biometric" },
      { title: "Attendance Reports", href: "/admin/attendance/reports" },
      { title: "Attendance Settings", href: "/admin/attendance/settings" },
    ],
  },
  {
  title: "Finance",
  icon: HiOutlineCurrencyDollar,
  children: [
    { title: "Finance Dashboard", href: "/admin/finance" },

    // Fee Management
    { title: "Fee Structure", href: "/admin/finance/structure" },
    { title: "Collect Fees", href: "/admin/finance/collect" },
    { title: "Fee Discounts", href: "/admin/finance/discount" },
    { title: "Fee Fine", href: "/admin/finance/fine" },
    { title: "Scholarship", href: "/admin/finance/scholarship" },
    { title: "Fee Categories", href: "/admin/finance/categories" },
    { title: "Fee Due / Defaulters", href: "/admin/finance/pending" },
    { title: "Fee History", href: "/admin/finance/history" },
    { title: "Payment History", href: "/admin/finance/payment-history" },
    { title: "Receipts", href: "/admin/finance/receipt" },
    { title: "Payment Transactions", href: "/admin/finance/transactions" },

    // General Finance
    { title: "Income", href: "/admin/finance/income" },
    { title: "Expenses", href: "/admin/finance/expenses" },
    { title: "Ledger", href: "/admin/finance/ledger" },
    { title: "Financial Reports", href: "/admin/finance/reports" },
    { title: "Finance Settings", href: "/admin/finance/settings" },
  ],
},
  {
    title: "Human Resource",
    icon: HiOutlineUserGroup,
    children: [
      { title: "HR Dashboard", href: "/admin/hr" },
      { title: "All Teachers", href: "/admin/teachers" },
      { title: "Add Teacher", href: "/admin/teachers/create" },
      { title: "Departments", href: "/admin/teachers/departments" },
      { title: "All Staff", href: "/admin/staff" },
      { title: "Add Staff", href: "/admin/staff/create" },
      { title: "Staff Attendance", href: "/admin/staff/attendance" },
      { title: "Leave Applications", href: "/admin/hr/leaves" },
      { title: "Staff ID Cards", href: "/admin/certificates/staff-id-cards" },
      { title: "HR Reports", href: "/admin/hr/reports" },
      { title: "HR Settings", href: "/admin/hr/settings" },
    ],
  },
  {
    title: "Payroll",
    icon: HiOutlineCurrencyDollar,
    children: [
      { title: "Payroll Dashboard", href: "/admin/payroll" },
      { title: "Salary Structure", href: "/admin/payroll/structure" },
      { title: "Generate Salary", href: "/admin/payroll/generate" },
      { title: "Salary Payments", href: "/admin/payroll/payments" },
      { title: "Salary Slips", href: "/admin/payroll/slips" },
      { title: "Deductions & Allowances", href: "/admin/payroll/deductions" },
      { title: "Payroll Reports", href: "/admin/payroll/reports" },
      { title: "Payroll Settings", href: "/admin/payroll/settings" },
    ],
  },
  {
    title: "Examinations",
    icon: HiOutlineAcademicCap,
    children: [
      { title: "Exam Dashboard", href: "/admin/exams" },
      { title: "Create Exam", href: "/admin/exams/create" },
      { title: "Exam List", href: "/admin/exams/list" },
      { title: "Exam Schedule", href: "/admin/exams/schedule" },
      { title: "Marks Entry", href: "/admin/exams/marks" },
      { title: "Results", href: "/admin/exams/results" },
      { title: "Marksheets", href: "/admin/exams/marksheets" },
      { title: "Marksheet Templates", href: "/admin/exams/marksheet-templates" },
      { title: "Admit Cards", href: "/admin/exams/admit-cards" },
      { title: "Admit Card Templates", href: "/admin/exams/admit-card-templates" },
      { title: "Grade Settings", href: "/admin/exams/grades" },
      { title: "Grade System", href: "/admin/exams/gradin" },
      { title: "Exam Reports", href: "/admin/exams/reports" },
      { title: "Exam Settings", href: "/admin/exams/settings" },
    ],
  },
  {
    title: "Communication",
    icon: HiOutlineBell,
    children: [
      { title: "Notice Dashboard", href: "/admin/notices" },
      { title: "All Notices", href: "/admin/notices" },
      { title: "Create Notice", href: "/admin/notices/create" },
      { title: "Notice Settings", href: "/admin/notices/settings" },
      { title: "Events & Calendar", href: "/admin/communication/events" },
      { title: "SMS / Notifications", href: "/admin/communication/notifications" },
      { title: "Email Messages", href: "/admin/communication/email" },
      { title: "Message Templates", href: "/admin/communication/templates" },
      { title: "Communication Reports", href: "/admin/communication/reports" },
    ],
  },
  {
    title: "Transportation",
    icon: HiOutlineRectangleStack,
    children: [
      { title: "Transport Dashboard", href: "/admin/transportation" },
      { title: "Routes", href: "/admin/transportation/routes" },
      { title: "Vehicles", href: "/admin/transportation/vehicles" },
      { title: "Drivers & Attendants", href: "/admin/transportation/staff" },
      { title: "Assign Students", href: "/admin/transportation/assignments" },
      { title: "Transport Fees", href: "/admin/transportation/fees" },
      { title: "Fuel & Maintenance", href: "/admin/transportation/maintenance" },
      { title: "Transport Reports", href: "/admin/transportation/reports" },
      { title: "Transport Settings", href: "/admin/transportation/settings" },
    ],
  },
  {
    title: "Certificates",
    icon: HiOutlineDocumentCheck,
    children: [
      { title: "Certificate Dashboard", href: "/admin/certificates" },
      { title: "Create Certificate", href: "/admin/certificates/create" },
      { title: "Issued Certificates", href: "/admin/certificates/issued" },
      { title: "Student ID Cards", href: "/admin/students/id-cards" },
      { title: "Staff ID Cards", href: "/admin/certificates/staff-id-cards" },
      { title: "Certificate Templates", href: "/admin/certificates/templates" },
      { title: "Certificate Settings", href: "/admin/certificates/settings" },
    ],
  },
  {
    title: "Hostels",
    icon: HiOutlineBuildingLibrary,
    children: [
      { title: "Hostel Dashboard", href: "/admin/hostels" },
      { title: "Hostel List", href: "/admin/hostels/list" },
      { title: "Rooms", href: "/admin/hostels/rooms" },
      { title: "Room Allocation", href: "/admin/hostels/allocation" },
      { title: "Hostel Attendance", href: "/admin/hostels/attendance" },
      { title: "Hostel Fees", href: "/admin/hostels/fees" },
      { title: "Visitors & Complaints", href: "/admin/hostels/visitors" },
      { title: "Hostel Reports", href: "/admin/hostels/reports" },
      { title: "Hostel Settings", href: "/admin/hostels/settings" },
    ],
  },
  {
    title: "Online Admission",
    icon: HiOutlineDocumentText,
    children: [
      { title: "Admission Dashboard", href: "/admin/online-admission" },
      { title: "Admission Applications", href: "/admin/online-admission/applications" },
      { title: "Review Applications", href: "/admin/online-admission/review" },
      { title: "Approved Applications", href: "/admin/online-admission/approved" },
      { title: "Rejected Applications", href: "/admin/online-admission/rejected" },
      { title: "Admission Form Settings", href: "/admin/online-admission/settings" },
      { title: "Admission Reports", href: "/admin/online-admission/reports" },
    ],
  },
  {
    title: "Library",
    icon: HiOutlineBuildingLibrary,
    children: [
      { title: "Library Dashboard", href: "/admin/library" },
      { title: "Books", href: "/admin/library/books" },
      { title: "Add Book", href: "/admin/library/create" },
      { title: "Issue Books", href: "/admin/library/issue" },
      { title: "Return Books", href: "/admin/library/return" },
      { title: "Overdue Books", href: "/admin/library/overdue" },
      { title: "Members", href: "/admin/library/members" },
      { title: "Library Reports", href: "/admin/library/reports" },
      { title: "Library Settings", href: "/admin/library/settings" },
    ],
  },
  {
    title: "Homework",
    icon: HiOutlineBookOpen,
    children: [
      { title: "Homework Dashboard", href: "/admin/homework" },
      { title: "Create Homework", href: "/admin/homework/create", icon: HiOutlineDocumentText },
      { title: "All Homework", href: "/admin/homework/all" },
      { title: "Submitted Homework", href: "/admin/homework/submitted", icon: HiOutlineDocumentCheck },
      { title: "Homework Reports", href: "/admin/homework/reports", icon: HiOutlineChartBar },
      { title: "Homework Settings", href: "/admin/homework/settings", icon: HiOutlineCog6Tooth },
    ],
  },
  {
    title: "Gallery",
    icon: HiOutlinePhoto,
    children: [
      { title: "Gallery Dashboard", href: "/admin/gallery" },
      { title: "All Photos & Videos", href: "/admin/gallery/photos" },
      { title: "Add Gallery Item", href: "/admin/gallery/create" },
      { title: "Albums", href: "/admin/gallery/albums" },
      { title: "Gallery Settings", href: "/admin/gallery/settings" },
    ],
  },
  {
    title: "Settings",
    icon: HiOutlineCog6Tooth,
    children: [
      { title: "General Settings", href: "/admin/settings" },
      { title: "School Profile", href: "/admin/settings/profile" },
      { title: "Academic Settings", href: "/admin/settings/academic" },
      { title: "Users & Roles", href: "/admin/settings/roles" },
      { title: "Permissions", href: "/admin/settings/permissions" },
      { title: "Notifications", href: "/admin/settings/notifications" },
      { title: "Backup & Restore", href: "/admin/settings/backup" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

// Pages that should only match exactly (not their sub-routes).
const EXACT_MATCH_ROUTES = new Set([
  "/admin/attendance",
  "/admin/homework",
  "/admin/dashboard",
  "/admin/academic-setup",
]);

// Show a search box inside the flyout when a menu has more than this many items.
const SEARCH_THRESHOLD = 8;

function isChildActive(pathname, href) {
  if (!pathname || !href) return false;
  if (EXACT_MATCH_ROUTES.has(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Returns the index of the single best-matching child (longest href wins),
 * so only ONE item is highlighted even when two children share a route
 * (e.g. "Dashboard" and "All Students" both point to /admin/students).
 */
function getActiveChildIndex(pathname, children) {
  let best = -1;
  let bestLen = -1;
  children.forEach((child, index) => {
    if (isChildActive(pathname, child.href) && child.href.length > bestLen) {
      best = index;
      bestLen = child.href.length;
    }
  });
  return best;
}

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

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */
export default function Sidebar({ onLogout }) {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false); // mobile drawer
  const [expanded, setExpanded] = useState({}); // mobile accordion
  const [flyout, setFlyout] = useState(null); // { title, center }
  const [pos, setPos] = useState({ top: 12, arrowTop: 40 });
  const [query, setQuery] = useState("");

  const closeTimer = useRef(null);
  const panelRef = useRef(null);
  const triggerRefs = useRef({});
  const focusFirstRef = useRef(false);

  // Active child index for every menu (computed once per route change).
  const activeIndexByMenu = useMemo(() => {
    const map = {};
    menuItems.forEach((menu) => {
      if (menu.children) {
        map[menu.title] = getActiveChildIndex(pathname, menu.children);
      }
    });
    return map;
  }, [pathname]);

  /* ---------- Mobile: auto-expand the section of the current page ---------- */
  useEffect(() => {
    const activeMenus = {};
    Object.entries(activeIndexByMenu).forEach(([title, index]) => {
      if (index >= 0) activeMenus[title] = true;
    });
    setExpanded((prev) => ({ ...prev, ...activeMenus }));
  }, [activeIndexByMenu]);

  /* ---------- Close everything on route change ---------- */
  useEffect(() => {
    setOpen(false);
    setFlyout(null);
  }, [pathname]);

  /* ---------- Mobile: lock body scroll + Escape ---------- */
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* ---------- Flyout: Escape (focus returns to the menu button) ---------- */
  useEffect(() => {
    if (!flyout) return;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      triggerRefs.current[flyout.title]?.focus();
      setFlyout(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flyout]);

  /* ---------- Flyout: close on window resize ---------- */
  useEffect(() => {
    if (!flyout) return;
    const onResize = () => setFlyout(null);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [flyout]);

  /* ---------- Leaving desktop layout closes the flyout ---------- */
  useEffect(() => {
    if (!isDesktop) setFlyout(null);
  }, [isDesktop]);

  /* ---------- Reset search whenever a different menu opens ---------- */
  useEffect(() => {
    setQuery("");
  }, [flyout?.title]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  /* ---------- Position the flyout so it never leaves the screen ---------- */
  useLayoutEffect(() => {
    if (!flyout || !panelRef.current) return;

    const height = panelRef.current.offsetHeight;
    const maxTop = Math.max(12, window.innerHeight - height - 12);
    const top = Math.min(Math.max(12, flyout.center - 30), maxTop);
    const arrowTop = Math.min(Math.max(flyout.center - top, 26), height - 26);

    setPos({ top, arrowTop });
  }, [flyout, query]);

  /* ---------- Keyboard-opened flyout: focus first item ---------- */
  useEffect(() => {
    if (flyout && focusFirstRef.current) {
      focusFirstRef.current = false;
      const first = panelRef.current?.querySelector("[data-nav]");
      first?.focus();
    }
  }, [flyout]);

  const toggleAccordion = (title) =>
    setExpanded((prev) => ({ ...prev, [title]: !prev[title] }));

  const cancelClose = useCallback(() => clearTimeout(closeTimer.current), []);

  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setFlyout(null), 180);
  }, []);

  const openFlyout = useCallback(
    (item, element) => {
      cancelClose();
      const rect = element.getBoundingClientRect();
      setFlyout({ title: item.title, center: rect.top + rect.height / 2 });
    },
    [cancelClose]
  );

  /* ---------- Arrow-key navigation inside the flyout ---------- */
  const onPanelKeyDown = (event) => {
    const items = Array.from(
      panelRef.current?.querySelectorAll("[data-nav]") ?? []
    );
    if (!items.length) return;

    const current = items.indexOf(document.activeElement);
    const isTyping = event.target.tagName === "INPUT";

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(current + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(current - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home" && !isTyping) {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End" && !isTyping) {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "ArrowLeft" && !isTyping) {
      event.preventDefault();
      triggerRefs.current[flyout?.title]?.focus();
      setFlyout(null);
    }
  };

  const activeFlyoutItem = flyout
    ? menuItems.find((menu) => menu.title === flyout.title)
    : null;

  const flyoutActiveIndex = activeFlyoutItem
    ? activeIndexByMenu[activeFlyoutItem.title]
    : -1;

  const showSearch =
    !!activeFlyoutItem && activeFlyoutItem.children.length > SEARCH_THRESHOLD;

  const visibleChildren = useMemo(() => {
    if (!activeFlyoutItem) return [];
    const term = query.trim().toLowerCase();
    return activeFlyoutItem.children
      .map((child, index) => ({ child, index }))
      .filter(({ child }) => !term || child.title.toLowerCase().includes(term));
  }, [activeFlyoutItem, query]);

  const transition = reduceMotion ? { duration: 0 } : { duration: 0.16, ease: "easeOut" };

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

      {/* DESKTOP: transparent layer so a click outside closes the flyout */}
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

            /* ---------- Parent with children ---------- */
            if (item.children) {
              const hasActiveChild = activeIndexByMenu[item.title] >= 0;
              const isFlyoutOpen = isDesktop && flyout?.title === item.title;
              const isExpanded = isDesktop
                ? isFlyoutOpen
                : !!expanded[item.title];

              return (
                <div key={item.title} className="mb-1.5">
                  <button
                    type="button"
                    ref={(el) => {
                      triggerRefs.current[item.title] = el;
                    }}
                    onClick={(event) => {
                      if (!isDesktop) return toggleAccordion(item.title);
                      if (isFlyoutOpen) return setFlyout(null);
                      // detail === 0 means opened with the keyboard
                      focusFirstRef.current = event.detail === 0;
                      openFlyout(item, event.currentTarget);
                    }}
                    onKeyDown={(event) => {
                      if (isDesktop && event.key === "ArrowRight") {
                        event.preventDefault();
                        focusFirstRef.current = true;
                        openFlyout(item, event.currentTarget);
                      }
                    }}
                    onMouseEnter={(event) =>
                      isDesktop && openFlyout(item, event.currentTarget)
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
                        className={`shrink-0 transition-all duration-200 ${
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

                  {/* MOBILE ACCORDION (not rendered on desktop) */}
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
                          {item.children.map((child, index) => {
                            const active =
                              index === activeIndexByMenu[item.title];
                            const ChildIcon = child.icon;

                            return (
                              <Link
                                key={`${child.href}-${child.title}`}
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
              if (typeof onLogout === "function") {
                onLogout();
              } else {
                // Connect your existing logout function here.
                console.warn("Please connect the existing logout function.");
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-pink-300/40 bg-pink-400/15 py-3 font-semibold text-pink-100 transition hover:border-transparent hover:bg-gradient-to-r hover:from-pink-400 hover:to-rose-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-pink-300/60"
          >
            <HiOutlineArrowLeftOnRectangle size={22} />
            Logout
          </button>
        </div>
      </aside>

      {/* ================= DESKTOP RIGHT-SIDE FLYOUT ================= */}
      {/* left-72 = sidebar width (w-72). Change both together. */}
      <AnimatePresence>
        {isDesktop && flyout && activeFlyoutItem && (
          <motion.div
            key={flyout.title}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={transition}
            style={{ top: pos.top }}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            onKeyDown={onPanelKeyDown}
            className="fixed left-72 z-[60] hidden pl-3 lg:block"
          >
            <div ref={panelRef} className="relative w-72">
              {/* Pointer arrow: lines up with the menu button you are on */}
              <span
                aria-hidden="true"
                style={{ top: pos.arrowTop }}
                className="absolute -left-[6px] z-10 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-pink-300/25 bg-[#3a2016]"
              />

              <div
                role="menu"
                aria-label={`${activeFlyoutItem.title} submenu`}
                className="relative flex max-h-[calc(100dvh-24px)] flex-col overflow-hidden rounded-2xl border border-pink-300/25 bg-[#3a2016] shadow-2xl shadow-black/50 ring-1 ring-black/20"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-pink-500/20 blur-3xl"
                />

                {/* Header */}
                <div className="relative flex shrink-0 items-center gap-3 border-b border-pink-200/10 px-4 py-3.5">
                  {(() => {
                    const HeadIcon = activeFlyoutItem.icon;
                    return (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 text-white shadow-md shadow-pink-500/30">
                        <HeadIcon size={19} />
                      </span>
                    );
                  })()}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-pink-50">
                      {activeFlyoutItem.title}
                    </p>
                    <p className="text-xs text-pink-200/60">
                      {activeFlyoutItem.children.length} pages
                    </p>
                  </div>
                </div>

                {/* Search (only for long menus) */}
                {showSearch && (
                  <div className="relative shrink-0 border-b border-pink-200/10 px-3 py-2.5">
                    <HiOutlineMagnifyingGlass
                      size={16}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-pink-200/50"
                    />
                    <input
                      data-nav
                      type="text"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder={`Search in ${activeFlyoutItem.title}`}
                      aria-label={`Search in ${activeFlyoutItem.title}`}
                      className="w-full rounded-lg border border-pink-300/15 bg-black/20 py-2 pl-9 pr-3 text-sm text-pink-50 placeholder:text-pink-200/40 focus:border-pink-300/50 focus:outline-none focus:ring-2 focus:ring-pink-300/30"
                    />
                  </div>
                )}

                {/* Items */}
                <div className="relative min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2 [scrollbar-width:thin] [scrollbar-color:rgba(244,114,182,0.4)_transparent]">
                  {visibleChildren.length === 0 && (
                    <p className="px-3 py-6 text-center text-sm text-pink-200/60">
                      No pages match “{query.trim()}”.
                    </p>
                  )}

                  {visibleChildren.map(({ child, index }) => {
                    const active = index === flyoutActiveIndex;
                    const ChildIcon = child.icon;

                    return (
                      <Link
                        key={`${child.href}-${child.title}`}
                        href={child.href}
                        data-nav
                        role="menuitem"
                        onClick={() => setFlyout(null)}
                        aria-current={active ? "page" : undefined}
                        className={`
                          group relative flex min-w-0 items-center gap-2.5 rounded-lg
                          px-3 py-2.5 text-sm transition-colors duration-150
                          focus:outline-none focus:ring-2 focus:ring-pink-300/50
                          ${
                            active
                              ? "bg-pink-300/15 font-semibold text-pink-50"
                              : "text-pink-100/80 hover:bg-pink-300/10 hover:text-pink-50 focus:bg-pink-300/10"
                          }
                        `}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-pink-300 to-rose-500"
                          />
                        )}

                        {ChildIcon ? (
                          <ChildIcon
                            size={16}
                            className={`shrink-0 ${
                              active ? "text-pink-300" : "text-pink-200/60 group-hover:text-pink-300"
                            }`}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                              active
                                ? "bg-pink-300"
                                : "bg-pink-300/30 group-hover:bg-pink-300"
                            }`}
                          />
                        )}

                        <span className="min-w-0 flex-1 truncate">
                          {child.title}
                        </span>

                        <HiChevronRight
                          size={14}
                          aria-hidden="true"
                          className="shrink-0 -translate-x-1 text-pink-200 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-60 group-focus:translate-x-0 group-focus:opacity-60"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}