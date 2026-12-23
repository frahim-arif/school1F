
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  AlertCircle,
  IndianRupee,
} from "lucide-react";

// ==========================================
// API CONFIGURATION
// ==========================================

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com/api"
).replace(/\/+$/, "");

const API_ROOT = API_BASE.endsWith("/api")
  ? API_BASE
  : `${API_BASE}/api`;

// ==========================================
// RESPONSE HELPERS
// ==========================================

function getStudentsFromResponse(data) {
  if (Array.isArray(data?.students)) {
    return data.students;
  }

  if (Array.isArray(data?.data?.students)) {
    return data.data.students;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

function normalizeSession(value) {
  return String(value || "").trim();
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function StudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState([]);
  const [sessions, setSessions] = useState([]);

  // All Sessions default rakha hai
  const [selectedSession, setSelectedSession] = useState("");

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("All Classes");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD SESSIONS
  // ==========================================

  const loadSessions = useCallback(async () => {
    try {
      const response = await fetch(`${API_ROOT}/sessions`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Sessions load nahi hue.");
      }

      const data = await response.json();

      const sessionList = Array.isArray(data.sessions)
        ? data.sessions
        : Array.isArray(data.data?.sessions)
          ? data.data.sessions
          : [];

      setSessions(sessionList);
    } catch (err) {
      console.error("SESSION LOADING ERROR:", err);
    }
  }, []);

  // ==========================================
  // LOAD ALL STUDENTS
  // ==========================================

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_ROOT}/students`, {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const contentType = response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error(
          "Backend ne JSON response nahi diya. API URL aur backend route check karein."
        );
      }

      const data = await response.json();

      console.log("STUDENTS API URL:", `${API_ROOT}/students`);
      console.log("STUDENTS API STATUS:", response.status);
      console.log("STUDENTS API RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.message || `Students API Error: ${response.status}`
        );
      }

      if (data.success === false) {
        throw new Error(data.message || "Students load nahi hue.");
      }

      const studentList = getStudentsFromResponse(data);

      setStudents(studentList);
    } catch (err) {
      console.error("LOAD STUDENTS ERROR:", err);
      setError(err.message || "Backend se connection nahi ho raha.");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadSessions();
    loadStudents();
  }, [loadSessions, loadStudents]);

  // ==========================================
  // SESSION OPTIONS
  // ==========================================

  const sessionOptions = useMemo(() => {
    const names = [
      ...sessions.map((session) => session.name),
      ...students.map((student) => student.session),
    ]
      .map(normalizeSession)
      .filter(Boolean);

    return [...new Set(names)].sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true })
    );
  }, [sessions, students]);

  // ==========================================
  // CLASS OPTIONS
  // ==========================================

  const classes = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.className)
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

  // ==========================================
  // FILTER STUDENTS
  // ==========================================

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return students.filter((student) => {
      const name = [
        student.firstName,
        student.middleName,
        student.lastName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const admissionNo = String(student.admissionNo || "").toLowerCase();
      const phone = String(student.phone || "").toLowerCase();
      const rollNo = String(student.rollNo || "").toLowerCase();

      const matchesSearch =
        !term ||
        name.includes(term) ||
        admissionNo.includes(term) ||
        phone.includes(term) ||
        rollNo.includes(term);

      const matchesClass =
        selectedClass === "All Classes" ||
        student.className === selectedClass;

      // Empty session = All Sessions
      const matchesSession =
        !selectedSession ||
        normalizeSession(student.session) === selectedSession;

      return matchesSearch && matchesClass && matchesSession;
    });
  }, [students, search, selectedClass, selectedSession]);

  // ==========================================
  // DELETE STUDENT
  // ==========================================

  const deleteStudent = async (student) => {
    const name = [
      student.firstName,
      student.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    const confirmed = window.confirm(
      `Kya aap ${name || student.admissionNo} ka student record delete karna chahte hain?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_ROOT}/students/${student._id}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Student delete nahi hua.");
      }

      setStudents((current) =>
        current.filter((item) => item._id !== student._id)
      );

      window.alert("Student successfully delete ho gaya.");
    } catch (err) {
      window.alert(err.message || "Student delete nahi hua.");
    }
  };

  // ==========================================
  // COLLECT FEE
  // ==========================================

  const openCollectFee = (student) => {
    const params = new URLSearchParams();

    params.set("studentId", student._id);
    params.set("admissionNo", student.admissionNo || "");

    router.push(`/admin/fees/collect?${params.toString()}`);
  };

  // ==========================================
  // STUDENT NAME
  // ==========================================

  const getStudentName = (student) => {
    return [
      student.firstName,
      student.middleName,
      student.lastName,
    ]
      .filter(Boolean)
      .join(" ");
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-800">
            Student Management
          </h1>

          <p className="mt-1 text-slate-500">
            Manage all student records
          </p>
        </div>

        <Link
          href="/admin/students/create"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          Add Student
        </Link>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Students</p>
          <p className="mt-2 text-3xl font-black text-slate-800">
            {students.length}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active Students</p>
          <p className="mt-2 text-3xl font-black text-emerald-600">
            {students.filter((student) => student.status === "Active").length}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Showing Students</p>
          <p className="mt-2 text-3xl font-black text-blue-600">
            {filteredStudents.length}
          </p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-4">

          {/* SESSION */}
          <select
            value={selectedSession}
            onChange={(event) =>
              setSelectedSession(event.target.value)
            }
            className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="">All Sessions</option>

            {sessionOptions.map((session) => (
              <option key={session} value={session}>
                {session}
              </option>
            ))}
          </select>

          {/* SEARCH */}
          <div className="relative">
            <Search
              className="absolute left-4 top-3.5 text-slate-400"
              size={18}
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, admission no, phone..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-emerald-500"
            />
          </div>

          {/* CLASS */}
          <select
            value={selectedClass}
            onChange={(event) =>
              setSelectedClass(event.target.value)
            }
            className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
          >
            <option value="All Classes">All Classes</option>

            {classes.map((className) => (
              <option key={className} value={className}>
                {className}
              </option>
            ))}
          </select>

          {/* REFRESH */}
          <button
            type="button"
            onClick={() => {
              loadStudents();
              loadSessions();
            }}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-800 py-3 font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Students
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Students load nahi hue
            </p>

            <p className="mt-1 text-sm">{error}</p>

            <button
              onClick={loadStudents}
              className="mt-3 inline-flex items-center gap-2 font-semibold underline"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* STUDENTS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col justify-between gap-2 border-b px-6 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-slate-700">
              {loading
                ? "Loading students..."
                : `${filteredStudents.length} student(s) found`}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {selectedSession
                ? `Session: ${selectedSession}`
                : "Showing all academic sessions"}
            </p>
          </div>

          {loading && (
            <RefreshCw
              size={18}
              className="animate-spin text-emerald-600"
            />
          )}
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-6 py-4 text-left">Admission No</th>
                <th className="px-6 py-4 text-left">Roll No</th>
                <th className="px-6 py-4 text-left">Student Name</th>
                <th className="px-6 py-4 text-left">Class</th>
                <th className="px-6 py-4 text-left">Section</th>
                <th className="px-6 py-4 text-left">Session</th>
                <th className="px-6 py-4 text-left">Phone</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody>

              {/* EMPTY STATE */}
              {!loading &&
                !error &&
                filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {students.length === 0
                        ? "Backend se koi student record nahi mila. API response aur database check karein."
                        : "Selected filters se matching student nahi mila."}
                    </td>
                  </tr>
                )}

              {/* STUDENT ROWS */}
              {filteredStudents.map((student) => {
                const name = getStudentName(student);

                return (
                  <tr
                    key={student._id}
                    className="border-t hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-semibold">
                      {student.admissionNo || "--"}
                    </td>

                    <td className="px-6 py-4">
                      {student.rollNo ?? "--"}
                    </td>

                    <td className="px-6 py-4 font-medium">
                      {name || "--"}
                    </td>

                    <td className="px-6 py-4">
                      {student.className || "--"}
                    </td>

                    <td className="px-6 py-4">
                      {student.section || "--"}
                    </td>

                    <td className="px-6 py-4">
                      {student.session || "--"}
                    </td>

                    <td className="px-6 py-4">
                      {student.phone || "--"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          student.status === "Active"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {student.status || "Unknown"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">

                        {/* VIEW ATTENDANCE */}
                        <button
                          type="button"
                          title="View Attendance"
                          onClick={() =>
                            router.push(
                              `/admin/attendance/student/${student._id}`
                            )
                          }
                          className="rounded-lg bg-blue-100 p-2 text-blue-600 hover:bg-blue-200"
                        >
                          <Eye size={18} />
                        </button>

                        {/* EDIT */}
                        <button
                          type="button"
                          title="Edit Student"
                          onClick={() =>
                            router.push(
                              `/admin/students/edit/${student._id}`
                            )
                          }
                          className="rounded-lg bg-amber-100 p-2 text-amber-600 hover:bg-amber-200"
                        >
                          <Pencil size={18} />
                        </button>

                        {/* COLLECT FEE */}
                        <button
                          type="button"
                          title="Collect Fee"
                          onClick={() => openCollectFee(student)}
                          className="rounded-lg bg-emerald-100 p-2 text-emerald-700 hover:bg-emerald-200"
                        >
                          <IndianRupee size={18} />
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          title="Delete Student"
                          onClick={() => deleteStudent(student)}
                          className="rounded-lg bg-red-100 p-2 text-red-600 hover:bg-red-200"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>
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
