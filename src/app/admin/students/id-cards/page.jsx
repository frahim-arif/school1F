
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Search,
  Printer,
  Users,
  CheckSquare,
  Square,
  CreditCard,
  RefreshCw,
  GraduationCap,
} from "lucide-react";

import logo from "@/images/logo.png";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_ROOT = API_BASE.endsWith("/api")
  ? API_BASE
  : `${API_BASE}/api`;

const SCHOOL = {
  name: "ADARSHA MARKAZ ACADEMY, LAHARIGHAT",
  address: "Near Laharighat Model Hospital, Morigaon, Assam - 782127",
  phone: "9957083223",
  established: "ESTD. 2014",
  affiliation: "Affiliated to Markazul Ma'arif, Hojai",
};

function getStudentList(data) {
  const candidates = [
    data,
    data?.students,
    data?.data?.students,
    data?.data,
    data?._data?.students,
    data?._data,
  ];

  return candidates.find(Array.isArray) || null;
}

function getFullName(student) {
  return [
    student?.firstName,
    student?.middleName,
    student?.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

function escapeHtml(value) {
  return String(value ?? "-").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export default function StudentIDCardsPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [sessionFilter, setSessionFilter] = useState("All");
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Admin session nahi mila. Please dobara login karein."
        );
      }

      const response = await fetch(`${API_ROOT}/students`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      });

      const data = await response.json().catch(() => ({}));

      if (
        !response.ok ||
        data?.success === false ||
        data?._status === false
      ) {
        throw new Error(
          data?.message ||
            data?._message ||
            `Students load nahi hue. Error: ${response.status}`
        );
      }

      const list = getStudentList(data);

      if (!list) {
        throw new Error("Students API response format sahi nahi hai.");
      }

      setStudents(list);

      const validIds = new Set(
        list.map((student) => student._id).filter(Boolean)
      );

      setSelected((current) =>
        current.filter((id) => validIds.has(id))
      );
    } catch (err) {
      setError(err.message || "Students load karne mein error aaya.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const classes = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.className)
          .filter(Boolean)
      ),
    ].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [students]);

  const sessions = useMemo(() => {
    return [
      ...new Set(
        students
          .map((student) => student.session)
          .filter(Boolean)
      ),
    ].sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return students.filter((student) => {
      const fullName = getFullName(student).toLowerCase();

      const matchesSearch =
        !term ||
        fullName.includes(term) ||
        String(student.admissionNo || "").toLowerCase().includes(term) ||
        String(student.rollNo ?? "").toLowerCase().includes(term) ||
        String(student.fatherName || "").toLowerCase().includes(term) ||
        String(student.phone || "").toLowerCase().includes(term);

      const matchesClass =
        classFilter === "All" ||
        student.className === classFilter;

      const matchesSession =
        sessionFilter === "All" ||
        student.session === sessionFilter;

      return matchesSearch && matchesClass && matchesSession;
    });
  }, [students, search, classFilter, sessionFilter]);

  const selectedStudents = useMemo(() => {
    const selectedSet = new Set(selected);

    return students.filter((student) =>
      selectedSet.has(student._id)
    );
  }, [students, selected]);

  const allVisibleSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((student) =>
      selected.includes(student._id)
    );

  const toggleStudent = (id) => {
    if (!id) return;

    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );

    setError("");
  };

  const toggleAll = () => {
    const visibleIds = filteredStudents
      .map((student) => student._id)
      .filter(Boolean);

    if (!visibleIds.length) return;

    setSelected((current) => {
      const allSelected = visibleIds.every((id) =>
        current.includes(id)
      );

      if (allSelected) {
        return current.filter((id) => !visibleIds.includes(id));
      }

      return [...new Set([...current, ...visibleIds])];
    });

    setError("");
  };

  const printCards = () => {
    if (!selectedStudents.length) {
      setError("Print karne ke liye kam se kam ek student select karein.");
      return;
    }

    setError("");
    window.print();
  };

  const clearFilters = () => {
    setSearch("");
    setClassFilter("All");
    setSessionFilter("All");
  };

  const clearSelection = () => {
    setSelected([]);
    setError("");
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-800 sm:p-6">
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 8mm;
        }

        @media print {
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden !important;
          }

          #student-id-print,
          #student-id-print * {
            visibility: visible !important;
          }

          #student-id-print {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          .no-print {
            display: none !important;
          }

          .id-card-grid {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 8mm 6mm !important;
          }

          .student-id-card {
            width: 100% !important;
            max-width: none !important;
            min-height: 75mm !important;
            margin: 0 !important;
            box-shadow: none !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .student-id-card img {
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* PAGE HEADER */}
      <section className="no-print mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
            Student Management
          </p>

          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Student ID Cards
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Select students and generate professional school identity cards.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadStudents}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={printCards}
            disabled={!selectedStudents.length || loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer size={17} />
            Print ({selectedStudents.length})
          </button>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="no-print mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          icon={<Users size={20} />}
          label="Total Students"
          value={students.length}
        />

        <StatCard
          icon={<CreditCard size={20} />}
          label="Filtered Students"
          value={filteredStudents.length}
        />

        <StatCard
          icon={<CheckSquare size={20} />}
          label="Selected for Print"
          value={selectedStudents.length}
        />
      </section>

      {/* FILTERS */}
      <section className="no-print mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-bold text-slate-800">
            Search & Filter Students
          </h2>

          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-emerald-800 hover:underline"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, admission no., roll no. search..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-700"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          >
            <option value="All">All Classes</option>

            {classes.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={sessionFilter}
            onChange={(e) => setSessionFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          >
            <option value="All">All Sessions</option>

            {sessions.map((session) => (
              <option key={session} value={session}>
                {session}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={toggleAll}
            disabled={!filteredStudents.length}
            className="flex items-center gap-2 text-sm font-semibold text-emerald-800 disabled:opacity-40"
          >
            {allVisibleSelected ? (
              <CheckSquare size={18} />
            ) : (
              <Square size={18} />
            )}

            Select all filtered students
          </button>

          <button
            type="button"
            onClick={clearSelection}
            disabled={!selected.length}
            className="text-sm font-semibold text-slate-500 hover:text-slate-900 disabled:opacity-40"
          >
            Clear Selection
          </button>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="no-print mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0 font-bold"
            aria-label="Close error"
          >
            ✕
          </button>
        </div>
      )}

      {/* STUDENT LIST */}
      {loading ? (
        <div className="no-print rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Students load ho rahe hain...
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="no-print rounded-xl border border-slate-200 bg-white p-10 text-center">
          <GraduationCap
            size={42}
            className="mx-auto mb-3 text-slate-300"
          />

          <h3 className="font-bold text-slate-700">
            No Students Found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Search ya filter change karke dobara try karein.
          </p>

          {error && (
            <button
              type="button"
              onClick={loadStudents}
              className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          )}
        </div>
      ) : (
        <section className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Select</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Admission No.</th>
                  <th className="px-4 py-3">Class / Section</th>
                  <th className="px-4 py-3">Roll No.</th>
                  <th className="px-4 py-3">Session</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => {
                  const isSelected = selected.includes(student._id);

                  return (
                    <tr
                      key={student._id}
                      className={
                        isSelected
                          ? "bg-emerald-50/60"
                          : "hover:bg-slate-50"
                      }
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleStudent(student._id)}
                          aria-label={`Select ${getFullName(student) || "student"}`}
                          className="h-4 w-4 accent-emerald-800"
                        />
                      </td>

                      <td className="px-4 py-3 font-semibold">
                        {getFullName(student) || "-"}
                      </td>

                      <td className="px-4 py-3">
                        {student.admissionNo || "-"}
                      </td>

                      <td className="px-4 py-3">
                        {student.className || "-"} / {student.section || "-"}
                      </td>

                      <td className="px-4 py-3">
                        {student.rollNo ?? "-"}
                      </td>

                      <td className="px-4 py-3">
                        {student.session || "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PRINTABLE ID CARDS */}
      <section id="student-id-print" className="mt-6">
        <div className="id-card-grid grid grid-cols-1 gap-5 sm:grid-cols-2">
          {selectedStudents.map((student) => (
            <article
              key={student._id}
              className="student-id-card relative mx-auto w-full max-w-[390px] overflow-hidden rounded-lg border-2 border-slate-800 bg-white shadow-md"
            >
              {/* SCHOOL HEADER */}
              <header className="border-b-2 border-slate-800 bg-white px-2 py-3">
                <div className="grid grid-cols-[48px_1fr_48px] items-center gap-2">
                  <div className="flex items-center justify-center">
                    <Image
                      src={logo}
                      alt="School Logo"
                      width={70}
                      height={70}
                      className="h-11 w-11 object-contain"
                    />
                  </div>

                  <div className="text-center">
                    <p className="text-[8px] font-bold tracking-wider text-slate-600">
                      {SCHOOL.established}
                    </p>

                    <h2 className="mt-1 text-[11px] font-extrabold leading-tight text-slate-900">
                      {SCHOOL.name}
                    </h2>

                    <p className="mt-1 text-[7px] leading-tight text-slate-700">
                      {SCHOOL.address}
                    </p>

                    <p className="text-[7px] font-semibold text-slate-700">
                      Phone: {SCHOOL.phone}
                    </p>
                  </div>

                  <div className="flex items-center justify-center">
                    <Image
                      src={logo}
                      alt="School Logo"
                      width={70}
                      height={70}
                      className="h-11 w-11 object-contain"
                    />
                  </div>
                </div>

                <p className="mt-2 border-t border-slate-700 pt-1 text-center text-[10px] font-extrabold tracking-[0.2em] text-slate-900">
                  STUDENT IDENTITY CARD
                </p>
              </header>

              {/* CARD BODY */}
              <div className="bg-white p-3">
                <div className="flex gap-3">
                  <div className="flex h-[112px] w-[88px] shrink-0 items-center justify-center overflow-hidden border border-slate-400 bg-slate-100">
                    {student.photo ? (
                      <img
                        src={student.photo}
                        alt={`${getFullName(student) || "Student"} photo`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="px-1 text-center text-[9px] font-semibold text-slate-400">
                        STUDENT PHOTO
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2 text-[9px] leading-tight">
                    <InfoRow
                      label="Name"
                      value={getFullName(student)}
                    />

                    <InfoRow
                      label="Admission No."
                      value={student.admissionNo}
                    />

                    <InfoRow
                      label="Class"
                      value={student.className}
                    />

                    <InfoRow
                      label="Section"
                      value={student.section}
                    />

                    <InfoRow
                      label="Roll No."
                      value={student.rollNo}
                    />

                    <InfoRow
                      label="Session"
                      value={student.session}
                    />

                    <InfoRow
                      label="Father"
                      value={student.fatherName}
                    />

                    <InfoRow
                      label="Phone"
                      value={student.phone}
                    />
                  </div>
                </div>

                {/* FOOTER */}
                <div className="mt-3 flex items-end justify-between border-t border-dashed border-slate-400 pt-3">
                  <div className="text-[8px] leading-relaxed text-slate-600">
                    <p className="font-bold text-slate-800">
                      SCHOOL IDENTITY CARD
                    </p>

                    <p>If found, please return to school.</p>
                    <p>{SCHOOL.address}</p>
                  </div>

                  <div className="min-w-[95px] text-center">
                    <div className="mb-1 border-t border-slate-700" />

                    <p className="text-[8px] font-bold text-slate-800">
                      Principal's Signature
                    </p>
                  </div>
                </div>
              </div>

              {/* BOTTOM STRIPE */}
              <div className="h-1.5 bg-emerald-900" />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="text-xl font-extrabold">
          {value}
        </p>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <p className="flex gap-1">
      <span className="w-[76px] shrink-0 font-bold text-slate-800">
        {label}:
      </span>

      <span className="min-w-0 break-words text-slate-700">
        {value === undefined || value === null || value === ""
          ? "-"
          : value}
      </span>
    </p>
  );
}
