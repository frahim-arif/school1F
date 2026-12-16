
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Search,
  RefreshCw,
  Printer,
  FileSpreadsheet,
  AlertCircle,
  GraduationCap,
  Users,
  CalendarDays,
  Download,
  School,
  MapPin,
  Phone,
  Award,
} from "lucide-react";

import {
  examRequest,
  schoolRequest,
  extractList,
} from "@/lib/examApi";

const SCHOOL_NAME = "Adarsha Markaz Academy";
const SCHOOL_ADDRESS = "Laharighat, Morigaon, Assam";
const SCHOOL_LOGO = "/school-logo.png";

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }
  return String(value);
};

const getName = (value) => {
  if (!value) return "";
  if (typeof value === "object") {
    return value.name || value.className || value.subjectName || "";
  }
  return String(value);
};

const getStudentName = (student) =>
  [student?.firstName, student?.lastName]
    .filter(Boolean)
    .join(" ") || student?.name || "Student";

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const csvValue = (value) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

export default function AdmitCardsPage() {
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [examId, setExamId] = useState("");
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");

  const [loading, setLoading] = useState(false);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [error, setError] = useState("");
  const [logoError, setLogoError] = useState(false);

  const selectedExam = useMemo(
    () => exams.find((exam) => getId(exam) === examId),
    [exams, examId]
  );

  const examClass = getName(selectedExam?.classId);
  const examSection = getName(selectedExam?.sectionId);
  const examSession = getName(selectedExam?.sessionId);

  // Load exams and students
  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [examData, studentData] = await Promise.all([
        examRequest("/"),
        schoolRequest("students"),
      ]);

      if (examData?.success === false) {
        throw new Error(examData.message || "Unable to load exams.");
      }

      if (studentData?.success === false) {
        throw new Error(studentData.message || "Unable to load students.");
      }

      const examList = extractList(examData, ["exams", "data"]);
      const studentList = extractList(studentData, [
        "students",
        "data",
        "records",
      ]);

      setExams(Array.isArray(examList) ? examList : []);
      setStudents(Array.isArray(studentList) ? studentList : []);

      setExamId((previous) => {
        if (previous && examList.some((item) => getId(item) === previous)) {
          return previous;
        }

        return examList.length ? getId(examList[0]) : "";
      });
    } catch (err) {
      setError(err.message || "Exams or students could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Load schedules
  const loadSchedule = useCallback(async () => {
    if (!examId) {
      setSchedules([]);
      return;
    }

    try {
      setScheduleLoading(true);
      setError("");

      const data = await examRequest(`/${examId}/schedule`);

      if (data?.success === false) {
        throw new Error(data.message || "Unable to load exam schedule.");
      }

      const list = extractList(data, ["schedules", "data"]);
      setSchedules(Array.isArray(list) ? list : []);
    } catch (err) {
      setSchedules([]);
      setError(err.message || "Exam schedule could not be loaded.");
    } finally {
      setScheduleLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  // Available classes and sections
  const availableClasses = useMemo(() => {
    const values = [...new Set(
      students
        .filter((student) => student.status !== "Inactive")
        .map((student) => student.className)
        .filter(Boolean)
    )];

    return values.sort((a, b) => String(a).localeCompare(String(b)));
  }, [students]);

  const availableSections = useMemo(() => {
    const values = [...new Set(
      students
        .filter((student) => student.status !== "Inactive")
        .filter((student) => {
          return classFilter === "All" ||
            normalize(student.className) === normalize(classFilter);
        })
        .map((student) => student.section)
        .filter(Boolean)
    )];

    return values.sort((a, b) => String(a).localeCompare(String(b)));
  }, [students, classFilter]);

  // Filter students for selected examination
  const filteredStudents = useMemo(() => {
    const query = normalize(search);

    return students
      .filter((student) => {
        if (student.status === "Inactive") return false;

        const studentClass = normalize(student.className);

        const matchesExamClass =
          !examClass || studentClass === normalize(examClass);

        const matchesExamSection =
          !examSection ||
          normalize(student.section) === normalize(examSection);

        const matchesClassFilter =
          classFilter === "All" ||
          studentClass === normalize(classFilter);

        const matchesSectionFilter =
          sectionFilter === "All" ||
          normalize(student.section) === normalize(sectionFilter);

        const searchable = [
          getStudentName(student),
          student.admissionNo,
          student.rollNo,
          student.fatherName,
          student.phone,
          student.className,
          student.section,
        ]
          .map(normalize)
          .join(" ");

        const matchesSearch = !query || searchable.includes(query);

        return (
          matchesExamClass &&
          matchesExamSection &&
          matchesClassFilter &&
          matchesSectionFilter &&
          matchesSearch
        );
      })
      .sort((a, b) => {
        const rollA = Number(a.rollNo) || 0;
        const rollB = Number(b.rollNo) || 0;

        if (rollA !== rollB) return rollA - rollB;

        return getStudentName(a).localeCompare(getStudentName(b));
      });
  }, [
    students,
    search,
    examClass,
    examSection,
    classFilter,
    sectionFilter,
  ]);

  // Get only schedules applicable to a particular student
  const getStudentSchedules = (student) => {
    return schedules
      .filter((schedule) => {
        const scheduleClass = getName(schedule.classId);
        const scheduleSection = getName(schedule.sectionId);

        const matchesClass =
          !scheduleClass ||
          normalize(scheduleClass) === normalize(student.className);

        const matchesSection =
          !scheduleSection ||
          normalize(scheduleSection) === normalize(student.section);

        return matchesClass && matchesSection;
      })
      .sort((a, b) => {
        return new Date(a.examDate) - new Date(b.examDate);
      });
  };

  const refreshAll = async () => {
    setSearch("");
    setClassFilter("All");
    setSectionFilter("All");
    await loadInitialData();
  };

  const exportCSV = () => {
    if (!filteredStudents.length) return;

    const rows = [
      [
        "Admission No",
        "Roll No",
        "Student Name",
        "Father Name",
        "Class",
        "Section",
        "Session",
        "Phone",
        "Exam",
      ],
      ...filteredStudents.map((student) => [
        student.admissionNo,
        student.rollNo,
        getStudentName(student),
        student.fatherName,
        student.className,
        student.section,
        student.session,
        student.phone,
        selectedExam?.name || "",
      ]),
    ];

    const csv = rows
      .map((row) => row.map(csvValue).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Admit-Cards-${selectedExam?.name || "Exam"}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const printCards = () => {
    window.print();
  };

  const downloadStudentList = () => {
    exportCSV();
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 md:p-6">
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 10mm;
        }

        @media print {
          body {
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden;
          }

          .admit-print,
          .admit-print * {
            visibility: visible;
          }

          .admit-print {
            position: absolute;
            inset: 0;
            width: 100%;
            padding: 0 !important;
            margin: 0 !important;
          }

          .no-print {
            display: none !important;
          }

          .admit-card {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 8mm !important;
            box-shadow: none !important;
            page-break-after: always;
            break-after: page;
          }

          .admit-card:last-child {
            page-break-after: auto;
            break-after: auto;
          }

          .schedule-table {
            width: 100%;
            border-collapse: collapse;
          }

          .schedule-table th,
          .schedule-table td {
            border: 1px solid #64748b !important;
            padding: 6px !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="no-print flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-3 text-white shadow-md">
            <GraduationCap size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Admit Cards
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Generate, preview, export and print examination admit cards.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={refreshAll}
            disabled={loading || scheduleLoading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading || scheduleLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={!filteredStudents.length}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <FileSpreadsheet size={16} />
            Export Excel
          </button>

          <button
            onClick={printCards}
            disabled={!filteredStudents.length}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Printer size={16} />
            Print Admit Cards
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="no-print flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="no-print grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Users className="text-indigo-600" size={22} />
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {students.filter((s) => s.status !== "Inactive").length}
          </p>
          <p className="text-sm text-slate-500">Active Students</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <GraduationCap className="text-emerald-600" size={22} />
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {filteredStudents.length}
          </p>
          <p className="text-sm text-slate-500">Eligible Students</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <CalendarDays className="text-amber-600" size={22} />
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {schedules.length}
          </p>
          <p className="text-sm text-slate-500">Exam Subjects</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Award className="text-purple-600" size={22} />
          <p className="mt-3 text-2xl font-bold text-slate-800">
            {exams.length}
          </p>
          <p className="text-sm text-slate-500">Total Examinations</p>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-800">
          Select Examination & Students
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Examination *
            </label>

            <select
              value={examId}
              onChange={(e) => {
                setExamId(e.target.value);
                setSearch("");
                setClassFilter("All");
                setSectionFilter("All");
                setLogoError(false);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">Select Examination</option>

              {exams.map((exam) => (
                <option key={getId(exam)} value={getId(exam)}>
                  {exam.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Class
            </label>

            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setSectionFilter("All");
              }}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All Classes</option>

              {availableClasses.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Section
            </label>

            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="All">All Sections</option>

              {availableSections.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Search Student
            </label>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, roll or admission no."
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {selectedExam && (
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 rounded-lg bg-indigo-50 p-3 text-sm text-slate-700">
            <span>
              <strong>Exam:</strong> {selectedExam.name}
            </span>
            <span>
              <strong>Class:</strong> {examClass || "Multiple"}
            </span>
            <span>
              <strong>Section:</strong> {examSection || "All"}
            </span>
            <span>
              <strong>Session:</strong> {examSession || "As per student"}
            </span>
          </div>
        )}
      </div>

      {/* Loading */}
      {(loading || scheduleLoading) && (
        <div className="no-print rounded-xl border bg-white p-10 text-center text-slate-500">
          <RefreshCw className="mx-auto animate-spin text-indigo-600" size={30} />
          <p className="mt-3 text-sm">Loading admit card information...</p>
        </div>
      )}

      {/* Empty state */}
      {!loading &&
        !scheduleLoading &&
        examId &&
        !error &&
        filteredStudents.length === 0 && (
          <div className="no-print rounded-xl border border-dashed bg-white p-10 text-center">
            <Users className="mx-auto text-slate-300" size={40} />
            <h3 className="mt-3 font-bold text-slate-700">
              No Eligible Students Found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Check the examination class, section and student records.
            </p>
          </div>
        )}

      {!examId && !loading && (
        <div className="no-print rounded-xl border border-dashed bg-white p-10 text-center">
          <School className="mx-auto text-slate-300" size={42} />
          <h3 className="mt-3 font-bold text-slate-700">
            Select an Examination
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Select an examination to generate student admit cards.
          </p>
        </div>
      )}

      {/* Printable Admit Cards */}
      {!loading && !scheduleLoading && examId && (
        <div className="admit-print space-y-6">
          {filteredStudents.map((student) => {
            const studentSchedules = getStudentSchedules(student);

            return (
              <article
                key={student._id}
                className="admit-card mx-auto max-w-3xl rounded-lg border-2 border-indigo-900 bg-white p-5 shadow-sm md:p-8"
              >
                {/* School heading */}
                <div className="border-b-2 border-indigo-900 pb-4">
                  <div className="flex items-center justify-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden">
                      {!logoError ? (
                        <Image
                          src={SCHOOL_LOGO}
                          alt="School Logo"
                          width={80}
                          height={80}
                          className="h-20 w-20 object-contain"
                          onError={() => setLogoError(true)}
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-indigo-900 text-indigo-900">
                          <School size={34} />
                        </div>
                      )}
                    </div>

                    <div className="text-center">
                      <h2 className="text-xl font-extrabold uppercase tracking-wide text-indigo-950 md:text-2xl">
                        {SCHOOL_NAME}
                      </h2>

                      <p className="mt-1 flex items-center justify-center gap-1 text-xs text-slate-600">
                        <MapPin size={12} />
                        {SCHOOL_ADDRESS}
                      </p>

                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        OFFICIAL EXAMINATION DOCUMENT
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 text-center">
                    <span className="inline-block rounded-md bg-indigo-900 px-8 py-2 text-lg font-bold tracking-widest text-white">
                      ADMIT CARD
                    </span>

                    <p className="mt-2 text-base font-bold text-slate-800">
                      {selectedExam?.name || "Examination"}
                    </p>

                    <p className="text-sm text-slate-600">
                      {selectedExam?.type || "Examination"}{" "}
                      {examSession ? `| ${examSession}` : ""}
                    </p>
                  </div>
                </div>

                {/* Student details */}
                <div className="mt-6 flex flex-col-reverse gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="grid flex-1 grid-cols-1 gap-x-5 gap-y-3 text-sm sm:grid-cols-2">
                    <p>
                      <strong>Student Name:</strong>
                      <br />
                      {getStudentName(student)}
                    </p>

                    <p>
                      <strong>Admission No:</strong>
                      <br />
                      {student.admissionNo || "-"}
                    </p>

                    <p>
                      <strong>Roll Number:</strong>
                      <br />
                      {student.rollNo || "-"}
                    </p>

                    <p>
                      <strong>Father's Name:</strong>
                      <br />
                      {student.fatherName || "-"}
                    </p>

                    <p>
                      <strong>Class:</strong>
                      <br />
                      {student.className || "-"}
                    </p>

                    <p>
                      <strong>Section:</strong>
                      <br />
                      {student.section || "-"}
                    </p>

                    <p>
                      <strong>Session:</strong>
                      <br />
                      {student.session || examSession || "-"}
                    </p>

                    <p>
                      <strong>Contact:</strong>
                      <br />
                      {student.phone || "-"}
                    </p>
                  </div>

                  <div className="flex h-32 w-28 shrink-0 items-center justify-center self-center overflow-hidden border-2 border-slate-400 bg-slate-50 sm:self-start">
                    {student.photo ? (
                      <img
                        src={student.photo}
                        alt={getStudentName(student)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="text-center text-slate-400">
                        <Users className="mx-auto" size={28} />
                        <span className="mt-1 block text-xs">Student Photo</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Schedule */}
                <div className="mt-7">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-bold text-indigo-950">
                      EXAMINATION TIMETABLE
                    </h3>
                    <span className="text-xs text-slate-500">
                      {studentSchedules.length} Subjects
                    </span>
                  </div>

                  <div className="overflow-hidden">
                    <table className="schedule-table w-full border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-indigo-100">
                          <th className="border border-slate-400 p-2 text-left">
                            Date
                          </th>
                          <th className="border border-slate-400 p-2 text-left">
                            Subject
                          </th>
                          <th className="border border-slate-400 p-2 text-left">
                            Start
                          </th>
                          <th className="border border-slate-400 p-2 text-left">
                            End
                          </th>
                          <th className="border border-slate-400 p-2 text-left">
                            Room
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {studentSchedules.map((schedule) => (
                          <tr key={schedule._id}>
                            <td className="border border-slate-400 p-2">
                              {formatDate(schedule.examDate)}
                            </td>
                            <td className="border border-slate-400 p-2 font-medium">
                              {getName(schedule.subjectId) || "-"}
                            </td>
                            <td className="border border-slate-400 p-2">
                              {schedule.startTime || "-"}
                            </td>
                            <td className="border border-slate-400 p-2">
                              {schedule.endTime || "-"}
                            </td>
                            <td className="border border-slate-400 p-2">
                              {schedule.room || "-"}
                            </td>
                          </tr>
                        ))}

                        {!studentSchedules.length && (
                          <tr>
                            <td
                              colSpan={5}
                              className="border border-slate-400 p-3 text-center"
                            >
                              No examination schedule available for this student.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Instructions */}
                <div className="mt-6 rounded-lg border border-slate-300 p-4">
                  <h3 className="mb-2 text-sm font-bold text-indigo-950">
                    IMPORTANT INSTRUCTIONS
                  </h3>

                  <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
                    <li>
                      Bring this admit card on every examination day.
                    </li>
                    <li>
                      Reach the examination hall at least 15 minutes before
                      the scheduled time.
                    </li>
                    <li>
                      Carry the required stationery and follow examination
                      rules.
                    </li>
                    <li>
                      Do not bring prohibited materials into the examination
                      hall.
                    </li>
                    <li>
                      Follow all instructions given by examination staff.
                    </li>
                  </ol>
                </div>

                {/* Signatures */}
                <div className="mt-14 grid grid-cols-2 gap-8 text-center text-xs font-semibold text-slate-800">
                  <div>
                    <div className="mx-auto mb-2 w-36 border-t border-slate-700" />
                    Class Teacher Signature
                  </div>

                  <div>
                    <div className="mx-auto mb-2 w-36 border-t border-slate-700" />
                    Principal Signature
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-300 pt-2 text-center text-[10px] text-slate-500">
                  {SCHOOL_NAME} | {SCHOOL_ADDRESS}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
