"use client";

import Link from "next/link";
import {
  HiOutlineCurrencyDollar, HiOutlineUsers, HiOutlineDocumentText,
  HiOutlineCheckCircle, HiOutlineClock, HiOutlineChartBar, HiOutlineArrowRight,
} from "react-icons/hi2";

// Monthly kaam, kram se
const mainSteps = [
  {
    title: "Salary Structure",
    description: "Staff ki basic salary, allowances aur deductions manage karein.",
    href: "/admin/payroll/structure",
    icon: HiOutlineCurrencyDollar,
  },
  {
    title: "Generate Salary",
    description: "Selected month ke liye staff ki salary generate karein.",
    href: "/admin/payroll/generate",
    icon: HiOutlineDocumentText,
  },
  {
    title: "Salary Payments",
    description: "Paid aur pending salary payments manage karein.",
    href: "/admin/payroll/payments",
    icon: HiOutlineCheckCircle,
  },
];

const otherModules = [
  {
    title: "Salary Slips",
    description: "Staff ki monthly salary slips dekhein.",
    href: "/admin/payroll/slips",
    icon: HiOutlineDocumentText,
  },
  {
    title: "Deductions & Allowances",
    description: "Salary deductions aur additional allowances dekhein.",
    href: "/admin/payroll/deductions",
    icon: HiOutlineUsers,
  },
  {
    title: "Payroll Reports",
    description: "Monthly aur yearly payroll reports dekhein.",
    href: "/admin/payroll/reports",
    icon: HiOutlineChartBar,
  },
  {
    title: "Payroll Settings",
    description: "Payroll ke default settings configure karein.",
    href: "/admin/payroll/settings",
    icon: HiOutlineClock,
  },
];

export default function PayrollDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-100/70 p-4 text-[13px] text-slate-700 sm:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4">
          <h1 className="font-serif text-xl font-bold text-white">Payroll Dashboard</h1>
          <p className="text-xs text-teal-100">
            Manage staff salaries, salary structures, payments and payroll reports from one place.
          </p>
        </div>

        <h2 className="font-serif text-base font-bold text-teal-950">Monthly salary ke 3 steps</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {mainSteps.map(({ title, description, href, icon: Icon }, index) => (
            <Link key={href} href={href}
              className="group rounded-xl bg-white p-4 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-2 hover:ring-teal-600">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-lg bg-teal-50 p-2 text-teal-700">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                  Step {index + 1}
                </span>
              </div>
              <h3 className="font-serif text-base font-bold text-teal-950">{title}</h3>
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            </Link>
          ))}
        </div>

        <h2 className="pt-2 font-serif text-base font-bold text-teal-950">More</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {otherModules.map(({ title, description, href, icon: Icon }) => (
            <Link key={href} href={href}
              className="group flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200 transition hover:ring-2 hover:ring-teal-600">
              <span className="rounded-lg bg-slate-100 p-2 text-teal-800">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900">{title}</span>
                <span className="block text-xs text-slate-500">{description}</span>
              </span>
              <HiOutlineArrowRight className="h-4 w-4 shrink-0 text-teal-700 transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}