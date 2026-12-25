"use client";

import Link from "next/link";
import { GraduationCap, Users, BookOpen, BookCheck, ArrowUpRight } from "lucide-react";

const modules = [
  {
    title: "Classes",
    description: "Create and manage school classes.",
    href: "/admin/academic-setup/classes",
    icon: GraduationCap,
    color: "bg-teal-50 text-teal-700",
  },
  {
    title: "Sections",
    description: "Manage sections class-wise, such as A, B and C.",
    href: "/admin/academic-setup/sections",
    icon: Users,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Subjects",
    description: "Create subjects and maintain subject codes.",
    href: "/admin/academic-setup/subjects",
    icon: BookOpen,
    color: "bg-amber-50 text-amber-700",
  },
  {
    title: "Class–Subject Assignment",
    description: "Assign subjects to the relevant classes.",
    href: "/admin/academic-setup/class-subjects",
    icon: BookCheck,
    color: "bg-indigo-50 text-indigo-700",
  },
];

export default function AcademicSetupPage() {
  return (
    <main className="min-h-screen bg-slate-100/70 p-4 text-[13px] text-slate-700 sm:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4">
          <h1 className="font-serif text-xl font-bold text-white">Academic Setup</h1>
          <p className="text-xs text-teal-100">
            Manage classes, sections, subjects and academic assignments.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map(({ title, description, href, icon: Icon, color }, index) => (
            <Link
              key={href}
              href={href}
              className="group rounded-xl bg-white p-4 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-2 hover:ring-teal-600"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className={`rounded-lg p-2 ${color}`}>
                  <Icon size={19} />
                </span>
                <ArrowUpRight size={16} className="text-slate-400 group-hover:text-teal-700" />
              </div>
              <h2 className="font-serif text-base font-bold text-teal-950">{title}</h2>
              <p className="mt-1 text-xs text-slate-500">{description}</p>
              <p className="mt-3 border-t border-slate-100 pt-2 text-[11px] font-semibold text-teal-700">
                Step {index + 1}
              </p>
            </Link>
          ))}
        </div>

        <div className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-600/25">
          <h2 className="font-semibold text-amber-900">How it works</h2>
          <p className="mt-1 text-xs leading-5 text-amber-900">
            First create classes, then add sections and subjects. After that, use
            Class–Subject Assignment to connect each subject to its class. Student
            registration, attendance and examinations can then use this academic
            information.
          </p>
        </div>
      </div>
    </main>
  );
}