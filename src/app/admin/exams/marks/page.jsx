
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Save,
  ClipboardList,
  BookOpen,
  GraduationCap,
  RefreshCw,
  Search,
  Download,
  Printer,
  CheckCircle2,
  AlertCircle,
  Users,
  Award,
  FileSpreadsheet,
} from "lucide-react";

import { examRequest, schoolRequest, extractList } from "@/lib/examApi";

const getId = (value) => {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || value.id || "");
  return String(value);
};

const getName = (value) => {
  if (!value) return "";
  if (typeof value === "object") return value.name || value.title || "";
  return String(value);
};

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const getStudentName = (student) => {
  if (!student) return "Unknown Student";

  return (
    student.name ||
    student.fullName ||
    [student.firstName, student.lastName].filter(Boolean).join(" ") ||
    "Unknown Student"
  );
};

const getRollNumber = (student) =>
  student?.rollNo ?? student?.rollNumber ?? "";

const getAdmissionNumber = (student) =>
  student?.admissionNo || student?.admissionNumber || "-";

const getGrade = (percentage) => {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 33) return "C";
  return "F";
};

const getPercentage = (obtained, total) => {
  if (!total || total <= 0) return 0;
  return (Number(obtained || 0) / Number(total)) * 100;
};

const escapeCsv = (value) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

