
"use client";

import { useEffect, useMemo, useState } from "react";

const ASSIGNMENT_KEY = "school_transport_assignments";
const ATTENDANCE_KEY = "school_transport_attendance";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function TransportationAttendancePage() {
  const [assignments, setAssignments] = useState([]);
  const [records, setRecords] = useState([]);
  const [date, setDate] = useState(today());
  const [search, setSearch] = useState("");
  const [routeFilter, setRouteFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const savedAssignments = JSON.parse(
        localStorage.getItem(ASSIGNMENT_KEY) || "[]"
      );
      const savedRecords = JSON.parse(
        localStorage.getItem(ATTENDANCE_KEY) || "[]"
      );

      setAssignments(savedAssignments);
      setRecords(savedRecords);
    } catch {
      setAssignments([]);
      setRecords([]);
    }
  }, []);

  const students = useMemo(
    () => assignments.filter((item) => item.status !== "Inactive"),
    [assignments]
  );

  const routes = useMemo(
    () => [...new Set(students.map((item) => item.routeName).filter(Boolean))],
    [students]
  );

  const getRecord = (student) =>
    records.find(
      (record) =>
        record.admissionNo === student.admissionNo &&
        record.date === date
    );

  const saveRecords = (updated) => {
    setRecords(updated);
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(updated));
  };

  const markAttendance = (student, status) => {
    const existing = getRecord(student);

    const newRecord = {
      id: existing?.id || `${student.admissionNo}-${date}`,
      admissionNo: student.admissionNo,
      studentName: student.studentName,
      studentClass: student.studentClass,
      section: student.section,
      routeName: student.routeName,
      vehicleNumber: student.vehicleNumber,
      date,
      status,
      markedAt: new Date().toISOString(),
    };

    const updated = existing
      ? records.map((record) =>
          record.id === existing.id ? newRecord : record
        )
      : [...records, newRecord];

    saveRecords(updated);
    setMessage(`${student.studentName}: ${status} marked successfully.`);
    setTimeout(() => setMessage(""), 2500);
  };

  const filteredStudents = students.filter((student) => {
    const text = search.toLowerCase();

    const matchesSearch =
      (student.studentName || "").toLowerCase().includes(text) ||
      (student.admissionNo || "").toLowerCase().includes(text) ||
      (student.vehicleNumber || "").toLowerCase().includes(text);

    const matchesRoute =
      routeFilter === "All" || student.routeName === routeFilter;

    const currentRecord = getRecord(student);
    const matchesStatus =
      statusFilter === "All" ||
      (currentRecord?.status || "Not Marked") === statusFilter;

    return matchesSearch && matchesRoute && matchesStatus;
  });

  const present = students.filter(
    (student) => getRecord(student)?.status === "Present"
  ).length;

  const absent = students.filter(
    (student) => getRecord(student)?.status === "Absent"
  ).length;

  const notMarked = students.length - present - absent;

  const markAllPresent = () => {
    const updated = [...records];

    students.forEach((student) => {
      const existingIndex = updated.findIndex(
        (record) =>
          record.admissionNo === student.admissionNo &&
          record.date === date
      );

      const record = {
        id: `${student.admissionNo}-${date}`,
        admissionNo: student.admissionNo,
        studentName: student.studentName,
        studentClass: student.studentClass,
        section: student.section,
        routeName: student.routeName,
        vehicleNumber: student.vehicleNumber,
        date,
        status: "Present",
        markedAt: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        updated[existingIndex] = record;
      } else {
        updated.push(record);
      }
    });

    saveRecords(updated);
    setMessage("All active students marked present.");
    setTimeout(() => setMessage(""), 2500);
  };

  const exportCSV = () => {
    const rows = [
      [
        "Date",
        "Admission No",
        "Student Name",
        "Class",
        "Section",
        "Route",
        "Vehicle",
        "Attendance",
      ],
      ...students.map((student) => [
        date,
        student.admissionNo || "",
        student.studentName || "",
        student.studentClass || "",
        student.section || "",
        student.routeName || "",
        student.vehicleNumber || "",
        getRecord(student)?.status || "Not Marked",
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `transport-attendance-${date}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => window.print();

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-area { padding: 0 !important; }
        }
      `}</style>

      <div className="print-area mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Transportation Attendance
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage daily school bus student attendance.
            </p>
          </div>

          <div className="no-print flex flex-wrap gap-2">
            <button
              onClick={exportCSV}
              className="rounded-lg border border-green-600 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50"
            >
              Export Excel (CSV)
            </button>
            <button
              onClick={printReport}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              PDF / Print
            </button>
          </div>
        </div>

        {message && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Total Students", students.length, "bg-blue-50 text-blue-700"],
            ["Present", present, "bg-green-50 text-green-700"],
            ["Absent", absent, "bg-red-50 text-red-700"],
            ["Not Marked", notMarked, "bg-amber-50 text-amber-700"],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{label}</p>
              <p className={`mt-2 inline-block rounded-lg px-3 py-1 text-2xl font-bold ${color}`}>
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Attendance Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Search Student
            </label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, admission no. or vehicle..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Route
            </label>
            <select
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="All">All Routes</option>
              {routes.map((route) => (
                <option key={route} value={route}>{route}</option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Attendance Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Not Marked">Not Marked</option>
            </select>
          </div>

          <button
            onClick={markAllPresent}
            disabled={students.length === 0}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Mark All Present
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <div>
              <h2 className="font-bold text-slate-800">Student Attendance</h2>
              <p className="text-xs text-slate-500">
                Date: {date}
              </p>
            </div>
            <span className="text-sm text-slate-500">
              {filteredStudents.length} students
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Admission No.</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="no-print px-4 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student, index) => {
                  const record = getRecord(student);
                  const status = record?.status || "Not Marked";

                  return (
                    <tr key={student.admissionNo || index} className="hover:bg-slate-50">
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {student.studentName}
                      </td>
                      <td className="px-4 py-3">{student.admissionNo}</td>
                      <td className="px-4 py-3">
                        {student.studentClass} {student.section ? `- ${student.section}` : ""}
                      </td>
                      <td className="px-4 py-3">{student.routeName || "-"}</td>
                      <td className="px-4 py-3">{student.vehicleNumber || "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          status === "Present"
                            ? "bg-green-100 text-green-700"
                            : status === "Absent"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}>
                          {status}
                        </span>
                      </td>
                      <td className="no-print px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => markAttendance(student, "Present")}
                            className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                          >
                            Present
                          </button>
                          <button
                            onClick={() => markAttendance(student, "Absent")}
                            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-slate-500">
                      {students.length === 0
                        ? "No transport assignments found. Add students in Transport Assignments first."
                        : "No students match your search or filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Note: Attendance is currently saved in this browser only. It is not yet connected to the school database.
        </p>
      </div>
    </div>
  );
}
