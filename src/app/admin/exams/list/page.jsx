
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  RefreshCw,
  Download,
  Printer,
  Eye,
  Pencil,
  Trash2,
  CalendarDays,
  BookOpen,
  X,
  GraduationCap,
  ClipboardList,
} from "lucide-react";

import {
  examRequest,
  schoolRequest,
  extractList,
} from "@/lib/examApi";

export default function ExamListPage() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editError, setEditError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [selectedExam, setSelectedExam] = useState(null);
  const [editingExam, setEditingExam] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    type: "Final Exam",
    classId: "",
    sectionId: "",
    startDate: "",
    endDate: "",
    status: "Upcoming",
    instructions: "",
  });

  // ----------------------------------
  // Load Exams
  // ----------------------------------

  async function loadExams() {
    setLoading(true);
    setError("");

    try {
      const response = await examRequest("/");
      const list = extractList(response, [
        "exams",
        "data",
        "results",
      ]);

      setExams(list);
    } catch (err) {
      setError(err.message || "Unable to load examinations.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExams();
  }, []);

  // ----------------------------------
  // Date Format
  // ----------------------------------

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function dateForInput(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function getClassName(exam) {
    return (
      exam.classId?.name ||
      exam.class?.name ||
      exam.className ||
      "—"
    );
  }

  function getSectionName(exam) {
    return (
      exam.sectionId?.name ||
      exam.section?.name ||
      "All Sections"
    );
  }

  // ----------------------------------
  // Search and Filter
  // ----------------------------------

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const name = exam.name || exam.examName || "";
      const className = getClassName(exam);
      const type = exam.type || "";

      const searchText = search.toLowerCase();

      const matchesSearch =
        name.toLowerCase().includes(searchText) ||
        className.toLowerCase().includes(searchText) ||
        type.toLowerCase().includes(searchText);

      const matchesStatus =
        status === "All" || exam.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [exams, search, status]);

  // ----------------------------------
  // Export CSV
  // ----------------------------------

  function exportCSV() {
    const headers = [
      "Exam Name",
      "Exam Type",
      "Class",
      "Section",
      "Start Date",
      "End Date",
      "Status",
      "Result Published",
    ];

    const rows = filteredExams.map((exam) => [
      exam.name || "",
      exam.type || "",
      getClassName(exam),
      getSectionName(exam),
      formatDate(exam.startDate),
      formatDate(exam.endDate),
      exam.status || "",
      exam.resultPublished ? "Yes" : "No",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "exam-list.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  // ----------------------------------
  // Status Style
  // ----------------------------------

  function statusStyle(value) {
    switch (value) {
      case "Completed":
        return "bg-green-100 text-green-700";

      case "Ongoing":
        return "bg-blue-100 text-blue-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  }

  // ----------------------------------
  // Load Classes
  // ----------------------------------

  async function loadClasses() {
    try {
      const response = await schoolRequest("classes");

      setClasses(
        extractList(response, [
          "classes",
          "data",
          "results",
        ])
      );
    } catch (err) {
      setEditError("Classes load nahi ho sake: " + err.message);
    }
  }

  // ----------------------------------
  // Open Edit Modal
  // ----------------------------------

  async function openEdit(exam) {
    setEditError("");
    setEditingExam(exam);

    const classId =
      exam.classId?._id ||
      exam.classId ||
      "";

    const sectionId =
      exam.sectionId?._id ||
      exam.sectionId ||
      "";

    setEditForm({
      name: exam.name || "",
      type: exam.type || "Final Exam",
      classId,
      sectionId,
      startDate: dateForInput(exam.startDate),
      endDate: dateForInput(exam.endDate),
      status: exam.status || "Upcoming",
      instructions: exam.instructions || "",
    });

    setSections([]);

    try {
      const response = await schoolRequest("classes");

      setClasses(
        extractList(response, [
          "classes",
          "data",
          "results",
        ])
      );
    } catch (err) {
      setEditError("Classes load nahi ho sake: " + err.message);
    }

    if (classId) {
      try {
        const response = await schoolRequest(
          `sections?classId=${encodeURIComponent(classId)}`
        );

        setSections(
          extractList(response, [
            "sections",
            "data",
            "results",
          ])
        );
      } catch (err) {
        setEditError(
          "Sections load nahi ho sake: " + err.message
        );
      }
    }
  }

  // ----------------------------------
  // Change Class
  // ----------------------------------

  async function handleClassChange(classId) {
    setEditForm((prev) => ({
      ...prev,
      classId,
      sectionId: "",
    }));

    setSections([]);
    setEditError("");

    if (!classId) return;

    try {
      const response = await schoolRequest(
        `sections?classId=${encodeURIComponent(classId)}`
      );

      setSections(
        extractList(response, [
          "sections",
          "data",
          "results",
        ])
      );
    } catch (err) {
      setEditError(
        "Sections load nahi ho sake: " + err.message
      );
    }
  }

  // ----------------------------------
  // Save Exam
  // ----------------------------------

  async function saveExamChanges(e) {
    e.preventDefault();

    if (!editingExam?._id) return;

    if (
      !editForm.name.trim() ||
      !editForm.classId ||
      !editForm.startDate ||
      !editForm.endDate
    ) {
      setEditError("Please all required fields fill karein.");
      return;
    }

    if (
      new Date(editForm.endDate) <
      new Date(editForm.startDate)
    ) {
      setEditError(
        "End Date, Start Date se pehle nahi ho sakti."
      );
      return;
    }

    setSaving(true);
    setEditError("");

    try {
      await examRequest(`/${editingExam._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name.trim(),
          type: editForm.type,
          classId: editForm.classId,
          sectionId: editForm.sectionId || null,
          startDate: editForm.startDate,
          endDate: editForm.endDate,
          status: editForm.status,
          instructions: editForm.instructions,
        }),
      });

      setEditingExam(null);
      await loadExams();
    } catch (err) {
      setEditError(
        err.message || "Examination update nahi ho saka."
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------
  // Delete Exam
  // ----------------------------------

  async function handleDelete(exam) {
    const confirmed = window.confirm(
      `Kya aap "${exam.name}" examination delete karna chahte hain?\n\nIs examination ke associated marks aur schedules bhi delete ho sakte hain.`
    );

    if (!confirmed) return;

    try {
      await examRequest(`/${exam._id}`, {
        method: "DELETE",
      });

      setSelectedExam(null);

      window.alert("Examination successfully delete ho gaya.");

      await loadExams();
    } catch (err) {
      window.alert(
        err.message || "Exam delete nahi ho saka."
      );
    }
  }

  // ----------------------------------
  // Statistics
  // ----------------------------------

  const upcomingCount = exams.filter(
    (e) => e.status === "Upcoming"
  ).length;

  const ongoingCount = exams.filter(
    (e) => e.status === "Ongoing"
  ).length;

  const completedCount = exams.filter(
    (e) => e.status === "Completed"
  ).length;

  // ----------------------------------
  // UI
  // ----------------------------------

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-800 md:text-3xl">
            Exam List
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage and view all school examinations.
          </p>
        </div>

        <Link
          href="/admin/exams/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow hover:bg-indigo-700"
        >
          <Plus size={19} />
          Create New Exam
        </Link>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Exams"
          value={exams.length}
          icon={<BookOpen size={23} />}
          color="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Upcoming"
          value={upcomingCount}
          icon={<CalendarDays size={23} />}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Ongoing"
          value={ongoingCount}
          icon={<RefreshCw size={23} />}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Completed"
          value={completedCount}
          icon={<GraduationCap size={23} />}
          color="bg-green-50 text-green-600"
        />
      </div>

      {/* Main Table */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-4 border-b p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              All Examinations
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredExams.length} of {exams.length} examinations
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            <button
              onClick={loadExams}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={exportCSV}
              disabled={!filteredExams.length}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              <Download size={16} />
              Excel / CSV
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              <Printer size={16} />
              Print / PDF
            </button>

          </div>
        </div>

        {/* Filters */}

        <div className="grid gap-3 border-b bg-slate-50/70 p-5 md:grid-cols-2">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exam name, class or type..."
              className="w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="All">All Status</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

        </div>

        {/* Error */}

        {error && (
          <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}

            <button
              onClick={loadExams}
              className="ml-3 font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Table */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">

            <thead className="bg-slate-100 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-5 py-4">#</th>
                <th className="px-5 py-4">Exam Name</th>
                <th className="px-5 py-4">Exam Type</th>
                <th className="px-5 py-4">Class</th>
                <th className="px-5 py-4">Section</th>
                <th className="px-5 py-4">Start Date</th>
                <th className="px-5 py-4">End Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-500">
                    Loading examinations...
                  </td>
                </tr>
              ) : filteredExams.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-14 text-center">
                    <BookOpen
                      className="mx-auto mb-3 text-slate-300"
                      size={36}
                    />

                    <p className="font-bold text-slate-700">
                      No examinations found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Create a new examination to get started.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredExams.map((exam, index) => (
                  <tr
                    key={exam._id || index}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 font-bold text-slate-800">
                      {exam.name || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {exam.type || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {getClassName(exam)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {getSectionName(exam)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(exam.startDate)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(exam.endDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(exam.status)}`}
                      >
                        {exam.status || "Upcoming"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">

                        <button
                          title="View Details"
                          onClick={() => setSelectedExam(exam)}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit Exam"
                          onClick={() => openEdit(exam)}
                          className="rounded-lg bg-amber-50 p-2 text-amber-600 hover:bg-amber-100"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete Exam"
                          onClick={() => handleDelete(exam)}
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        <div className="border-t px-5 py-4 text-xs text-slate-500">
          Total Records: {filteredExams.length}
        </div>

      </div>

      {/* Edit Modal */}

      {editingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

          <form
            onSubmit={saveExamChanges}
            className="my-6 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
          >

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-800">
                  Edit Examination
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Update examination details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X />
              </button>
            </div>

            {editError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {editError}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Exam Name *
                </label>

                <input
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Exam Type
                </label>

                <select
                  value={editForm.type}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      type: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border bg-white px-4 py-3"
                >
                  {[
                    "Final Exam",
                    "Half Yearly",
                    "Monthly Test",
                    "Unit Test",
                    "Quarterly",
                    "Other",
                  ].map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Class *
                </label>

                <select
                  required
                  value={editForm.classId}
                  onChange={(e) =>
                    handleClassChange(e.target.value)
                  }
                  className="w-full rounded-xl border bg-white px-4 py-3"
                >
                  <option value="">Select Class</option>

                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Section
                </label>

                <select
                  value={editForm.sectionId}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      sectionId: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border bg-white px-4 py-3"
                >
                  <option value="">All Sections</option>

                  {sections.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Start Date *
                </label>

                <input
                  type="date"
                  required
                  value={editForm.startDate}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      startDate: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  End Date *
                </label>

                <input
                  type="date"
                  required
                  min={editForm.startDate || undefined}
                  value={editForm.endDate}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      endDate: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Status
                </label>

                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      status: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border bg-white px-4 py-3"
                >
                  {[
                    "Upcoming",
                    "Ongoing",
                    "Completed",
                    "Cancelled",
                  ].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Instructions
                </label>

                <textarea
                  rows={3}
                  value={editForm.instructions}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      instructions: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="rounded-xl border px-5 py-3 font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Update Examination"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* View Details Modal */}

      {selectedExam && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-800">
                Exam Details
              </h2>

              <button
                onClick={() => setSelectedExam(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X />
              </button>
            </div>

            <div className="space-y-4 text-sm">

              <Detail
                label="Exam Name"
                value={selectedExam.name}
              />

              <Detail
                label="Exam Type"
                value={selectedExam.type}
              />

              <Detail
                label="Class"
                value={getClassName(selectedExam)}
              />

              <Detail
                label="Section"
                value={getSectionName(selectedExam)}
              />

              <Detail
                label="Start Date"
                value={formatDate(selectedExam.startDate)}
              />

              <Detail
                label="End Date"
                value={formatDate(selectedExam.endDate)}
              />

              <Detail
                label="Status"
                value={selectedExam.status}
              />

              <Detail
                label="Result Published"
                value={selectedExam.resultPublished ? "Yes" : "No"}
              />

              <Detail
                label="Instructions"
                value={selectedExam.instructions}
              />

            </div>

            <button
              onClick={() => setSelectedExam(null)}
              className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700"
            >
              Close
            </button>

          </div>
        </div>
      )}

      {/* Print CSS */}

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }

          aside,
          nav,
          header,
          button,
          input,
          select,
          .no-print {
            display: none !important;
          }

          main {
            width: 100% !important;
          }

          table {
            width: 100% !important;
            border-collapse: collapse !important;
          }

          th,
          td {
            border: 1px solid #ddd !important;
            padding: 8px !important;
          }

          tr {
            page-break-inside: avoid;
          }
        }
      `}</style>

    </div>
  );
}

// ----------------------------------
// Statistics Card
// ----------------------------------

function StatCard({ title, value, icon, color }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border bg-white p-5 shadow-sm">

      <div>
        <p className="text-sm font-semibold text-slate-500">
          {title}
        </p>

        <p className="mt-2 text-3xl font-black text-slate-800">
          {value}
        </p>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        {icon}
      </div>

    </div>
  );
}

// ----------------------------------
// Details Row
// ----------------------------------

function Detail({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b pb-3 sm:flex-row sm:justify-between">

      <span className="font-semibold text-slate-500">
        {label}
      </span>

      <span className="break-words font-bold text-slate-800">
        {value || "—"}
      </span>

    </div>
  );
}
