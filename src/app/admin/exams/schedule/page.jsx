
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  Clock3,
  BookOpen,
  Plus,
  X,
  RefreshCw,
  ClipboardList,
  CheckCircle2,
  Download,
  Printer,
  Eye,
  ArrowUpDown,
  FileSpreadsheet,
} from "lucide-react";
import {
  examRequest,
  schoolRequest,
  extractList,
} from "@/lib/examApi";

const EMPTY_FORM = {
  subjectId: "",
  date: "",
  startTime: "09:00",
  endTime: "12:00",
  room: "",
  totalMarks: "100",
  passingMarks: "33",
  instructions: "",
};

const field =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function dateText(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function downloadCSV(rows, filename) {
  const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ExamSchedulePage() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");

  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [viewItem, setViewItem] = useState(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const selectedExam = exams.find((exam) => exam._id === examId);

  const loadInitial = useCallback(async () => {
    setInitialLoading(true);
    setError("");

    try {
      const [examData, classData] = await Promise.all([
        examRequest("/"),
        schoolRequest("classes"),
      ]);

      const examList = extractList(examData, ["exams"]);
      const classList = extractList(classData, ["classes"]);

      setExams(examList);
      setClasses(classList);

      setExamId((current) =>
        current && examList.some((exam) => exam._id === current)
          ? current
          : examList[0]?._id || ""
      );

      setClassId((current) =>
        current && classList.some((item) => item._id === current)
          ? current
          : classList[0]?._id || ""
      );
    } catch (e) {
      setError(e.message || "Exams aur classes load nahi huin.");
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (!classId) {
      setSubjects([]);
      setForm((current) => ({ ...current, subjectId: "" }));
      return;
    }

    let active = true;

    schoolRequest(`subjects?classId=${encodeURIComponent(classId)}`)
      .then((data) => {
        if (!active) return;

        const list = extractList(data, ["subjects"]);
        setSubjects(list);

        setForm((current) => ({
          ...current,
          subjectId: list.some(
            (subject) => subject._id === current.subjectId
          )
            ? current.subjectId
            : list[0]?._id || "",
        }));
      })
      .catch((e) => {
        if (active) {
          setSubjects([]);
          setError(e.message || "Subjects load nahi hue.");
        }
      });

    return () => {
      active = false;
    };
  }, [classId]);

  const loadSchedules = useCallback(async () => {
    if (!examId) {
      setSchedules([]);
      return;
    }

    setScheduleLoading(true);
    setError("");

    try {
      const data = await examRequest(`/${examId}/schedule`);
      setSchedules(extractList(data, ["schedules", "schedule"]));
    } catch (e) {
      setSchedules([]);
      setError(e.message || "Schedule load nahi hua.");
    } finally {
      setScheduleLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  const classSchedules = useMemo(() => {
    return schedules.filter((item) => {
      const scheduleClassId = item.classId?._id || item.classId || "";
      return !classId || String(scheduleClassId) === String(classId);
    });
  }, [schedules, classId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return [...classSchedules]
      .filter((item) => {
        const subjectName =
          item.subjectId?.name || item.subject?.name || "";
        const className = item.classId?.name || "";
        const room = item.room || "";

        return (
          subjectName.toLowerCase().includes(q) ||
          className.toLowerCase().includes(q) ||
          room.toLowerCase().includes(q) ||
          dateText(item.examDate).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const first = new Date(a.examDate).getTime() || 0;
        const second = new Date(b.examDate).getTime() || 0;
        return sortOrder === "asc" ? first - second : second - first;
      });
  }, [classSchedules, search, sortOrder]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingSchedules = classSchedules.filter((item) => {
    const date = new Date(item.examDate);
    return !Number.isNaN(date.getTime()) && date >= today;
  }).length;

  const completedSchedules = classSchedules.filter((item) => {
    const date = new Date(item.examDate);
    return !Number.isNaN(date.getTime()) && date < today;
  }).length;

  function openCreate() {
    setForm({
      ...EMPTY_FORM,
      subjectId: subjects[0]?._id || "",
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setForm(EMPTY_FORM);
  }

  async function saveSchedule(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!examId || !classId || !form.subjectId) {
      setError("Exam, class aur subject select karein.");
      return;
    }

    if (!form.date || !form.startTime || !form.endTime) {
      setError("Exam date, start time aur end time required hain.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setError("End time, start time ke baad hona chahiye.");
      return;
    }

    const total = Number(form.totalMarks);
    const passing = Number(form.passingMarks);

    if (
      form.totalMarks === "" ||
      form.passingMarks === "" ||
      !Number.isFinite(total) ||
      !Number.isFinite(passing) ||
      total < 1 ||
      passing < 0 ||
      passing > total
    ) {
      setError(
        "Total Marks kam se kam 1 hon aur Passing Marks 0 se Total Marks ke beech hon."
      );
      return;
    }

    if (selectedExam?.startDate && selectedExam?.endDate) {
      const scheduleDate = new Date(`${form.date}T00:00:00`);
      const startDate = new Date(selectedExam.startDate);
      const endDate = new Date(selectedExam.endDate);

      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);

      if (scheduleDate < startDate || scheduleDate > endDate) {
        setError(
          "Exam date selected exam ki start date aur end date ke beech honi chahiye."
        );
        return;
      }
    }

    const duplicate = schedules.some((item) => {
      const existingSubject =
        item.subjectId?._id || item.subjectId || "";
      return String(existingSubject) === String(form.subjectId);
    });

    if (duplicate) {
      setError(
        "Is exam mein ye subject pehle se scheduled hai. Duplicate schedule nahi ban sakta."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        subjectId: form.subjectId,
        examDate: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        room: form.room.trim(),
        totalMarks: total,
        passingMarks: passing,
        instructions: form.instructions.trim(),
      };

      const data = await examRequest(`/${examId}/schedule`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(data.message || "Exam schedule successfully save ho gaya.");
      closeForm();
      await loadSchedules();
    } catch (e) {
      setError(e.message || "Schedule save nahi hua.");
    } finally {
      setSaving(false);
    }
  }

  function exportSchedules() {
    const rows = [
      [
        "Exam",
        "Subject",
        "Class",
        "Exam Date",
        "Start Time",
        "End Time",
        "Total Marks",
        "Passing Marks",
        "Room",
        "Instructions",
      ],
      ...filtered.map((item) => [
        selectedExam?.name || "",
        item.subjectId?.name || item.subject?.name || "",
        item.classId?.name || "",
        dateText(item.examDate),
        item.startTime || "",
        item.endTime || "",
        item.totalMarks ?? "",
        item.passingMarks ?? "",
        item.room || "",
        item.instructions || "",
      ]),
    ];

    downloadCSV(rows, "exam-timetable.csv");
  }

  function printSchedules() {
    window.print();
  }

  const summaryCards = [
    {
      label: "Scheduled Entries",
      value: classSchedules.length,
      color: "text-indigo-600",
      icon: ClipboardList,
    },
    {
      label: "Upcoming Exams",
      value: upcomingSchedules,
      color: "text-orange-500",
      icon: CalendarDays,
    },
    {
      label: "Completed Exams",
      value: completedSchedules,
      color: "text-green-600",
      icon: CheckCircle2,
    },
    {
      label: "Available Subjects",
      value: subjects.length,
      color: "text-purple-600",
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-6">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          .print-area,
          .print-area * {
            visibility: visible !important;
          }
          .print-area {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            padding: 20px !important;
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
          .print-area table {
            width: 100%;
            border-collapse: collapse;
          }
          .print-area th,
          .print-area td {
            border: 1px solid #999 !important;
            padding: 8px !important;
            color: black !important;
          }
        }
      `}</style>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center no-print">
        <div>
          <h1 className="text-3xl font-black text-slate-800">
            Exam Schedule
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage examination timetable and subject schedule
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadInitial}
            disabled={initialLoading || scheduleLoading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                initialLoading || scheduleLoading ? "animate-spin" : ""
              }
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportSchedules}
            disabled={!filtered.length}
            className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-bold text-green-700 hover:bg-green-100 disabled:opacity-50"
          >
            <FileSpreadsheet size={17} />
            Excel / CSV
          </button>

          <button
            type="button"
            onClick={printSchedules}
            disabled={!filtered.length}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Printer size={17} />
            PDF / Print
          </button>

          <button
            type="button"
            onClick={openCreate}
            disabled={!examId || !classId || !subjects.length}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Add Schedule
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 no-print"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 no-print"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 no-print">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">
                  {card.label}
                </p>
                <Icon size={20} className={card.color} />
              </div>
              <h2 className={`mt-3 text-3xl font-black ${card.color}`}>
                {card.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm no-print">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-bold text-slate-600">
              Select Exam
            </label>
            <select
              value={examId}
              onChange={(event) => {
                setExamId(event.target.value);
                setError("");
                setSuccess("");
              }}
              className={field}
            >
              <option value="">Select exam</option>
              {exams.map((exam) => (
                <option key={exam._id} value={exam._id}>
                  {exam.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-bold text-slate-600">
              Select Class
            </label>
            <select
              value={classId}
              onChange={(event) => {
                setClassId(event.target.value);
                setError("");
                setSuccess("");
              }}
              className={field}
            >
              <option value="">Select class</option>
              {classes.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedExam && (
          <div className="mt-4 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800">
            <strong>{selectedExam.name}</strong>
            <span className="ml-2">
              {dateText(selectedExam.startDate)} – {dateText(selectedExam.endDate)}
            </span>
          </div>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={saveSchedule}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm no-print"
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-800">
                Add Schedule
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter subject, timing and marks details.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm font-bold text-slate-600">
              Subject *
              <select
                required
                value={form.subjectId}
                onChange={(event) =>
                  setForm({ ...form, subjectId: event.target.value })
                }
                className={field}
              >
                <option value="">Select subject</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name}
                    {subject.code ? ` (${subject.code})` : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-bold text-slate-600">
              Exam Date *
              <input
                required
                type="date"
                min={
                  selectedExam?.startDate
                    ? new Date(selectedExam.startDate).toISOString().slice(0, 10)
                    : undefined
                }
                max={
                  selectedExam?.endDate
                    ? new Date(selectedExam.endDate).toISOString().slice(0, 10)
                    : undefined
                }
                value={form.date}
                onChange={(event) =>
                  setForm({ ...form, date: event.target.value })
                }
                className={field}
              />
            </label>

            <label className="text-sm font-bold text-slate-600">
              Room / Hall
              <input
                value={form.room}
                onChange={(event) =>
                  setForm({ ...form, room: event.target.value })
                }
                placeholder="Room 101"
                className={field}
              />
            </label>

            <label className="text-sm font-bold text-slate-600">
              Start Time *
              <input
                required
                type="time"
                value={form.startTime}
                onChange={(event) =>
                  setForm({ ...form, startTime: event.target.value })
                }
                className={field}
              />
            </label>

            <label className="text-sm font-bold text-slate-600">
              End Time *
              <input
                required
                type="time"
                value={form.endTime}
                onChange={(event) =>
                  setForm({ ...form, endTime: event.target.value })
                }
                className={field}
              />
            </label>

            <label className="text-sm font-bold text-slate-600">
              Total Marks *
              <input
                required
                type="number"
                min="1"
                step="any"
                value={form.totalMarks}
                onChange={(event) =>
                  setForm({ ...form, totalMarks: event.target.value })
                }
                className={field}
              />
            </label>

            <label className="text-sm font-bold text-slate-600">
              Passing Marks *
              <input
                required
                type="number"
                min="0"
                step="any"
                value={form.passingMarks}
                onChange={(event) =>
                  setForm({ ...form, passingMarks: event.target.value })
                }
                className={field}
              />
            </label>

            <label className="text-sm font-bold text-slate-600 md:col-span-2 lg:col-span-3">
              Exam Instructions
              <textarea
                rows={3}
                value={form.instructions}
                onChange={(event) =>
                  setForm({ ...form, instructions: event.target.value })
                }
                placeholder="Enter instructions for this examination..."
                className={field}
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CalendarDays size={18} />
              {saving ? "Saving..." : "Save Schedule"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print-area">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList size={21} className="text-indigo-600" />
              <h2 className="text-lg font-black text-slate-800">
                Examination Timetable
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {selectedExam?.name || "Select an examination"}
              {selectedExam ? ` • ${filtered.length} entries` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search subject, class or room..."
                className="w-full text-sm outline-none sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setSortOrder((current) => current === "asc" ? "desc" : "asc")
              }
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <ArrowUpDown size={16} />
              {sortOrder === "asc" ? "Oldest first" : "Newest first"}
            </button>
          </div>
        </div>

        {initialLoading || scheduleLoading ? (
          <p className="p-8 text-center text-slate-500">
            Loading timetable...
          </p>
        ) : !examId ? (
          <p className="p-10 text-center text-slate-500">
            Pehle exam create karein aur Select Exam se choose karein.
          </p>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <BookOpen className="mx-auto mb-3 text-slate-300" size={36} />
            <p className="font-semibold text-slate-600">
              No schedules found for this exam and class.
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Add Schedule par click karke pehla timetable entry banayein.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-sm text-slate-500">
                <tr>
                  {[
                    "Subject",
                    "Class",
                    "Date",
                    "Time",
                    "Marks",
                    "Room",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-4"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => {
                  const subjectName =
                    item.subjectId?.name || item.subject?.name || "—";
                  const className = item.classId?.name || "—";

                  return (
                    <tr
                      key={item._id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          <BookOpen size={17} className="text-indigo-600" />
                          {subjectName}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {className}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {dateText(item.examDate)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <div className="flex items-center gap-2">
                          <Clock3 size={16} />
                          {item.startTime || "—"} – {item.endTime || "—"}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <span className="font-semibold">
                          {item.totalMarks ?? "—"}
                        </span>
                        <span className="text-slate-400">
                          {" "}/ {item.passingMarks ?? "—"} pass
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {item.room || "—"}
                      </td>

                      <td className="px-5 py-4 no-print">
                        <button
                          type="button"
                          onClick={() => setViewItem(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 no-print">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-800">
                  Schedule Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Examination timetable entry
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                ["Exam", selectedExam?.name || "—"],
                ["Subject", viewItem.subjectId?.name || "—"],
                ["Class", viewItem.classId?.name || "—"],
                ["Date", dateText(viewItem.examDate)],
                ["Start Time", viewItem.startTime || "—"],
                ["End Time", viewItem.endTime || "—"],
                ["Total Marks", viewItem.totalMarks ?? "—"],
                ["Passing Marks", viewItem.passingMarks ?? "—"],
                ["Room / Hall", viewItem.room || "—"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    {label}
                  </p>
                  <p className="mt-1 font-bold text-slate-800">{value}</p>
                </div>
              ))}
            </div>

            {viewItem.instructions && (
              <div className="mt-4 rounded-xl bg-indigo-50 p-4">
                <p className="text-xs font-bold text-indigo-700">
                  Instructions
                </p>
                <p className="mt-2 text-sm text-indigo-900">
                  {viewItem.instructions}
                </p>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="rounded-xl bg-slate-800 px-5 py-3 text-sm font-bold text-white hover:bg-slate-900"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
