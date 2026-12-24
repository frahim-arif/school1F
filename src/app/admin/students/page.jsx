"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus, Search, Eye, Pencil, Trash2, RefreshCw, AlertCircle, IndianRupee,
} from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com/api"
).replace(/\/+$/, "");

const API_ROOT = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;

function getStudentsFromResponse(data) {
  if (Array.isArray(data?.students)) return data.students;
  if (Array.isArray(data?.data?.students)) return data.data.students;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

// 2026 => 2026-2027, 2026-27 => 2026-2027
function normalizeSession(value) {
  const session = String(value || "").trim();
  if (!session) return "";

  const match = session.match(/^(\d{4})(?:\s*[-/]\s*(\d{2}|\d{4}))?$/);
  if (!match) return session;

  const startYear = Number(match[1]);
  if (!match[2]) return `${startYear}-${startYear + 1}`;

  const endYear =
    match[2].length === 2
      ? Math.floor(startYear / 100) * 100 + Number(match[2])
      : Number(match[2]);

  return `${startYear}-${endYear}`;
}

const getStudentName = (student) =>
  [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-700 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

const actionClass = "rounded-md p-1.5 transition hover:text-white";

export default function StudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState("");
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSessions = useCallback(async () => {
    try {
      const response = await fetch(`${API_ROOT}/sessions`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return;

      const data = await response.json();
      setSessions(
        Array.isArray(data.sessions)
          ? data.sessions
          : Array.isArray(data.data?.sessions)
          ? data.data.sessions
          : []
      );
    } catch (err) {
      console.error("SESSION LOADING ERROR:", err);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_ROOT}/students`, {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          "Backend se JSON response nahi mila. API URL aur backend route check karein."
        );
      }

      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || `Students API error: ${response.status}`);
      }

      setStudents(getStudentsFromResponse(data));
    } catch (err) {
      console.error("LOAD STUDENTS ERROR:", err);
      setError(err.message || "Students load nahi hue.");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
    loadStudents();
  }, [loadSessions, loadStudents]);

  const sessionOptions = useMemo(() => {
    const names = [
      ...sessions.map((item) => item.name),
      ...students.map((item) => item.session),
    ]
      .map(normalizeSession)
      .filter(Boolean);

    return [...new Set(names)].sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true })
    );
  }, [sessions, students]);

  const classes = useMemo(
    () =>
      [...new Set(students.map((s) => s.className).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b)
      ),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return students.filter((student) => {
      const name = getStudentName(student).toLowerCase();
      const admissionNo = String(student.admissionNo || "").toLowerCase();
      const phone = String(student.phone || "").toLowerCase();
      const rollNo = String(student.rollNo ?? "").toLowerCase();
      const fatherName = String(student.fatherName || "").toLowerCase();

      const matchesSearch =
        !term ||
        name.includes(term) ||
        admissionNo.includes(term) ||
        phone.includes(term) ||
        rollNo.includes(term) ||
        fatherName.includes(term);

      const matchesClass =
        selectedClass === "All Classes" || student.className === selectedClass;

      const matchesSession =
        !selectedSession ||
        normalizeSession(student.session) === selectedSession;

      return matchesSearch && matchesClass && matchesSession;
    });
  }, [students, search, selectedClass, selectedSession]);

  const deleteStudent = async (student) => {
    const name = getStudentName(student);
    const confirmed = window.confirm(
      `Kya aap ${name || student.admissionNo} ka student record delete karna chahte hain?`
    );
    if (!confirmed) return;

    try {
      const response = await fetch(`${API_ROOT}/students/${student._id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Student delete nahi hua.");
      }

      setStudents((current) => current.filter((item) => item._id !== student._id));
      window.alert("Student successfully delete ho gaya.");
    } catch (err) {
      window.alert(err.message || "Student delete nahi hua.");
    }
  };

  const openCollectFee = (student) => {
    const params = new URLSearchParams();
    params.set("studentId", student._id);
    params.set("admissionNo", student.admissionNo || "");
    router.push(`/admin/fees/collect?${params.toString()}`);
  };

  const stats = [
    ["Total students", students.length, "text-slate-800"],
    ["Active students", students.filter((s) => s.status === "Active").length, "text-emerald-700"],
    ["Showing", filteredStudents.length, "text-teal-700"],
  ];

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Student Management</h1>
          <p className="text-xs text-teal-100">Manage all student records</p>
        </div>
        <Link
          href="/admin/students/create"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-[13px] font-semibold text-teal-950 hover:bg-amber-300"
        >
          <Plus size={15} />
          Add Student
        </Link>
      </div>

      <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl bg-white ring-1 ring-slate-200">
        {stats.map(([label, value, color]) => (
          <div key={label} className="px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 md:grid-cols-[1fr_2fr_1fr_auto]">
        <select
          value={selectedSession}
          onChange={(e) => setSelectedSession(e.target.value)}
          className={fieldClass}
        >
          <option value="">All Sessions</option>
          {sessionOptions.map((session) => (
            <option key={session} value={session}>{session}</option>
          ))}
        </select>

        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, admission no, phone..."
            className={`${fieldClass} pl-9`}
          />
        </div>

        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className={fieldClass}
        >
          <option value="All Classes">All Classes</option>
          {classes.map((className) => (
            <option key={className} value={className}>{className}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            loadStudents();
            loadSessions();
          }}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-800 px-3.5 py-2 font-semibold text-white hover:bg-teal-900 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl bg-red-50 p-3 text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Students load nahi hue</p>
            <p className="text-xs">{error}</p>
            <button onClick={loadStudents} className="mt-2 font-semibold underline">
              Try Again
            </button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200 px-4 py-2.5">
          <p className="font-semibold">
            {loading ? "Loading students..." : `${filteredStudents.length} student(s) found`}
          </p>
          <p className="text-xs text-slate-500">
            {selectedSession ? `Session: ${selectedSession}` : "Showing all academic sessions"}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full whitespace-nowrap text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {["Admission No", "Roll No", "Student Name", "Class", "Section", "Session", "Phone", "Status"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>
                ))}
                <th className="px-4 py-2.5 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {!loading && !error && filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                    {students.length === 0
                      ? "Backend se koi student record nahi mila. API response aur database check karein."
                      : "Selected filters se matching student nahi mila."}
                  </td>
                </tr>
              )}

              {filteredStudents.map((student) => (
                <tr key={student._id} className="hover:bg-teal-50/60">
                  <td className="px-4 py-2 tabular-nums text-slate-500">{student.admissionNo || "--"}</td>
                  <td className="px-4 py-2 tabular-nums">{student.rollNo ?? "--"}</td>
                  <td className="px-4 py-2">
                    <span className="flex items-center gap-2 font-semibold text-slate-900">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-100 text-xs text-teal-900">
                        {(getStudentName(student).trim()[0] || "?").toUpperCase()}
                      </span>
                      {getStudentName(student) || "--"}
                    </span>
                  </td>
                  <td className="px-4 py-2">{student.className || "--"}</td>
                  <td className="px-4 py-2">{student.section || "--"}</td>
                  <td className="px-4 py-2">{normalizeSession(student.session) || "--"}</td>
                  <td className="px-4 py-2 tabular-nums">{student.phone || "--"}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        student.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/25"
                          : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/25"
                      }`}
                    >
                      {student.status || "Unknown"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-center gap-1.5">
                      <button type="button" title="View Attendance" aria-label="View Attendance"
                        onClick={() => router.push(`/admin/attendance/student/${student._id}`)}
                        className={`${actionClass} bg-sky-50 text-sky-700 hover:bg-sky-600`}>
                        <Eye size={14} />
                      </button>
                      <button type="button" title="Edit Student" aria-label="Edit Student"
                        onClick={() => router.push(`/admin/students/edit/${student._id}`)}
                        className={`${actionClass} bg-amber-50 text-amber-700 hover:bg-amber-600`}>
                        <Pencil size={14} />
                      </button>
                      <button type="button" title="Collect Fee" aria-label="Collect Fee"
                        onClick={() => openCollectFee(student)}
                        className={`${actionClass} bg-emerald-50 text-emerald-700 hover:bg-emerald-600`}>
                        <IndianRupee size={14} />
                      </button>
                      <button type="button" title="Delete Student" aria-label="Delete Student"
                        onClick={() => deleteStudent(student)}
                        className={`${actionClass} bg-rose-50 text-rose-700 hover:bg-rose-600`}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}