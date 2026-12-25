"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Save, RefreshCw, AlertCircle, LoaderCircle } from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
  ? `${API_BASE}/teacher-attendance`
  : `${API_BASE}/api/teacher-attendance`;

const STATUSES = ["Present", "Absent", "Late", "Half Day", "Leave"];

const statusStyles = {
  Present: "border-emerald-300 bg-emerald-50 text-emerald-800",
  Absent: "border-rose-300 bg-rose-50 text-rose-800",
  Late: "border-amber-300 bg-amber-50 text-amber-800",
  "Half Day": "border-sky-300 bg-sky-50 text-sky-800",
  Leave: "border-indigo-300 bg-indigo-50 text-indigo-800",
};

const fieldClass =
  "rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[13px] text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function formatDate(date) {
  if (!date) return "-";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TeacherAttendancePage() {
  const [search, setSearch] = useState("");
  const [date, setDate] = useState(getToday());
  const [teachers, setTeachers] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [summary, setSummary] = useState({
    total: 0, present: 0, absent: 0, late: 0, halfDay: 0, leave: 0, notMarked: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [message, setMessage] = useState("");

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}?date=${encodeURIComponent(date)}`, { cache: "no-store" });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Attendance load nahi ho saki.");
      }

      const list = Array.isArray(data.teachers) ? data.teachers : [];
      setTeachers(list);
      setSummary(
        data.summary || {
          total: list.length, present: 0, absent: 0, late: 0,
          halfDay: 0, leave: 0, notMarked: list.length,
        }
      );

      const nextDrafts = {};
      list.forEach((teacher) => {
        const attendance = teacher.attendance;
        nextDrafts[teacher._id] = {
          status: attendance?.status || "Present",
          checkIn: attendance?.checkIn || "",
          checkOut: attendance?.checkOut || "",
          remarks: attendance?.remarks || "",
        };
      });
      setDrafts(nextDrafts);
    } catch (err) {
      setError(err.message || "Backend se connection nahi ho raha. Server aur API URL check karein.");
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  function updateDraft(teacherId, field, value) {
    setDrafts((previous) => ({
      ...previous,
      [teacherId]: { ...previous[teacherId], [field]: value },
    }));
  }

  async function saveAttendance(teacher) {
    const draft = drafts[teacher._id];
    if (!draft?.status) {
      setError("Attendance status select karein.");
      return;
    }

    setSavingId(teacher._id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherId: teacher._id,
          date,
          status: draft.status,
          checkIn: draft.checkIn,
          checkOut: draft.checkOut,
          remarks: draft.remarks,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Attendance save nahi hui.");
      }

      // pehle reload, phir message, warna reload message ko hata deta hai
      await loadAttendance();
      setMessage(`${teacher.name} ki attendance save ho gayi.`);
    } catch (err) {
      setError(err.message || "Attendance save karne mein error aaya.");
    } finally {
      setSavingId("");
    }
  }

  const filteredTeachers = teachers.filter((teacher) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return [teacher.name, teacher.employeeId, teacher.email].some((value) =>
      (value || "").toLowerCase().includes(query)
    );
  });

  const stats = [
    ["Total", summary.total ?? teachers.length, "text-slate-900"],
    ["Present", summary.present ?? 0, "text-emerald-700"],
    ["Absent", summary.absent ?? 0, "text-rose-700"],
    ["Late", summary.late ?? 0, "text-amber-700"],
    ["Half Day", summary.halfDay ?? 0, "text-sky-700"],
    ["Leave", summary.leave ?? 0, "text-indigo-700"],
    ["Not Marked", summary.notMarked ?? 0, "text-slate-500"],
  ];

  const emptyRow = (content) => (
    <tr>
      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">{content}</td>
    </tr>
  );

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Teacher Attendance</h1>
          <p className="text-xs text-teal-100">Manage and monitor teacher daily attendance</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Attendance date"
            className="rounded-lg bg-white px-3 py-2 font-semibold text-teal-950 outline-none focus:ring-2 focus:ring-amber-400" />
          <button type="button" onClick={loadAttendance} disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300 disabled:opacity-60">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-y-2 rounded-xl bg-white py-3 ring-1 ring-slate-200 lg:grid-cols-7">
        {stats.map(([label, value, color]) => (
          <div key={label} className="px-3 text-center">
            <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}
      {message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-semibold text-emerald-800">
          {message}
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-base font-bold text-teal-950">Teacher Attendance List</h2>
            <p className="text-xs text-slate-500">Date: {formatDate(date)}</p>
          </div>
          <div className="relative w-full md:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search name or employee ID..." value={search}
              onChange={(e) => setSearch(e.target.value)} className={`${fieldClass} w-full pl-9`} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {["Teacher", "Subject", "Check In", "Check Out", "Status", "Remarks", "Action"].map((h) => (
                  <th key={h} className="whitespace-nowrap px-3 py-2.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading
                ? emptyRow("Loading teachers...")
                : filteredTeachers.length === 0
                ? emptyRow(
                    teachers.length === 0
                      ? "Is date ke liye koi active teacher nahi mila."
                      : "Search se matching teacher nahi mila."
                  )
                : filteredTeachers.map((teacher) => {
                    const draft = drafts[teacher._id] || {};
                    const marked = teacher.attendance?.status;

                    return (
                      <tr key={teacher._id} className="hover:bg-teal-50/60">
                        <td className="px-3 py-2">
                          <p className="font-semibold text-slate-900">{teacher.name}</p>
                          <p className="text-[11px] text-slate-500">ID: {teacher.employeeId || "-"}</p>
                          <p className={`text-[11px] font-semibold ${marked ? "text-teal-700" : "text-amber-700"}`}>
                            {marked ? `Saved: ${marked}` : "Not Marked"}
                          </p>
                        </td>
                        <td className="px-3 py-2">
                          {Array.isArray(teacher.subjectIds) && teacher.subjectIds.length
                            ? teacher.subjectIds.map((s) => s.name).filter(Boolean).join(", ")
                            : "-"}
                        </td>
                        {[["checkIn", "Check in time"], ["checkOut", "Check out time"]].map(([key, label]) => (
                          <td key={key} className="px-3 py-2">
                            <input type="time" value={draft[key] || ""}
                              onChange={(e) => updateDraft(teacher._id, key, e.target.value)}
                              className={`${fieldClass} w-28`} aria-label={`${label} for ${teacher.name}`} />
                          </td>
                        ))}
                        <td className="px-3 py-2">
                          <select value={draft.status || "Present"}
                            onChange={(e) => updateDraft(teacher._id, "status", e.target.value)}
                            aria-label={`Attendance status for ${teacher.name}`}
                            className={`w-28 rounded-lg border px-2 py-1.5 font-semibold outline-none focus:ring-2 focus:ring-teal-600/30 ${
                              statusStyles[draft.status || "Present"]
                            }`}>
                            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input type="text" value={draft.remarks || ""}
                            onChange={(e) => updateDraft(teacher._id, "remarks", e.target.value)}
                            placeholder="Optional remarks" className={`${fieldClass} w-36`}
                            aria-label={`Remarks for ${teacher.name}`} />
                        </td>
                        <td className="px-3 py-2">
                          <button type="button" onClick={() => saveAttendance(teacher)}
                            disabled={savingId === teacher._id}
                            className="inline-flex items-center gap-1 rounded-md bg-teal-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60">
                            {savingId === teacher._id
                              ? <LoaderCircle size={13} className="animate-spin" />
                              : <Save size={13} />}
                            Save
                          </button>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}