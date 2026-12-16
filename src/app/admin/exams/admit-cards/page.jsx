
"use client";

import { useEffect, useMemo, useState } from "react";
import { examRequest, schoolRequest, extractList } from "@/lib/examApi";
import {
  Search,
  RefreshCw,
  Printer,
  FileSpreadsheet,
  AlertCircle,
} from "lucide-react";

export default function AdmitCardsPage() {
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [examId, setExamId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadInitialData() {
    try {
      setLoading(true);
      setError("");

      const [examData, studentData] = await Promise.all([
        examRequest("/"),
        schoolRequest("/students"),
      ]);

      const examList = extractList(examData, ["exams"]);
      const studentList = extractList(studentData, [
        "students",
        "data",
        "records",
      ]);

      setExams(examList);
      setStudents(studentList);

      if (examList.length && !examId) {
        setExamId(examList[0]._id);
      }
    } catch (err) {
      setError(err.message || "Exams ya students load nahi ho sake.");
    } finally {
      setLoading(false);
    }
  }

  async function loadSchedule(id) {
    if (!id) {
      setSchedules([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await examRequest(`/${id}/schedule`);
      setSchedules(extractList(data, ["schedules"]));
    } catch (err) {
      setSchedules([]);
      setError(err.message || "Exam schedule load nahi hua.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (examId) loadSchedule(examId);
  }, [examId]);

  const selectedExam = exams.find((item) => item._id === examId);

  const className = useMemo(() => {
    const value = selectedExam?.classId;
    if (value && typeof value === "object") {
      return value.name || value.className || "";
    }
    return "";
  }, [selectedExam]);

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase().trim();

    return students.filter((student) => {
      const studentName =
        `${student.firstName || ""} ${student.lastName || ""}`.trim();

      const matchesSearch =
        !query ||
        studentName.toLowerCase().includes(query) ||
        String(student.admissionNo || "").toLowerCase().includes(query) ||
        String(student.rollNo || "").toLowerCase().includes(query);

      const matchesClass =
        !className ||
        String(student.className || "").toLowerCase() ===
          String(className).toLowerCase();

      return (
        student.status !== "Inactive" &&
        matchesSearch &&
        matchesClass
      );
    });
  }, [students, search, className]);

  function printCards() {
    window.print();
  }

  function exportCSV() {
    const rows = [
      ["Admission No", "Roll No", "Student Name", "Father Name", "Class", "Section", "Session"],
      ...filteredStudents.map((student) => [
        student.admissionNo || "",
        student.rollNo || "",
        `${student.firstName || ""} ${student.lastName || ""}`.trim(),
        student.fatherName || "",
        student.className || "",
        student.section || "",
        student.session || "",
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "admit-card-students.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          .admit-print, .admit-print * { visibility: visible; }
          .admit-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print { display: none !important; }
          .admit-card {
            page-break-after: always;
            break-after: page;
          }
        }
      `}</style>

      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admit Cards</h1>
          <p className="mt-1 text-sm text-gray-500">
            Generate and print examination admit cards.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadInitialData}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={exportCSV}
            disabled={!filteredStudents.length}
            className="flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            <FileSpreadsheet size={16} /> Export Excel
          </button>
          <button
            onClick={printCards}
            disabled={!filteredStudents.length}
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            <Printer size={16} /> Print Admit Cards
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 no-print">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Total Students</p>
          <p className="mt-2 text-2xl font-bold">{students.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Eligible Students</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {filteredStudents.length}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Exam Subjects</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {schedules.length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row no-print">
        <select
          value={examId}
          onChange={(e) => setExamId(e.target.value)}
          className="w-full rounded-lg border p-3 text-sm md:max-w-md"
        >
          <option value="">Select Examination</option>
          {exams.map((exam) => (
            <option key={exam._id} value={exam._id}>
              {exam.name}
            </option>
          ))}
        </select>

        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3.5 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, admission no. or roll no."
            className="w-full rounded-lg border py-3 pl-10 pr-3 text-sm"
          />
        </div>
      </div>

      {error && (
        <div className="flex gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 no-print">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {loading && (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500 no-print">
          Loading...
        </div>
      )}

      {!loading && !error && examId && filteredStudents.length === 0 && (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500 no-print">
          Is examination ke liye koi matching student nahi mila.
        </div>
      )}

      <div className="admit-print space-y-6">
        {filteredStudents.map((student) => (
          <div
            key={student._id}
            className="admit-card mx-auto max-w-3xl border-2 border-blue-900 bg-white p-5 md:p-8"
          >
            <div className="border-b-2 border-blue-900 pb-4 text-center">
              <h2 className="text-2xl font-bold uppercase text-blue-900">
                Adarsha Markaz Academy
              </h2>
              <p className="text-sm text-gray-600">
                Laharighat, Morigaon, Assam
              </p>
              <h3 className="mt-4 text-xl font-bold">ADMIT CARD</h3>
              <p className="mt-1 font-semibold">
                {selectedExam?.name || "Examination"}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-5 sm:flex-row sm:justify-between">
              <div className="grid flex-1 grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <p><strong>Student Name:</strong> {student.firstName} {student.lastName}</p>
                <p><strong>Admission No:</strong> {student.admissionNo}</p>
                <p><strong>Roll No:</strong> {student.rollNo}</p>
                <p><strong>Father Name:</strong> {student.fatherName}</p>
                <p><strong>Class:</strong> {student.className}</p>
                <p><strong>Section:</strong> {student.section}</p>
                <p><strong>Session:</strong> {student.session}</p>
                <p><strong>Phone:</strong> {student.phone}</p>
              </div>

              <div className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden border bg-gray-50">
                {student.photo ? (
                  <img
                    src={student.photo}
                    alt="Student"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-gray-400">Photo</span>
                )}
              </div>
            </div>

            <div className="mt-7">
              <h4 className="mb-3 font-bold text-blue-900">
                Examination Schedule
              </h4>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-blue-50">
                    {["Date", "Subject", "Start Time", "End Time", "Room"].map((item) => (
                      <th key={item} className="border border-gray-400 p-2 text-left">
                        {item}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((schedule) => {
                    const subject =
                      schedule.subjectId && typeof schedule.subjectId === "object"
                        ? schedule.subjectId
                        : {};
                    return (
                      <tr key={schedule._id}>
                        <td className="border border-gray-400 p-2">
                          {schedule.examDate
                            ? new Date(schedule.examDate).toLocaleDateString("en-IN")
                            : "-"}
                        </td>
                        <td className="border border-gray-400 p-2">
                          {subject.name || subject.subjectName || "-"}
                        </td>
                        <td className="border border-gray-400 p-2">
                          {schedule.startTime || "-"}
                        </td>
                        <td className="border border-gray-400 p-2">
                          {schedule.endTime || "-"}
                        </td>
                        <td className="border border-gray-400 p-2">
                          {schedule.room || "-"}
                        </td>
                      </tr>
                    );
                  })}
                  {!schedules.length && (
                    <tr>
                      <td colSpan={5} className="border p-3 text-center">
                        Exam schedule not added yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 text-sm">
              <strong>Instructions:</strong>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                <li>Bring this admit card on every examination day.</li>
                <li>Reach the examination hall before the scheduled time.</li>
                <li>Follow the instructions given by the examination staff.</li>
              </ol>
            </div>

            <div className="mt-16 text-right text-sm">
              <div className="ml-auto w-44 border-t border-gray-700 pt-2 text-center">
                Principal Signature
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
