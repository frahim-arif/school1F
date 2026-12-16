
"use client";

import { useEffect, useMemo, useState } from "react";
import { examRequest, extractList } from "@/lib/examApi";
import {
  Search,
  RefreshCw,
  Printer,
  FileSpreadsheet,
  GraduationCap,
  AlertCircle,
} from "lucide-react";

export default function MarksheetsPage() {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState("");
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadExams() {
    try {
      setLoading(true);
      setError("");
      const data = await examRequest("/");
      const list = extractList(data, ["exams"]);
      setExams(list);

      if (list.length && !selectedExam) {
        setSelectedExam(list[0]._id);
      }
    } catch (err) {
      setError(err.message || "Exams load nahi ho sake.");
    } finally {
      setLoading(false);
    }
  }

  async function loadResults(examId) {
    if (!examId) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await examRequest(`/${examId}/results`);
      setResults(extractList(data, ["results"]));
    } catch (err) {
      setResults([]);
      setError(err.message || "Marksheets load nahi ho sakin.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    if (selectedExam) loadResults(selectedExam);
  }, [selectedExam]);

  const selectedExamData = exams.find((exam) => exam._id === selectedExam);

  const filteredResults = useMemo(() => {
    const query = search.toLowerCase().trim();

    return results.filter((item) => {
      const student =
        item.studentId && typeof item.studentId === "object"
          ? item.studentId
          : {};

      const name = `${student.firstName || ""} ${student.lastName || ""}`;
      const admission = student.admissionNo || "";
      const roll = student.rollNo || "";

      return (
        !query ||
        name.toLowerCase().includes(query) ||
        String(admission).toLowerCase().includes(query) ||
        String(roll).toLowerCase().includes(query)
      );
    });
  }, [results, search]);

  const studentSheets = useMemo(() => {
    const grouped = {};

    filteredResults.forEach((result) => {
      const student =
        result.studentId && typeof result.studentId === "object"
          ? result.studentId
          : {};

      const studentKey = student._id || result.studentId || "unknown";

      if (!grouped[studentKey]) {
        grouped[studentKey] = {
          student,
          subjects: [],
        };
      }

      const schedule =
        result.scheduleId && typeof result.scheduleId === "object"
          ? result.scheduleId
          : {};

      const subject =
        schedule.subjectId && typeof schedule.subjectId === "object"
          ? schedule.subjectId
          : {};

      grouped[studentKey].subjects.push({
        subject: subject.name || subject.subjectName || "Subject",
        marks: Number(result.marksObtained || 0),
        total: Number(result.totalMarks || schedule.totalMarks || 0),
        percentage: Number(result.percentage || 0),
        grade: result.grade || "-",
        remarks: result.remarks || "",
        status: result.status || "Draft",
      });
    });

    return Object.values(grouped);
  }, [filteredResults]);

  function printMarksheets() {
    window.print();
  }

  function exportCSV() {
    const rows = [
      [
        "Admission No",
        "Roll No",
        "Student Name",
        "Father Name",
        "Subject",
        "Marks Obtained",
        "Total Marks",
        "Percentage",
        "Grade",
        "Status",
      ],
    ];

    filteredResults.forEach((result) => {
      const student =
        result.studentId && typeof result.studentId === "object"
          ? result.studentId
          : {};

      const schedule =
        result.scheduleId && typeof result.scheduleId === "object"
          ? result.scheduleId
          : {};

      const subject =
        schedule.subjectId && typeof schedule.subjectId === "object"
          ? schedule.subjectId
          : {};

      rows.push([
        student.admissionNo || "",
        student.rollNo || "",
        `${student.firstName || ""} ${student.lastName || ""}`.trim(),
        student.fatherName || "",
        subject.name || subject.subjectName || "Subject",
        result.marksObtained ?? 0,
        result.totalMarks ?? schedule.totalMarks ?? 0,
        result.percentage ?? 0,
        result.grade || "",
        result.status || "",
      ]);
    });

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
    link.download = "exam-marksheets.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .marksheet-print,
          .marksheet-print * {
            visibility: visible;
          }
          .marksheet-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
          .single-marksheet {
            page-break-after: always;
            break-after: page;
          }
        }
      `}</style>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Student Marksheets</h1>
          <p className="mt-1 text-sm text-gray-500">
            View, download and print examination marksheets.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadExams}
            className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={exportCSV}
            disabled={!filteredResults.length}
            className="flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
          >
            <FileSpreadsheet size={16} /> Export Excel
          </button>
          <button
            onClick={printMarksheets}
            disabled={!studentSheets.length}
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
          >
            <Printer size={16} /> Print Marksheets
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 no-print">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Total Mark Entries</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">
            {results.length}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Students</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {studentSheets.length}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">Published Entries</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {results.filter((item) => item.status === "Published").length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row no-print">
        <select
          value={selectedExam}
          onChange={(e) => setSelectedExam(e.target.value)}
          className="w-full rounded-lg border px-3 py-3 text-sm outline-none focus:border-blue-500 md:max-w-md"
        >
          <option value="">Select Examination</option>
          {exams.map((exam) => (
            <option key={exam._id} value={exam._id}>
              {exam.name}
            </option>
          ))}
        </select>

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, admission no. or roll no."
            className="w-full rounded-lg border py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 no-print">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {loading && (
        <div className="rounded-xl border bg-white p-8 text-center text-gray-500 no-print">
          Loading...
        </div>
      )}

      {!loading && !error && !selectedExam && (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500 no-print">
          <GraduationCap className="mx-auto mb-3" size={36} />
          No examination available. Please create an exam first.
        </div>
      )}

      {!loading && !error && selectedExam && studentSheets.length === 0 && (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500 no-print">
          No marks found for this examination.
        </div>
      )}

      <div className="marksheet-print space-y-6">
        {studentSheets.map((sheet, index) => {
          const student = sheet.student;
          const totalObtained = sheet.subjects.reduce(
            (sum, subject) => sum + subject.marks,
            0
          );
          const totalMaximum = sheet.subjects.reduce(
            (sum, subject) => sum + subject.total,
            0
          );
          const percentage =
            totalMaximum > 0
              ? ((totalObtained / totalMaximum) * 100).toFixed(2)
              : "0.00";

          const passed = sheet.subjects.every(
            (subject) =>
              subject.total > 0 &&
              subject.marks >= subject.total * 0.33
          );

          return (
            <div
              key={student._id || index}
              className="single-marksheet rounded-xl border-2 border-gray-300 bg-white p-5 md:p-8"
            >
              <div className="border-b-2 border-gray-800 pb-4 text-center">
                <h2 className="text-xl font-bold uppercase tracking-wide">
                  Adarsha Markaz Academy
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Laharighat, Morigaon, Assam
                </p>
                <h3 className="mt-4 text-lg font-bold uppercase">
                  {selectedExamData?.name || "Examination"} - Marksheet
                </h3>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Student Name:</strong>{" "}
                    {`${student.firstName || ""} ${student.lastName || ""}`}
                  </p>
                  <p>
                    <strong>Admission No:</strong>{" "}
                    {student.admissionNo || "-"}
                  </p>
                  <p>
                    <strong>Roll No:</strong> {student.rollNo || "-"}
                  </p>
                  <p>
                    <strong>Father Name:</strong> {student.fatherName || "-"}
                  </p>
                </div>
                <div className="space-y-2 text-sm">
                  <p>
                    <strong>Class:</strong> {student.className || "-"}
                  </p>
                  <p>
                    <strong>Section:</strong> {student.section || "-"}
                  </p>
                  <p>
                    <strong>Session:</strong> {student.session || "-"}
                  </p>
                  <p>
                    <strong>Gender:</strong> {student.gender || "-"}
                  </p>
                </div>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-400 p-3 text-left">#</th>
                      <th className="border border-gray-400 p-3 text-left">
                        Subject
                      </th>
                      <th className="border border-gray-400 p-3">Full Marks</th>
                      <th className="border border-gray-400 p-3">Marks Obtained</th>
                      <th className="border border-gray-400 p-3">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sheet.subjects.map((subject, subjectIndex) => (
                      <tr key={subjectIndex}>
                        <td className="border border-gray-400 p-3">
                          {subjectIndex + 1}
                        </td>
                        <td className="border border-gray-400 p-3">
                          {subject.subject}
                        </td>
                        <td className="border border-gray-400 p-3 text-center">
                          {subject.total}
                        </td>
                        <td className="border border-gray-400 p-3 text-center">
                          {subject.marks}
                        </td>
                        <td className="border border-gray-400 p-3 text-center">
                          {subject.grade}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-100 font-bold">
                      <td
                        colSpan={2}
                        className="border border-gray-400 p-3 text-right"
                      >
                        Total
                      </td>
                      <td className="border border-gray-400 p-3 text-center">
                        {totalMaximum}
                      </td>
                      <td className="border border-gray-400 p-3 text-center">
                        {totalObtained}
                      </td>
                      <td className="border border-gray-400 p-3 text-center">
                        {percentage}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 sm:grid-cols-3">
                <p>
                  <strong>Percentage:</strong> {percentage}%
                </p>
                <p>
                  <strong>Result:</strong>{" "}
                  <span className={passed ? "text-green-700" : "text-red-700"}>
                    {passed ? "Pass" : "Fail"}
                  </span>
                </p>
                <p>
                  <strong>Grade:</strong>{" "}
                  {sheet.subjects.length
                    ? sheet.subjects[0].grade
                    : "-"}
                </p>
              </div>

              <div className="mt-16 grid grid-cols-2 gap-8 text-center text-sm">
                <div className="border-t border-gray-700 pt-2">
                  Class Teacher
                </div>
                <div className="border-t border-gray-700 pt-2">
                  Principal
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
