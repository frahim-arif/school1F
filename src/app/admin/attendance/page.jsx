
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  RefreshCw,
  Save,
  ClipboardCheck,
  Search,
  AlertCircle,
  CheckCircle2,
  Users,
} from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_ROOT = API_BASE.endsWith("/api")
  ? API_BASE
  : `${API_BASE}/api`;

const STATUSES = ["Present", "Absent", "Late", "Half Day", "Leave"];

function localDateString() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export default function AttendancePage() {
  const [date, setDate] = useState(localDateString());
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});

  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedSection, setSelectedSection] = useState("All Sections");
  const [search, setSearch] = useState("");

  const [academicYear, setAcademicYear] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ------------------------------------------------
  // LOAD ATTENDANCE
  // ------------------------------------------------

  const loadAttendance = useCallback(
    async ({ clearMessage = true, showSpinner = true } = {}) => {
      if (!date) return;

      if (showSpinner) setLoading(true);

      setError("");

      if (clearMessage) {
        setMessage("");
      }

      try {
        const response = await fetch(
          `${API_ROOT}/attendance?date=${encodeURIComponent(date)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data = await parseResponse(response);

        const list = Array.isArray(data.students)
          ? data.students
          : [];

        setStudents(list);
        setAcademicYear(data.academicYear || "");

        const initial = {};

        list.forEach((student) => {
          initial[student._id] = {
            status: student.attendance?.status || "",
            remarks: student.attendance?.remarks || "",
          };
        });

        setAttendance(initial);
      } catch (err) {
        setError(err.message || "Backend connection failed.");
        setStudents([]);
        setAttendance({});
        setAcademicYear("");
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [date]
  );

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  // ------------------------------------------------
  // CLASS LIST
  // ------------------------------------------------

  const classes = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.className)
          .filter(Boolean)
      ),
    ].sort((a, b) =>
      String(a).localeCompare(String(b), undefined, {
        numeric: true,
      })
    );
  }, [students]);

  // ------------------------------------------------
  // SECTION LIST
  // ------------------------------------------------

  const sections = useMemo(() => {
    return [
      ...new Set(
        students
          .filter(
            (student) =>
              selectedClass === "All Classes" ||
              student.className === selectedClass
          )
          .map((student) => student.section)
          .filter(Boolean)
      ),
    ].sort();
  }, [students, selectedClass]);

  // ------------------------------------------------
  // FILTER STUDENTS
  // ------------------------------------------------

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return students.filter((student) => {
      const name = `${student.firstName || ""} ${
        student.lastName || ""
      }`
        .trim()
        .toLowerCase();

      const matchesClass =
        selectedClass === "All Classes" ||
        student.className === selectedClass;

      const matchesSection =
        selectedSection === "All Sections" ||
        student.section === selectedSection;

      const matchesSearch =
        !term ||
        name.includes(term) ||
        String(student.admissionNo || "")
          .toLowerCase()
          .includes(term) ||
        String(student.rollNo ?? "")
          .toLowerCase()
          .includes(term);

      return matchesClass && matchesSection && matchesSearch;
    });
  }, [
    students,
    selectedClass,
    selectedSection,
    search,
  ]);

  // ------------------------------------------------
  // UPDATE ONE STUDENT
  // ------------------------------------------------

  function updateAttendance(studentId, field, value) {
    setAttendance((current) => ({
      ...current,
      [studentId]: {
        status: current[studentId]?.status || "",
        remarks: current[studentId]?.remarks || "",
        [field]: value,
      },
    }));
  }

  // ------------------------------------------------
  // MARK ALL
  // ------------------------------------------------

  function markAll(status) {
    setAttendance((current) => {
      const next = { ...current };

      filteredStudents.forEach((student) => {
        next[student._id] = {
          status,
          remarks: next[student._id]?.remarks || "",
        };
      });

      return next;
    });

    setMessage("");
    setError("");
  }

  // ------------------------------------------------
  // SAVE ATTENDANCE
  // ------------------------------------------------

  async function saveAttendance() {
    setError("");
    setMessage("");

    if (!date) {
      setError("Please select attendance date.");
      return;
    }

    const markedStudents = filteredStudents.filter(
      (student) => attendance[student._id]?.status
    );

    if (markedStudents.length === 0) {
      setError(
        "Save karne se pehle kam se kam ek student ka status select karein."
      );
      return;
    }

    setSaving(true);

    try {
      const results = await Promise.allSettled(
        markedStudents.map(async (student) => {
          const item = attendance[student._id];

          const response = await fetch(`${API_ROOT}/attendance`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              studentId: student._id,
              date,
              status: item.status,
              remarks: item.remarks || "",
              markedBy: "School Administrator",
            }),
          });

          return parseResponse(response);
        })
      );

      const successful = results.filter(
        (result) => result.status === "fulfilled"
      );

      const failed = results
        .map((result, index) => ({
          result,
          student: markedStudents[index],
        }))
        .filter(({ result }) => result.status === "rejected");

      // Refresh data without clearing the final message.
      await loadAttendance({
        clearMessage: false,
        showSpinner: false,
      });

      if (successful.length > 0) {
        setMessage(
          `${successful.length} student(s) ki attendance successfully save ho gayi.`
        );
      }

      if (failed.length > 0) {
        const failedNames = failed
          .map(({ student }) => {
            const name = `${student.firstName || ""} ${
              student.lastName || ""
            }`.trim();

            return name || student.admissionNo || "Unknown student";
          })
          .join(", ");

        setError(
          `${failed.length} student(s) ki attendance save nahi hui: ${failedNames}. Please retry karein.`
        );
      }

      if (successful.length === 0) {
        setMessage("");
      }
    } catch (err) {
      setError(
        err.message ||
          "Attendance save karte waqt error aaya."
      );
    } finally {
      setSaving(false);
    }
  }

  // ------------------------------------------------
  // COUNTS
  // ------------------------------------------------

  const counts = useMemo(() => {
    const result = {
      Present: 0,
      Absent: 0,
      Late: 0,
      "Half Day": 0,
      Leave: 0,
      Unmarked: 0,
    };

    filteredStudents.forEach((student) => {
      const status = attendance[student._id]?.status;

      if (status && result[status] !== undefined) {
        result[status]++;
      } else {
        result.Unmarked++;
      }
    });

    return result;
  }, [filteredStudents, attendance]);

  const summaryCards = [
    ["Total Students", filteredStudents.length, "text-slate-800"],
    ["Present", counts.Present, "text-emerald-700"],
    ["Absent", counts.Absent, "text-red-600"],
    ["Late", counts.Late, "text-amber-600"],
    ["Half Day", counts["Half Day"], "text-purple-600"],
    ["Leave", counts.Leave, "text-blue-600"],
    ["Unmarked", counts.Unmarked, "text-slate-500"],
  ];

  // ------------------------------------------------
  // UI
  // ------------------------------------------------

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-800 sm:text-3xl">
            Student Attendance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Class-wise daily student attendance management.
          </p>

          {academicYear && (
            <p className="mt-2 text-sm font-bold text-emerald-700">
              Academic Session: {academicYear}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2.5 text-sm font-semibold text-slate-700">
          <CalendarDays
            size={18}
            className="text-emerald-600"
          />
          {date || "Select date"}
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {summaryCards.map(([label, value, color]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-slate-500">
              {label}
            </p>

            <p className={`mt-1 text-2xl font-black ${color}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* FILTERS */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {/* DATE */}

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
              Attendance Date
            </span>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-500"
            />
          </label>

          {/* CLASS */}

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
              Class
            </span>

            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedSection("All Sections");
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-500"
            >
              <option value="All Classes">All Classes</option>

              {classes.map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
            </select>
          </label>

          {/* SECTION */}

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
              Section
            </span>

            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-500"
            >
              <option value="All Sections">All Sections</option>

              {sections.map((section) => (
                <option key={section} value={section}>
                  {section}
                </option>
              ))}
            </select>
          </label>

          {/* SEARCH */}

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
              Search Student
            </span>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, admission no, roll no..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 outline-none focus:border-emerald-500"
              />
            </div>
          </label>

        </div>

        {/* ACTIONS */}

        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">

          <button
            type="button"
            onClick={() => markAll("Present")}
            disabled={loading || saving || filteredStudents.length === 0}
            className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
          >
            Mark All Present
          </button>

          <button
            type="button"
            onClick={() => markAll("Absent")}
            disabled={loading || saving || filteredStudents.length === 0}
            className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Mark All Absent
          </button>

          <button
            type="button"
            onClick={() => loadAttendance()}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SUCCESS */}

      {message && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 size={19} className="shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* STUDENTS TABLE */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-3 border-b p-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="flex items-center gap-2 font-bold text-slate-800">
              <Users size={19} className="text-emerald-600" />
              Students List
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Loading students..."
                : `${filteredStudents.length} student(s)`}
            </p>
          </div>

          <button
            type="button"
            onClick={saveAttendance}
            disabled={
              saving ||
              loading ||
              filteredStudents.length === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saving..." : "Save Attendance"}
          </button>

        </div>

        <div className="overflow-x-auto">

          <table className="min-w-[900px] w-full text-left text-sm">

            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Admission No.</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Class / Section</th>
                <th className="px-4 py-3">Attendance Status</th>
                <th className="px-4 py-3">Remarks</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    <RefreshCw
                      size={22}
                      className="mx-auto mb-2 animate-spin text-emerald-600"
                    />
                    Loading attendance...
                  </td>
                </tr>
              )}

              {!loading && filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No active students found. Please check Student Management or backend connection.
                  </td>
                </tr>
              )}

              {!loading &&
                filteredStudents.map((student) => {
                  const item = attendance[student._id] || {
                    status: "",
                    remarks: "",
                  };

                  return (
                    <tr
                      key={student._id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-3">
                        {student.rollNo ?? "--"}
                      </td>

                      <td className="px-4 py-3 font-semibold">
                        {student.admissionNo || "--"}
                      </td>

                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {`${student.firstName || ""} ${
                          student.lastName || ""
                        }`.trim() || "--"}
                      </td>

                      <td className="px-4 py-3">
                        {student.className || "--"} /{" "}
                        {student.section || "--"}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={item.status}
                          disabled={saving}
                          onChange={(e) =>
                            updateAttendance(
                              student._id,
                              "status",
                              e.target.value
                            )
                          }
                          className="w-36 rounded-lg border border-slate-300 px-2.5 py-2 outline-none focus:border-emerald-500 disabled:bg-slate-100"
                        >
                          <option value="">Select status</option>

                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <input
                          value={item.remarks}
                          disabled={saving}
                          onChange={(e) =>
                            updateAttendance(
                              student._id,
                              "remarks",
                              e.target.value
                            )
                          }
                          placeholder="Optional"
                          maxLength={500}
                          className="w-40 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-emerald-500 disabled:bg-slate-100"
                        />
                      </td>
                    </tr>
                  );
                })}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}

        <div className="flex items-start gap-2 border-t bg-slate-50 p-4 text-xs text-slate-500">
          <ClipboardCheck size={17} className="shrink-0" />

          <span>
            Sirf marked students ki attendance save hogi.
            Same student aur same date par dobara save karne
            se existing attendance update hogi.
          </span>
        </div>

      </div>
    </div>
  );
}