export default function MarksEntryPage() {
  const [exams, setExams] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [students, setStudents] = useState([]);

  const [examId, setExamId] = useState("");
  const [scheduleId, setScheduleId] = useState("");

  const [marks, setMarks] = useState({});
  const [remarks, setRemarks] = useState({});

  const [search, setSearch] = useState("");
  const [loadingExams, setLoadingExams] = useState(false);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [lastSaved, setLastSaved] = useState("");

  const selectedExam = useMemo(
    () => exams.find((exam) => getId(exam) === examId),
    [exams, examId]
  );

  const selectedSchedule = useMemo(
    () => schedules.find((item) => getId(item) === scheduleId),
    [schedules, scheduleId]
  );

  const className = getName(selectedSchedule?.classId);
  const sectionName = getName(selectedSchedule?.sectionId);
  const subjectName = getName(selectedSchedule?.subjectId);

  const totalMarks = Number(selectedSchedule?.totalMarks || 0);
  const passingMarks = Number(selectedSchedule?.passingMarks || 0);

  // Load examinations
  const loadExams = useCallback(async () => {
    setLoadingExams(true);
    setError("");

    try {
      const response = await examRequest("/");

      if (response?.success === false) {
        throw new Error(response.message || "Unable to load exams");
      }

      const list = extractList(response, ["exams", "data"]);
      setExams(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Failed to load examinations");
    } finally {
      setLoadingExams(false);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  // Load schedules for selected exam
  const loadSchedules = useCallback(async () => {
    if (!examId) {
      setSchedules([]);
      setScheduleId("");
      return;
    }

    setLoadingSchedules(true);
    setError("");
    setScheduleId("");
    setSchedules([]);
    setStudents([]);
    setMarks({});
    setRemarks({});

    try {
      const response = await examRequest(`/${examId}/schedule`);

      if (response?.success === false) {
        throw new Error(response.message || "Unable to load exam schedules");
      }

      const list = extractList(response, ["schedules", "data"]);
      setSchedules(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || "Failed to load schedules");
    } finally {
      setLoadingSchedules(false);
    }
  }, [examId]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  // Load all students and filter by actual Student model fields
  const loadStudentsAndMarks = useCallback(async () => {
    if (!examId || !scheduleId || !selectedSchedule) {
      setStudents([]);
      setMarks({});
      setRemarks({});
      return;
    }

    setLoadingStudents(true);
    setError("");
    setSuccess("");

    try {
      const studentResponse = await schoolRequest("students");

      if (studentResponse?.success === false) {
        throw new Error(
          studentResponse.message || "Unable to load students"
        );
      }

      const allStudents = extractList(studentResponse, [
        "students",
        "data",
      ]);

      if (!Array.isArray(allStudents)) {
        throw new Error("Invalid student data received from server");
      }

      const selectedClassName = normalize(className);
      const selectedSectionName = normalize(sectionName);

      const filteredStudents = allStudents
        .filter((student) => {
          const sameClass =
            normalize(student.className) === selectedClassName;

          // If schedule has no section, include all sections of this class.
          const sameSection =
            !selectedSectionName ||
            normalize(student.section) === selectedSectionName;

          return (
            sameClass &&
            sameSection &&
            normalize(student.status || "Active") === "active"
          );
        })
        .sort((a, b) => {
          const rollA = Number(getRollNumber(a)) || 0;
          const rollB = Number(getRollNumber(b)) || 0;

          if (rollA !== rollB) return rollA - rollB;

          return getStudentName(a).localeCompare(getStudentName(b));
        });

      setStudents(filteredStudents);

      // Load previously saved marks
      const marksResponse = await examRequest(
        `/${examId}/marks?${new URLSearchParams({ scheduleId })}`
      );

      if (marksResponse?.success === false) {
        throw new Error(
          marksResponse.message || "Unable to load existing marks"
        );
      }

      const existingResults = extractList(marksResponse, [
        "results",
        "marks",
        "data",
      ]);

      const nextMarks = {};
      const nextRemarks = {};

      (Array.isArray(existingResults) ? existingResults : []).forEach(
        (result) => {
          const studentId = getId(result.studentId);

          if (!studentId) return;

          nextMarks[studentId] = String(result.marksObtained ?? "");
          nextRemarks[studentId] = result.remarks || "";
        }
      );

      setMarks(nextMarks);
      setRemarks(nextRemarks);
    } catch (err) {
      setError(err.message || "Failed to load students and marks");
    } finally {
      setLoadingStudents(false);
    }
  }, [
    examId,
    scheduleId,
    selectedSchedule,
    className,
    sectionName,
  ]);

  useEffect(() => {
    loadStudentsAndMarks();
  }, [loadStudentsAndMarks]);

  const filteredStudents = useMemo(() => {
    const keyword = normalize(search);

    if (!keyword) return students;

    return students.filter((student) => {
      const searchable = [
        getStudentName(student),
        getRollNumber(student),
        getAdmissionNumber(student),
        student.fatherName,
        student.phone,
      ]
        .map(normalize)
        .join(" ");

      return searchable.includes(keyword);
    });
  }, [students, search]);

  const getStudentMark = (studentId) => marks[studentId] ?? "";

  const updateMark = (studentId, value) => {
    setMarks((previous) => ({
      ...previous,
      [studentId]: value,
    }));

    setSuccess("");
  };

  const updateRemark = (studentId, value) => {
    setRemarks((previous) => ({
      ...previous,
      [studentId]: value,
    }));
  };

  const getMarkStatus = (studentId) => {
    const value = marks[studentId];

    if (value === undefined || value === "") return "Pending";

    const obtained = Number(value);

    if (!Number.isFinite(obtained) || obtained < 0 || obtained > totalMarks) {
      return "Invalid";
    }

    return obtained >= passingMarks ? "Pass" : "Fail";
  };

  const enteredCount = students.filter(
    (student) =>
      marks[getId(student)] !== undefined &&
      marks[getId(student)] !== ""
  ).length;

  const passCount = students.filter(
    (student) => getMarkStatus(getId(student)) === "Pass"
  ).length;

  const failCount = students.filter(
    (student) => getMarkStatus(getId(student)) === "Fail"
  ).length;

  const pendingCount = students.length - enteredCount;

  const averagePercentage = useMemo(() => {
    const valid = students
      .map((student) => {
        const value = marks[getId(student)];

        if (value === undefined || value === "") return null;

        const number = Number(value);

        if (
          !Number.isFinite(number) ||
          number < 0 ||
          number > totalMarks
        ) {
          return null;
        }

        return getPercentage(number, totalMarks);
      })
      .filter((value) => value !== null);

    if (!valid.length) return 0;

    return valid.reduce((sum, value) => sum + value, 0) / valid.length;
  }, [students, marks, totalMarks]);

  const validateMarks = () => {
    if (!examId) {
      setError("Please select an examination.");
      return false;
    }

    if (!scheduleId || !selectedSchedule) {
      setError("Please select an exam schedule.");
      return false;
    }

    if (!students.length) {
      setError("No active students found for this class and section.");
      return false;
    }

    if (!totalMarks || totalMarks <= 0) {
      setError("Schedule has an invalid total marks value.");
      return false;
    }

    const invalidStudent = students.find((student) => {
      const value = marks[getId(student)];

      if (value === undefined || value === "") return false;

      const number = Number(value);

      return (
        !Number.isFinite(number) ||
        number < 0 ||
        number > totalMarks
      );
    });

    if (invalidStudent) {
      setError(
        `Invalid marks for ${getStudentName(invalidStudent)}. Marks must be between 0 and ${totalMarks}.`
      );
      return false;
    }

    return true;
  };

  const saveMarks = async () => {
    setError("");
    setSuccess("");

    if (!validateMarks()) return;

    const entries = students
      .filter((student) => {
        const value = marks[getId(student)];
        return value !== undefined && value !== "";
      })
      .map((student) => ({
        studentId: getId(student),
        marksObtained: Number(marks[getId(student)]),
        remarks: remarks[getId(student)] || "",
      }));

    if (!entries.length) {
      setError("Please enter marks for at least one student.");
      return;
    }

    setSaving(true);

    try {
      const response = await examRequest(`/${examId}/marks`, {
        method: "POST",
        body: JSON.stringify({
          scheduleId,
          marks: entries,
        }),
      });

      if (response?.success === false) {
        throw new Error(response.message || "Failed to save marks");
      }

      setSuccess(
        response?.message ||
          `Marks saved successfully for ${entries.length} students.`
      );

      setLastSaved(new Date().toLocaleString("en-IN"));
    } catch (err) {
      setError(err.message || "Unable to save marks");
    } finally {
      setSaving(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    setError("");
    setSuccess("");

    try {
      if (!examId) {
        await loadExams();
      } else if (!scheduleId) {
        await loadSchedules();
      } else {
        await loadStudentsAndMarks();
      }
    } finally {
      setRefreshing(false);
    }
  };

  const exportCsv = () => {
    if (!students.length || !selectedSchedule) return;

    const rows = [
      [
        "Roll No",
        "Admission No",
        "Student Name",
        "Father Name",
        "Class",
        "Section",
        "Subject",
        "Marks Obtained",
        "Total Marks",
        "Percentage",
        "Grade",
        "Result",
        "Remarks",
      ],
      ...students.map((student) => {
        const id = getId(student);
        const value = marks[id];
        const obtained = value === "" || value === undefined
          ? ""
          : Number(value);
        const percentage =
          obtained === "" ? "" : getPercentage(obtained, totalMarks);
        const status = getMarkStatus(id);

        return [
          getRollNumber(student),
          getAdmissionNumber(student),
          getStudentName(student),
          student.fatherName || "",
          className,
          student.section || "",
          subjectName,
          obtained,
          totalMarks,
          percentage === "" ? "" : percentage.toFixed(2),
          percentage === "" ? "" : getGrade(percentage),
          status,
          remarks[id] || "",
        ];
      }),
    ];

    const csv = rows
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Marks-${selectedExam?.name || "Exam"}-${subjectName || "Subject"}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const printMarks = () => {
    window.print();
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 md:p-6">
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }

          .no-print {
            display: none !important;
          }

          .print-area {
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }

          .print-table {
            width: 100% !important;
            border-collapse: collapse !important;
          }

          .print-table th,
          .print-table td {
            border: 1px solid #999 !important;
            padding: 7px !important;
            color: #000 !important;
            font-size: 10px !important;
          }

          .print-table input {
            border: none !important;
            padding: 0 !important;
            color: #000 !important;
            background: transparent !important;
          }

          @page {
            size: landscape;
            margin: 12mm;
          }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-3 text-white shadow-lg">
              <ClipboardList size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Marks Entry
              </h1>
              <p className="text-sm text-slate-500">
                Enter, manage and save examination marks
              </p>
            </div>
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={refreshData}
            disabled={refreshing || loadingStudents}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportCsv}
            disabled={!students.length}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download size={16} />
            Export Excel / CSV
          </button>

          <button
            onClick={printMarks}
            disabled={!students.length}
            className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-50"
          >
            <Printer size={16} />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Selection */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <BookOpen className="text-indigo-600" size={20} />
          <h2 className="font-bold text-slate-800">
            Examination Selection
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Examination *
            </label>

            <select
              value={examId}
              onChange={(e) => {
                setExamId(e.target.value);
                setSearch("");
                setError("");
                setSuccess("");
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">Choose Examination</option>
              {exams.map((exam) => (
                <option key={getId(exam)} value={getId(exam)}>
                  {exam.name} ({exam.type || "Exam"})
                </option>
              ))}
            </select>

            {loadingExams && (
              <p className="mt-1 text-xs text-slate-500">
                Loading examinations...
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Subject / Schedule *
            </label>

            <select
              value={scheduleId}
              onChange={(e) => {
                setScheduleId(e.target.value);
                setSearch("");
                setError("");
                setSuccess("");
              }}
              disabled={!examId || loadingSchedules}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
            >
              <option value="">
                {loadingSchedules
                  ? "Loading schedules..."
                  : "Choose Subject"}
              </option>

              {schedules.map((schedule) => (
                <option key={getId(schedule)} value={getId(schedule)}>
                  {getName(schedule.subjectId)}
                  {schedule.examDate
                    ? ` — ${new Date(schedule.examDate).toLocaleDateString("en-IN")}`
                    : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedSchedule && (
          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-indigo-50 p-4 md:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">Class</p>
              <p className="mt-1 font-bold text-slate-800">
                {className || "-"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Section</p>
              <p className="mt-1 font-bold text-slate-800">
                {sectionName || "All Sections"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Total Marks</p>
              <p className="mt-1 font-bold text-slate-800">
                {totalMarks || "-"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Passing Marks</p>
              <p className="mt-1 font-bold text-slate-800">
                {passingMarks || "-"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Statistics */}
      {scheduleId && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <Users className="text-indigo-600" size={21} />
              <span className="text-xs text-slate-400">Students</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-800">
              {students.length}
            </p>
            <p className="text-xs text-slate-500">Total students</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <ClipboardList className="text-blue-600" size={21} />
              <span className="text-xs text-slate-400">Entered</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-800">
              {enteredCount}
            </p>
            <p className="text-xs text-slate-500">Marks entered</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <CheckCircle2 className="text-emerald-600" size={21} />
              <span className="text-xs text-slate-400">Pass</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-emerald-600">
              {passCount}
            </p>
            <p className="text-xs text-slate-500">Passed students</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <AlertCircle className="text-red-600" size={21} />
              <span className="text-xs text-slate-400">Fail</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-red-600">
              {failCount}
            </p>
            <p className="text-xs text-slate-500">Failed students</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <Award className="text-amber-600" size={21} />
              <span className="text-xs text-slate-400">Average</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-800">
              {averagePercentage.toFixed(1)}%
            </p>
            <p className="text-xs text-slate-500">
              Pending: {pendingCount}
            </p>
          </div>
        </div>
      )}

      {/* Marks Table */}
      {scheduleId && (
        <div className="print-area overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="text-indigo-600" size={21} />
                <h2 className="font-bold text-slate-800">
                  Student Marks Registry
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {selectedExam?.name || "Examination"} / {subjectName || "Subject"}
                {" "} / {className || "Class"}
                {sectionName ? ` / ${sectionName}` : ""}
              </p>

              {lastSaved && (
                <p className="mt-1 text-xs text-emerald-600">
                  Last saved: {lastSaved}
                </p>
              )}
            </div>

            <div className="no-print relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 md:w-72"
              />
            </div>
          </div>

          {loadingStudents ? (
            <div className="p-12 text-center">
              <RefreshCw
                className="mx-auto animate-spin text-indigo-600"
                size={30}
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading students and existing marks...
              </p>
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="mx-auto text-slate-300" size={42} />
              <h3 className="mt-3 font-semibold text-slate-700">
                No Students Found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                No active students match this schedule's class and section.
                Please check the student's className and section values.
              </p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No students match your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="print-table w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-4">#</th>
                    <th className="px-4 py-4">Roll No.</th>
                    <th className="px-4 py-4">Admission No.</th>
                    <th className="px-4 py-4">Student Name</th>
                    <th className="px-4 py-4">Father Name</th>
                    <th className="px-4 py-4">Marks Obtained</th>
                    <th className="px-4 py-4">Percentage</th>
                    <th className="px-4 py-4">Grade</th>
                    <th className="px-4 py-4">Result</th>
                    <th className="no-print px-4 py-4">Remarks</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((student, index) => {
                    const id = getId(student);
                    const value = marks[id] ?? "";
                    const hasValue = value !== "";
                    const obtained = Number(value);
                    const valid =
                      hasValue &&
                      Number.isFinite(obtained) &&
                      obtained >= 0 &&
                      obtained <= totalMarks;

                    const percentage = valid
                      ? getPercentage(obtained, totalMarks)
                      : null;

                    const status = getMarkStatus(id);

                    return (
                      <tr
                        key={id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 text-slate-500">
                          {students.indexOf(student) + 1}
                        </td>

                        <td className="px-4 py-3 font-semibold text-slate-700">
                          {getRollNumber(student) || "-"}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {getAdmissionNumber(student)}
                        </td>

                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-800">
                            {getStudentName(student)}
                          </p>
                          <p className="text-xs text-slate-400">
                            {student.phone || ""}
                          </p>
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {student.fatherName || "-"}
                        </td>

                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max={totalMarks}
                            step="0.01"
                            value={value}
                            onChange={(e) =>
                              updateMark(id, e.target.value)
                            }
                            placeholder="Enter marks"
                            className={`no-print w-28 rounded-lg border px-3 py-2 outline-none focus:ring-2 ${
                              hasValue && !valid
                                ? "border-red-400 bg-red-50 focus:ring-red-100"
                                : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-100"
                            }`}
                          />

                          <span className="hidden print:inline">
                            {value === "" ? "-" : value}
                          </span>

                          <span className="ml-1 text-xs text-slate-400">
                            / {totalMarks}
                          </span>
                        </td>

                        <td className="px-4 py-3 font-medium text-slate-700">
                          {percentage === null
                            ? "-"
                            : `${percentage.toFixed(2)}%`}
                        </td>

                        <td className="px-4 py-3">
                          {percentage === null ? (
                            "-"
                          ) : (
                            <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700">
                              {getGrade(percentage)}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {status === "Pending" ? (
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                              Pending
                            </span>
                          ) : status === "Pass" ? (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              Pass
                            </span>
                          ) : status === "Fail" ? (
                            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                              Fail
                            </span>
                          ) : (
                            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                              Invalid
                            </span>
                          )}
                        </td>

                        <td className="no-print px-4 py-3">
                          <input
                            type="text"
                            value={remarks[id] || ""}
                            onChange={(e) =>
                              updateRemark(id, e.target.value)
                            }
                            placeholder="Optional"
                            className="w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="no-print flex flex-col justify-between gap-3 border-t border-slate-200 bg-slate-50 p-5 md:flex-row md:items-center">
            <div className="text-sm text-slate-500">
              Showing {filteredStudents.length} of {students.length} students.
              {" "}Entered: {enteredCount} / {students.length}
            </div>

            <button
              onClick={saveMarks}
              disabled={saving || loadingStudents || !students.length}
              className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Saving Marks..." : "Save Marks"}
            </button>
          </div>
        </div>
      )}

      {!scheduleId && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileSpreadsheet
            size={45}
            className="mx-auto text-slate-300"
          />
          <h3 className="mt-4 font-bold text-slate-700">
            Select an Examination and Subject
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Choose an examination and its schedule above to load students
            and enter their marks.
          </p>
        </div>
      )}
    </div>
  );
}
