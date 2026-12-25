"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus, Search, RefreshCw, FileText, Clock3,
  CheckCircle2, Award, Trash2, CalendarDays,
} from "lucide-react";
import { examRequest } from "@/lib/examApi";

const fieldClass =
  "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

const statusStyles = {
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
  Ongoing: "bg-sky-50 text-sky-700 ring-sky-600/25",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-600/25",
};

const showDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN") : "—";

export default function ExamsPage() {
  const [exams, setExams] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const [list, stats] = await Promise.all([
        examRequest(`/?${params.toString()}`),
        examRequest("/dashboard"),
      ]);

      setExams(list.exams || []);
      setDashboard(stats.dashboard || {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  async function deleteExam(id) {
    if (!window.confirm("Delete this exam, its schedules and results?")) return;

    try {
      await examRequest(`/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const cards = [
    ["Total Exams", dashboard.totalExams || 0, FileText, "bg-teal-50 text-teal-700"],
    ["Upcoming", dashboard.upcoming || 0, Clock3, "bg-amber-50 text-amber-700"],
    ["Completed", dashboard.completed || 0, CheckCircle2, "bg-emerald-50 text-emerald-700"],
    ["Published Results", dashboard.publishedResults || 0, Award, "bg-indigo-50 text-indigo-700"],
  ];

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Exams Management</h1>
          <p className="text-xs text-teal-100">Manage examinations, schedules and results</p>
        </div>

        <div className="flex gap-2">
          <button onClick={load}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <Link href="/admin/exams/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
            <Plus size={15} /> Create Exam
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([label, value, Icon, color]) => (
          <div key={label} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200">
            <span className={`rounded-lg p-2 ${color}`}><Icon size={17} /></span>
            <div>
              <p className="text-xl font-bold tabular-nums text-slate-900">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 md:flex-row md:items-center">
          <h2 className="font-serif text-base font-bold text-teal-950">Exam List</h2>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search exam..." className={`${fieldClass} w-full pl-9`} />
            </div>
            <select value={status} onChange={e => setStatus(e.target.value)} className={fieldClass}>
              <option value="">All statuses</option>
              <option>Upcoming</option>
              <option>Ongoing</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading exams...</p>
        ) : exams.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarDays className="mx-auto mb-2 text-teal-700/40" size={30} />
            <p className="font-semibold text-slate-800">No exams found</p>
            <p className="text-xs text-slate-500">Create your first exam to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  {["Exam Name", "Class", "Start Date", "End Date", "Status", "Actions"].map(x =>
                    <th key={x} className="px-4 py-2.5 font-semibold">{x}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {exams.map(exam => (
                  <tr key={exam._id} className="hover:bg-teal-50/60">
                    <td className="px-4 py-2">
                      <p className="font-semibold text-slate-900">{exam.name}</p>
                      <p className="text-[11px] text-slate-500">{exam.type}</p>
                    </td>
                    <td className="px-4 py-2">
                      {exam.classId?.name || "—"}
                      {exam.sectionId?.name ? ` / ${exam.sectionId.name}` : ""}
                    </td>
                    <td className="px-4 py-2 tabular-nums">{showDate(exam.startDate)}</td>
                    <td className="px-4 py-2 tabular-nums">{showDate(exam.endDate)}</td>
                    <td className="px-4 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                        statusStyles[exam.status] || "bg-amber-50 text-amber-800 ring-amber-600/25"
                      }`}>{exam.status}</span>
                    </td>
                    <td className="px-4 py-2">
                      <button onClick={() => deleteExam(exam._id)}
                        className="rounded-md bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-600 hover:text-white"
                        title="Delete exam" aria-label="Delete exam">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}