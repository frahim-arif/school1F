"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, Save, AlertCircle } from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");
const API_ROOT = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;

const STATUSES = ["Present", "Absent", "Late", "Half Day", "Leave"];

const statusStyles = {
  Present: "border-emerald-300 bg-emerald-50 text-emerald-800",
  Absent: "border-rose-300 bg-rose-50 text-rose-800",
  Late: "border-amber-300 bg-amber-50 text-amber-800",
  "Half Day": "border-sky-300 bg-sky-50 text-sky-800",
  Leave: "border-indigo-300 bg-indigo-50 text-indigo-800",
};

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

const getToday = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
};

export default function StudentAttendancePage() {
  const [date, setDate] = useState(getToday());
  const [students, setStudents] = useState([]);
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [search, setSearch] = useState("");
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadAttendance = useCallback(async () => {
    if (!date) return;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const params = new URLSearchParams({ date });
      if (className) params.set("className", className);
      if (section) params.set("section", section);

      const response = await fetch(`${API_ROOT}/attendance?${params.toString()}`, { cache: "no-store" });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Attendance load nahi hui.");
      }

      const list = Array.isArray(data.students) ? data.students : [];
      setStudents(list);

      const initial = {};
      list.forEach((student) => {
        const status = student.attendance?.status || "";
        const remarks = student.attendance?.remarks || "";
        initial[student._id] = { status, remarks, savedStatus: status, savedRemarks: remarks };
      });
      setAttendance(initial);
    } catch (err) {
      setStudents([]);
      setAttendance({});
      setError(err.message || "Attendance load karne mein error.");
    } finally {
      setLoading(false);
    }
  }, [date, className, section]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const classOptions = useMemo(
    () => [...new Set(students.map((s) => s.className).filter(Boolean))].sort(),
    [students]
  );

  const sectionOptions = useMemo(
    () => [
      ...new Set(
        students
          .filter((s) => !className || s.className === className)
          .map((s) => s.section)
          .filter(Boolean)
      ),
    ].sort(),
    [students, className]
  );

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      if (!query) return true;
      const name = `${student.firstName || ""} ${student.lastName || ""}`.toLowerCase();
      return (
        name.includes(query) ||
        String(student.admissionNo || "").toLowerCase().includes(query) ||
        String(student.rollNo || "").toLowerCase().includes(query)
      );
    });
  }, [students, search]);

  const counts = useMemo(() => {
    const result = { Present: 0, Absent: 0, Late: 0, "Half Day": 0, Leave: 0, Unmarked: 0 };
    students.forEach((student) => {
      const status = attendance[student._id]?.status;
      if (STATUSES.includes(status)) result[status]++;
      else result.Unmarked++;
    });
    return result;
  }, [students, attendance]);

  const updateAttendance = (studentId, field, value) => {
    setAttendance((previous) => ({
      ...previous,
      [studentId]: { ...previous[studentId], [field]: value },
    }));
  };

  const isChanged = (studentId) => {
    const item = attendance[studentId];
    return item && (item.status !== item.savedStatus || item.remarks !== item.savedRemarks);
  };

  const saveOne = async (student) => {
    const item = attendance[student._id];

    if (!item?.status || !STATUSES.includes(item.status)) {
      setError(`${student.firstName}: attendance status select karein.`);
      return false;
    }

    const response = await fetch(`${API_ROOT}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: student._id,
        date,
        status: item.status,
        remarks: item.remarks || "",
      }),
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Attendance save nahi hui.");
    }

    setAttendance((previous) => ({
      ...previous,
      [student._id]: {
        ...previous[student._id],
        savedStatus: previous[student._id].status,
        savedRemarks: previous[student._id].remarks,
      },
    }));
    return true;
  };

  const handleSaveOne = async (student) => {
    setError("");
    setMessage("");
    setSaving(true);

    try {
      // status khali ho to success message na dikhe
      if (await saveOne(student)) {
        setMessage(`${student.firstName} ki attendance save ho gayi.`);
      }
    } catch (err) {
      setError(err.message || "Save karne mein error.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAll = async () => {
    setError("");
    setMessage("");

    const changed = filteredStudents.filter((student) => isChanged(student._id));
    if (!changed.length) {
      setMessage("Koi changed attendance nahi hai.");
      return;
    }

    const invalid = changed.find((s) => !STATUSES.includes(attendance[s._id]?.status));
    if (invalid) {
      setError(`${invalid.firstName} ${invalid.lastName || ""} ka status select karein.`);
      return;
    }

    setSaving(true);

    try {
      const results = await Promise.allSettled(changed.map((student) => saveOne(student)));
      const failed = results.filter((result) => result.status === "rejected");

      if (failed.length) {
        throw new Error(
          `${changed.length - failed.length} records saved. ${failed.length} records failed: ${failed[0].reason?.message || "Unknown error"}`
        );
      }

      setMessage(`${changed.length} students ki attendance saved successfully.`);
    } catch (err) {
      setError(err.message || "Attendance save nahi hui.");
    } finally {
      setSaving(false);
    }
  };

  const changedCount = filteredStudents.filter((student) => isChanged(student._id)).length;

  const stats = [
    ["Total", students.length, "text-slate-900"],
    ["Present", counts.Present, "text-emerald-700"],
    ["Absent", counts.Absent, "text-rose-700"],
    ["Late", counts.Late, "text-amber-700"],
    ["Half Day", counts["Half Day"], "text-sky-700"],
    ["Leave", counts.Leave, "text-indigo-700"],
    ["Unmarked", counts.Unmarked, "text-slate-500"],
  ];

  const emptyRow = (text) => (
    <tr>
      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">{text}</td>
    </tr>
  );

  return (
    <div className="min-h-screen space-y-4 bg-slate-100/70 p-4 text-[13px] text-slate-700 sm:p-6">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Student Attendance</h1>
          <p className="text-xs text-teal-100">Daily student attendance mark, update aur manage karein.</p>
        </div>
        <button onClick={loadAttendance} disabled={loading || saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50 disabled:opacity-50">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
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
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">{message}</div>
      )}

      <section className="grid gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Attendance Date">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
        </Field>
        <Field label="Class">
          <select value={className} className={fieldClass}
            onChange={(e) => {
              setClassName(e.target.value);
              setSection("");
            }}>
            <option value="">All Classes</option>
            {classOptions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Section">
          <select value={section} onChange={(e) => setSection(e.target.value)} className={fieldClass}>
            <option value="">All Sections</option>
            {sectionOptions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Search Student">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, admission no. or roll no." className={`${fieldClass} pl-9`} />
          </div>
        </Field>
      </section>

      <section className="rounded-xl bg-white ring-1 ring-slate-200">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h2 className="font-serif text-base font-bold text-teal-950">Attendance List</h2>
            <p className="text-xs text-slate-500">
              {filteredStudents.length} students found · {changedCount} unsaved changes
            </p>
          </div>
          <button onClick={handleSaveAll} disabled={saving || loading || changedCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-50">
            <Save size={14} /> {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {["#", "Student", "Admission No.", "Class / Section", "Status", "Remarks", "Action"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && emptyRow("Attendance load ho rahi hai...")}
              {!loading && filteredStudents.length === 0 && emptyRow("Is date aur filter ke liye koi student nahi mila.")}

              {!loading && filteredStudents.map((student, index) => {
                const item = attendance[student._id] || {};
                const changed = isChanged(student._id);

                return (
                  <tr key={student._id} className={changed ? "bg-amber-50/50" : "hover:bg-teal-50/60"}>
                    <td className="px-4 py-2 text-slate-400">{index + 1}</td>
                    <td className="px-4 py-2">
                      <p className="font-semibold text-slate-900">{student.firstName} {student.lastName}</p>
                      <p className="text-[11px] text-slate-500">Roll No: {student.rollNo || "-"}</p>
                    </td>
                    <td className="px-4 py-2 tabular-nums">{student.admissionNo || "-"}</td>
                    <td className="px-4 py-2">{student.className} / {student.section || "-"}</td>
                    <td className="px-4 py-2">
                      <select value={item.status || ""}
                        onChange={(e) => updateAttendance(student._id, "status", e.target.value)}
                        aria-label={`Status for ${student.firstName}`}
                        className={`w-32 rounded-lg border px-2 py-1.5 font-semibold outline-none focus:ring-2 focus:ring-teal-600/30 ${
                          statusStyles[item.status] || "border-slate-200 bg-white"
                        }`}>
                        <option value="">Select Status</option>
                        {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-2">
                      <input value={item.remarks || ""}
                        onChange={(e) => updateAttendance(student._id, "remarks", e.target.value)}
                        placeholder="Optional remarks" className={fieldClass} />
                    </td>
                    <td className="px-4 py-2">
                      <button onClick={() => handleSaveOne(student)} disabled={saving || !changed}
                        className="inline-flex items-center gap-1 rounded-md bg-teal-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-40">
                        <Save size={13} /> Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="border-t border-slate-200 px-4 py-2 text-xs text-slate-500">
          Existing attendance ko dobara save karne par update kiya jayega.
        </p>
      </section>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}