
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  Eye,
  Save,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Settings,
  BarChart3,
  GraduationCap,
  CalendarDays,
  Phone,
  Mail,
  MapPin,
  UserRound,
  School,
  ClipboardList,
  X,
} from "lucide-react";

const API_BASE = (() => {
  const base = (
    process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
  ).replace(/\/+$/, "");

  return base.endsWith("/api") ? base : `${base}/api`;
})();

const CLASSES = [
  "Nursery", "LKG", "UKG",
  "I", "II", "III", "IV", "V", "VI",
  "VII", "VIII", "IX", "X", "XI", "XII",
];

const STATUSES = ["Pending", "Under Review", "Approved", "Rejected"];

const STATUS_COLORS = {
  Pending: "bg-amber-50 text-amber-800 ring-amber-600/25",
  "Under Review": "bg-sky-50 text-sky-800 ring-sky-600/25",
  Approved: "bg-emerald-50 text-emerald-800 ring-emerald-600/25",
  Rejected: "bg-rose-50 text-rose-800 ring-rose-600/25",
};

const EMPTY_SETTINGS = {
  academicSession: "2027-2028",
  isOpen: false,
  allowedClasses: [...CLASSES],
  instructions: "",
  startDate: "",
  endDate: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10";

async function apiRequest(path, options = {}) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("adminToken") ||
        localStorage.getItem("token")
      : "";

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message ||
      data._message ||
      `Request failed (${response.status})`
    );
  }

  if (data._status === false || data.success === false) {
    throw new Error(
      data._message || data.message || "Request failed."
    );
  }

  return data;
}

function getData(response) {
  return response?._data ?? response?.data ?? response;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStudentName(application) {
  const student = application?.student || {};

  const name = [
    student.firstName,
    student.middleName,
    student.lastName,
  ]
    .filter((part) => String(part || "").trim())
    .join(" ");

  return (
    name ||
    student.fullName ||
    student.name ||
    application?.studentName ||
    "Unnamed Student"
  );
}

function getClassName(application) {
  return (
    application?.admission?.classApplyingFor ||
    application?.classApplyingFor ||
    application?.admission?.className ||
    application?.className ||
    "—"
  );
}

function getApplicationNumber(application) {
  return application?.applicationNumber || application?._id || "—";
}

function getAddress(application) {
  const address = application?.address || {};

  return [
    address.addressLine,
    address.city,
    address.district,
    address.state,
    address.postalCode,
  ]
    .filter(Boolean)
    .join(", ") || address.fullAddress || address.address || "—";
}

function getAdmissionNumberFormat(session) {
  const match = String(session || "").match(/\d{4}/);
  const year = match ? match[0] : new Date().getFullYear();

  return `AMA-${year}-001`;
}
// Supports both populated studentId and ObjectId/string studentId.
function getLinkedStudentId(application) {
  const studentId = application?.studentId;

  if (!studentId) return "";

  if (typeof studentId === "object") {
    return String(studentId._id || studentId.id || "");
  }

  return String(studentId);
}

function isStudentCreated(application) {
  return Boolean(application?.studentRecord?._id);
}

function StatusBadge({ status }) {
  const current = status || "Pending";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        STATUS_COLORS[current] || "bg-slate-100 text-slate-700 ring-slate-300"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {current}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:p-5">
      <div className={`mb-4 inline-flex rounded-xl p-2.5 ${color}`}>
        <Icon size={20} />
      </div>
      <p className="text-3xl font-bold tabular-nums text-slate-900">{value ?? 0}</p>
      <p className="mt-1 text-sm font-semibold text-slate-700">{title}</p>
      {description && <p className="text-xs text-slate-500">{description}</p>}
    </div>
  );
}

function SectionHeader({ title, description, children }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border-b-4 border-amber-400 bg-teal-950 p-5 sm:flex-row sm:items-center sm:p-7">
      <div>
        <h1 className="font-serif text-2xl font-bold text-white sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-teal-100">{description}</p>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function DetailCard({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 gap-3 border-b border-slate-100 py-2.5">
      <Icon size={17} className="mt-0.5 shrink-0 text-teal-700" />
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="break-words text-sm font-semibold text-slate-900">{value || "—"}</p>
      </div>
    </div>
  );
}

function Avatar({ name }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-100 font-serif font-bold text-teal-900">
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

function ApplicationTable({ applications, onView, loading }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center p-12 text-slate-500">
        <RefreshCw className="mb-3 animate-spin text-teal-700" size={28} />
        <p className="text-sm">Loading applications...</p>
      </div>
    );
  }

  if (!applications.length) {
    return (
      <div className="p-12 text-center">
        <FileText className="mx-auto mb-3 text-slate-300" size={42} />
        <p className="font-semibold text-slate-700">No applications found</p>
        <p className="mt-1 text-sm text-slate-500">
          Submitted admission forms will appear here.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile: cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {applications.map((app) => (
          <li key={app._id || app.applicationNumber}>
            <button
              type="button"
              onClick={() => onView(app)}
              className="flex w-full items-center gap-3 p-4 text-left active:bg-teal-50"
            >
              <Avatar name={getStudentName(app)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-slate-900">
                  {getStudentName(app)}
                </span>
                <span className="block text-xs text-slate-500">
                  Class {getClassName(app)}, {formatDate(app.createdAt)}
                </span>
              </span>
              <StatusBadge status={app.status} />
            </button>
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              {["Student", "Application no.", "Class", "Session", "Submitted", "Status"].map((h) => (
                <th key={h} className="px-5 py-3 font-semibold">{h}</th>
              ))}
              <th className="px-5 py-3"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((app) => (
              <tr key={app._id || app.applicationNumber} className="hover:bg-teal-50/50">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={getStudentName(app)} />
                    <div>
                      <p className="font-semibold text-slate-900">{getStudentName(app)}</p>
                      <p className="text-xs text-slate-500">
                        DOB: {formatDate(app.student?.dateOfBirth)}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-slate-600">
                  {getApplicationNumber(app)}
                </td>
                <td className="px-5 py-3.5 font-semibold">{getClassName(app)}</td>
                <td className="px-5 py-3.5">{app.academicSession || "—"}</td>
                <td className="whitespace-nowrap px-5 py-3.5">{formatDate(app.createdAt)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={app.status} /></td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onView(app)}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-teal-800 ring-1 ring-teal-700/25 hover:bg-teal-800 hover:text-white"
                  >
                    <Eye size={15} />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdmissionAdmin({ mode = "dashboard" }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [stats, setStats] = useState({});
  const [applications, setApplications] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [newStatus, setNewStatus] = useState("Under Review");

  // New student admission fields
  const [rollNo, setRollNo] = useState("");
  const [section, setSection] = useState("");

  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [settingsId, setSettingsId] = useState(null);
  const [newClass, setNewClass] = useState("I");

  const [report, setReport] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      if (mode === "dashboard") {
        const response = await apiRequest("/online-admission/dashboard");
        const data = getData(response) || {};

        setStats(data.stats || data.counts || data);

        setApplications(
          data.recentApplications ||
          data.recent ||
          data.applications ||
          []
        );
      } else if (
        ["applications", "review", "approved", "rejected"].includes(mode)
      ) {
        const params = new URLSearchParams();

        params.set("page", String(pagination.page));
        params.set("limit", "10");

        if (search.trim()) params.set("search", search.trim());
        if (classFilter) params.set("className", classFilter);
        if (sessionFilter) params.set("session", sessionFilter);

        if (mode === "review") {
          params.set("status", "Under Review");
        } else if (mode === "approved") {
          params.set("status", "Approved");
        } else if (mode === "rejected") {
          params.set("status", "Rejected");
        } else if (statusFilter) {
          params.set("status", statusFilter);
        }

        const response = await apiRequest(
          `/online-admission?${params.toString()}`
        );

        const data = getData(response) || {};
        const pageData = data.pagination || {};

        setApplications(
          Array.isArray(data)
            ? data
            : data.applications || data.results || []
        );

        setPagination((current) => ({
          ...current,
          page: Number(pageData.page || data.page || pagination.page),
          totalPages: Number(
            pageData.totalPages || data.totalPages || 1
          ),
          total: Number(
            pageData.total ?? data.total ?? data.count ?? 0
          ),
        }));
      } else if (mode === "settings") {
        const response = await apiRequest("/admission-settings");
        const data = getData(response);

        const list = Array.isArray(data)
          ? data
          : data?.settings
            ? data.settings
            : data
              ? [data]
              : [];

        if (list.length) {
          const item = list[0];

          setSettingsId(item._id || null);

          setSettings({
            ...EMPTY_SETTINGS,
            ...item,
            startDate: item.startDate
              ? String(item.startDate).slice(0, 10)
              : "",
            endDate: item.endDate
              ? String(item.endDate).slice(0, 10)
              : "",
            allowedClasses: item.allowedClasses || [],
          });
        }
      } else if (mode === "reports") {
        const response = await apiRequest("/online-admission/reports");
        setReport(getData(response) || {});
      }
    } catch (err) {
      setError(err.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, [
    mode,
    pagination.page,
    search,
    classFilter,
    sessionFilter,
    statusFilter,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

 const openApplication = async (application) => {
  setSelected(application);
  setRemarks(application.adminRemarks || "");

  setNewStatus(
    application.status === "Pending"
      ? "Under Review"
      : application.status || "Under Review"
  );

  setRollNo("");
  setSection("");
  setError("");
  setSuccess("");

  try {
    const id = encodeURIComponent(
      application._id || application.applicationNumber
    );

    const response = await apiRequest(
      `/online-admission/${id}`
    );

    const data = getData(response) || {};

    const fullApplication =
      data.application || application;

    const actualStudent =
      data.student || null;

    setSelected({
      ...fullApplication,
      studentRecord: actualStudent,
    });

    setRemarks(fullApplication.adminRemarks || "");

    setRollNo(
      actualStudent?.rollNo ??
      fullApplication.rollNo ??
      ""
    );

    setSection(
      actualStudent?.section ??
      fullApplication.section ??
      ""
    );
  } catch (err) {
    setError(
      `Application details load nahi ho sakin: ${err.message}`
    );
  }
};

  // Approve application and create Student through backend.
 const updateApplication = async () => {
  if (!selected?._id && !selected?.applicationNumber) {
    setError("Application ID is missing.");
    return;
  }

  if (newStatus === "Approved") {
    const numericRollNo = Number(rollNo);

    if (
      !Number.isInteger(numericRollNo) ||
      numericRollNo <= 0
    ) {
      setError("Please enter a valid Roll Number.");
      return;
    }

    if (!String(section).trim()) {
      setError("Please enter Section.");
      return;
    }
  }

  setSaving(true);
  setError("");
  setSuccess("");

  try {
    const id = encodeURIComponent(
      selected._id || selected.applicationNumber
    );

    const payload = {
      status: newStatus,
      adminRemarks: remarks.trim(),
    };

    // Always send admission details for Approved.
    // Backend will recover existing Student instead of duplicating.
    if (newStatus === "Approved") {
      payload.studentDetails = {
        rollNo: Number(rollNo),
        section: section.trim(),
      };
    }

    const response = await apiRequest(
      `/online-admission/${id}/review`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );

    const data = getData(response) || {};

    const createdStudent =
      data.student ||
      data.data?.student ||
      null;

    if (newStatus === "Approved" && !createdStudent?._id) {
      throw new Error(
        "Approval response mein Student record confirm nahi hua. Backend response check karein."
      );
    }

    setSelected(null);
    setRollNo("");
    setSection("");

    if (newStatus === "Approved") {
      setSuccess(
        `Admission approved successfully. Admission No: ${
          createdStudent.admissionNo || "Generated"
        }`
      );
    } else {
      setSuccess("Application updated successfully.");
    }

    await loadData();
  } catch (err) {
    setError(err.message || "Unable to update application.");
  } finally {
    setSaving(false);
  }
};

  const saveSettings = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...settings,
        startDate: settings.startDate || null,
        endDate: settings.endDate || null,
      };

      await apiRequest(
        settingsId
          ? `/admission-settings/${settingsId}`
          : "/admission-settings",
        {
          method: settingsId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setSuccess("Admission settings saved successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const exportCSV = () => {
    const columns = [
      "Application Number",
      "Student Name",
      "Date of Birth",
      "Gender",
      "Class",
      "Session",
      "Father Name",
      "Mother Name",
      "Phone",
      "Email",
      "Address",
      "Status",
      "Submitted",
    ];

    const rows = applications.map((app) => [
      getApplicationNumber(app),
      getStudentName(app),
      app.student?.dateOfBirth || "",
      app.student?.gender || "",
      getClassName(app),
      app.academicSession || "",
      app.parents?.fatherName || "",
      app.parents?.motherName || "",
      app.parents?.phone || "",
      app.parents?.email || "",
      getAddress(app),
      app.status || "Pending",
      app.createdAt || "",
    ]);


    
    const csv = [columns, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `admission-${mode}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const addClass = () => {
    if (
      newClass &&
      !settings.allowedClasses.includes(newClass)
    ) {
      updateSetting("allowedClasses", [
        ...settings.allowedClasses,
        newClass,
      ]);
    }
  };

  const removeClass = (className) => {
    updateSetting(
      "allowedClasses",
      settings.allowedClasses.filter((item) => item !== className)
    );
  };

  const resetFilters = () => {
    setSearch("");
    setClassFilter("");
    setSessionFilter("");
    setStatusFilter("");
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const pageTitles = {
    dashboard: [
      "Admission Dashboard",
      "Overview of online admission activity.",
    ],
    applications: [
      "Admission Applications",
      "Search and manage student applications.",
    ],
    review: [
      "Review Applications",
      "Check applications awaiting review.",
    ],
    approved: [
      "Approved Applications",
      "View applications approved by the administration.",
    ],
    rejected: [
      "Rejected Applications",
      "View applications marked as rejected.",
    ],
    settings: [
      "Admission Form Settings",
      "Configure sessions, classes and admission dates.",
    ],
    reports: [
      "Admission Reports",
      "Review application totals and class-wise statistics.",
    ],
  };

  const [title, description] = pageTitles[mode] || pageTitles.dashboard;

  const stat = (keys) => {
    for (const key of keys) {
      if (stats[key] !== undefined) return stats[key];
    }
    return 0;
  };

  const student = selected?.student || {};
  const parents = selected?.parents || {};
  const linkedStudent = isStudentCreated(selected);

  return (
    <main className="min-h-screen bg-slate-100/70 p-4 sm:p-6 lg:p-8">
      <SectionHeader title={title} description={description}>
        <div className="flex flex-wrap items-center gap-2">
          {["applications", "review", "approved", "rejected"].includes(mode) && (
            <button
              type="button"
              onClick={exportCSV}
              disabled={!applications.length || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-teal-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          )}

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </SectionHeader>

      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-red-500 hover:text-red-700"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 size={19} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* DASHBOARD */}
      {mode === "dashboard" && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total Applications"
              value={stat(["total", "totalApplications", "all"])}
              icon={Users}
              color="bg-teal-50 text-teal-700"
              description="All submitted forms"
            />

            <StatCard
              title="Pending"
              value={stat(["pending", "pendingApplications"])}
              icon={Clock}
              color="bg-amber-50 text-amber-700"
              description="Awaiting review"
            />

            <StatCard
              title="Under Review"
              value={stat(["underReview", "underReviewApplications"])}
              icon={ClipboardList}
              color="bg-indigo-50 text-indigo-700"
              description="Being processed"
            />

            <StatCard
              title="Approved"
              value={stat(["approved", "approvedApplications"])}
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-700"
              description="Accepted applications"
            />

            <StatCard
              title="Rejected"
              value={stat(["rejected", "rejectedApplications"])}
              icon={XCircle}
              color="bg-red-50 text-red-700"
              description="Rejected applications"
            />
          </div>

          <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Applications
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest submitted admission forms
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <FileText size={17} />
                {applications.length} recent records
              </div>
            </div>

            <ApplicationTable
              applications={applications}
              loading={loading}
              onView={openApplication}
            />
          </section>
        </>
      )}

      {/* APPLICATION LISTS */}
      {["applications", "review", "approved", "rejected"].includes(mode) && (
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
          <div className="border-b border-slate-200 p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
              <div className="relative xl:col-span-2">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPagination((current) => ({
                      ...current,
                      page: 1,
                    }));
                  }}
                  placeholder="Search student or application number..."
                  className={`${inputClass} pl-9`}
                />
              </div>

              <select
                value={classFilter}
                onChange={(event) => {
                  setClassFilter(event.target.value);
                  setPagination((current) => ({
                    ...current,
                    page: 1,
                  }));
                }}
                className={inputClass}
              >
                <option value="">All Classes</option>
                {CLASSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <input
                value={sessionFilter}
                onChange={(event) => {
                  setSessionFilter(event.target.value);
                  setPagination((current) => ({
                    ...current,
                    page: 1,
                  }));
                }}
                placeholder="Academic session"
                className={inputClass}
              />

              {mode === "applications" ? (
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPagination((current) => ({
                      ...current,
                      page: 1,
                    }));
                  }}
                  className={inputClass}
                >
                  <option value="">All Statuses</option>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              ) : (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {mode === "applications" && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>

          <ApplicationTable
            applications={applications}
            loading={loading}
            onView={openApplication}
          />

          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 p-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Total records:{" "}
              <span className="font-semibold text-slate-800">
                {pagination.total}
              </span>
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={pagination.page <= 1 || loading}
                onClick={() =>
                  setPagination((current) => ({
                    ...current,
                    page: current.page - 1,
                  }))
                }
                className="rounded-xl border border-slate-300 p-2 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-sm text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={
                  pagination.page >= pagination.totalPages || loading
                }
                onClick={() =>
                  setPagination((current) => ({
                    ...current,
                    page: current.page + 1,
                  }))
                }
                className="rounded-xl border border-slate-300 p-2 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ADMISSION SETTINGS */}
      {mode === "settings" && (
        <form
          onSubmit={saveSettings}
          className="max-w-5xl rounded-2xl border-t-4 border-teal-800 bg-white p-5 ring-1 ring-slate-200 sm:p-7"
        >
          <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
              <Settings size={23} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Admission Configuration
              </h2>
              <p className="text-sm text-slate-500">
                Manage the online admission session and available classes.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Academic Session">
              <input
                required
                value={settings.academicSession}
                onChange={(event) =>
                  updateSetting("academicSession", event.target.value)
                }
                placeholder="2027-2028"
                className={inputClass}
              />
            </Field>

            <Field label="Admission Status">
              <select
                value={settings.isOpen ? "open" : "closed"}
                onChange={(event) =>
                  updateSetting("isOpen", event.target.value === "open")
                }
                className={inputClass}
              >
                <option value="closed">Closed</option>
                <option value="open">Open</option>
              </select>
            </Field>

            <Field label="Admission Start Date">
              <input
                type="date"
                value={settings.startDate}
                onChange={(event) =>
                  updateSetting("startDate", event.target.value)
                }
                className={inputClass}
              />
            </Field>

            <Field label="Admission End Date">
              <input
                type="date"
                value={settings.endDate}
                onChange={(event) =>
                  updateSetting("endDate", event.target.value)
                }
                className={inputClass}
              />
            </Field>
          </div>

          <div className="mt-7">
            <Field label="Available Classes">
              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  value={newClass}
                  onChange={(event) => setNewClass(event.target.value)}
                  className={inputClass}
                >
                  {CLASSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={addClass}
                  className="shrink-0 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
                >
                  Add Class
                </button>
              </div>
            </Field>

            <div className="mt-4 flex flex-wrap gap-2">
              {settings.allowedClasses.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3.5 py-1.5 text-sm font-semibold text-teal-900 ring-1 ring-teal-700/20"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => removeClass(item)}
                    className="font-bold text-red-600 hover:text-red-800"
                    aria-label={`Remove ${item}`}
                  >
                    ×
                  </button>
                </span>
              ))}

              {!settings.allowedClasses.length && (
                <p className="text-sm text-slate-500">
                  No classes added yet.
                </p>
              )}
            </div>
          </div>

          <div className="mt-7">
            <Field label="Instructions for Applicants">
              <textarea
                rows={4}
                value={settings.instructions}
                onChange={(event) =>
                  updateSetting("instructions", event.target.value)
                }
                placeholder="Enter admission instructions..."
                className={inputClass}
              />
            </Field>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              Please verify the session and classes before saving.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}

      {/* REPORTS */}
      {mode === "reports" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border-t-4 border-teal-800 bg-white p-5 ring-1 ring-slate-200">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-teal-50 p-2 text-teal-700">
                <BarChart3 size={21} />
              </div>
              <h2 className="font-bold text-slate-900">
                Applications by Status
              </h2>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Loading report...</p>
            ) : (
              <div className="space-y-4">
                {(report.byStatus || report.statusCounts || []).length ? (
                  (report.byStatus || report.statusCounts).map((item) => (
                    <div
                      key={item._id || item.status}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
                    >
                      <StatusBadge status={item._id || item.status} />
                      <span className="font-bold text-slate-900">
                        {item.count ?? item.total ?? 0}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No status report data available.
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="rounded-2xl border-t-4 border-teal-800 bg-white p-5 ring-1 ring-slate-200">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-2 text-indigo-700">
                <GraduationCap size={22} />
              </div>
              <h2 className="font-bold text-slate-900">
                Applications by Class
              </h2>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">Loading report...</p>
            ) : (
              <div className="space-y-4">
                {(report.byClass || report.classCounts || []).length ? (
                  (report.byClass || report.classCounts).map((item) => (
                    <div
                      key={item._id || item.className}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
                    >
                      <span className="text-sm font-medium text-slate-700">
                        {item._id || item.className || "Unspecified"}
                      </span>
                      <span className="font-bold text-slate-900">
                        {item.count ?? item.total ?? 0}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No class report data available.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* APPLICATION DETAILS AND REVIEW */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-teal-950/70 backdrop-blur-sm p-3 sm:p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setSelected(null);
            }
          }}
        >
          <div className="my-auto max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b-4 border-amber-400 bg-teal-950 p-5">
              <div className="min-w-0">
                <h2 className="font-serif text-xl font-bold text-white">
                  Application Details
                </h2>
                <p className="mt-1 break-all text-sm text-teal-100">
                  {getApplicationNumber(selected)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => !saving && setSelected(null)}
                disabled={saving}
                className="rounded-full p-2 text-white transition hover:bg-white/15 disabled:opacity-50"
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-7 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Student
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-bold text-teal-950">
                    {getStudentName(selected)}
                  </h3>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <section>
                <h3 className="mb-3 flex items-center gap-2 border-b-2 border-teal-800/20 pb-2 font-serif text-lg font-bold text-teal-950">
                  <UserRound size={18} className="text-teal-700" />
                  Student Information
                </h3>

                <div className="grid gap-x-6 sm:grid-cols-2">
                  <DetailCard
                    icon={UserRound}
                    label="First Name"
                    value={student.firstName}
                  />
                  <DetailCard
                    icon={UserRound}
                    label="Middle Name"
                    value={student.middleName}
                  />
                  <DetailCard
                    icon={UserRound}
                    label="Last Name"
                    value={student.lastName}
                  />
                  <DetailCard
                    icon={CalendarDays}
                    label="Date of Birth"
                    value={formatDate(student.dateOfBirth)}
                  />
                  <DetailCard
                    icon={UserRound}
                    label="Gender"
                    value={student.gender}
                  />
                  <DetailCard
                    icon={UserRound}
                    label="Blood Group"
                    value={student.bloodGroup}
                  />
                  <DetailCard
                    icon={MapPin}
                    label="Nationality"
                    value={student.nationality}
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-3 flex items-center gap-2 border-b-2 border-teal-800/20 pb-2 font-serif text-lg font-bold text-teal-950">
                  <School size={18} className="text-teal-700" />
                  Admission Information
                </h3>

                <div className="grid gap-x-6 sm:grid-cols-2">
                  <DetailCard
                    icon={GraduationCap}
                    label="Class Applying For"
                    value={getClassName(selected)}
                  />
                  <DetailCard
                    icon={CalendarDays}
                    label="Academic Session"
                    value={selected.academicSession}
                  />
                  <DetailCard
                    icon={School}
                    label="Previous School"
                    value={selected.admission?.previousSchool}
                  />
                  <DetailCard
                    icon={GraduationCap}
                    label="Previous Class"
                    value={selected.admission?.previousClass}
                  />
                  <DetailCard
                    icon={ClipboardList}
                    label="Previous Result"
                    value={selected.admission?.previousResult}
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-3 flex items-center gap-2 border-b-2 border-teal-800/20 pb-2 font-serif text-lg font-bold text-teal-950">
                  <Users size={18} className="text-teal-700" />
                  Parent / Guardian Information
                </h3>

                <div className="grid gap-x-6 sm:grid-cols-2">
                  <DetailCard
                    icon={UserRound}
                    label="Father's Name"
                    value={parents.fatherName}
                  />
                  <DetailCard
                    icon={UserRound}
                    label="Mother's Name"
                    value={parents.motherName}
                  />
                  <DetailCard
                    icon={UserRound}
                    label="Guardian's Name"
                    value={parents.guardianName}
                  />
                  <DetailCard
                    icon={Phone}
                    label="Mobile Number"
                    value={parents.phone}
                  />
                  <DetailCard
                    icon={Phone}
                    label="Alternate Number"
                    value={parents.alternatePhone}
                  />
                  <DetailCard
                    icon={Mail}
                    label="Email"
                    value={parents.email}
                  />
                  <DetailCard
                    icon={UserRound}
                    label="Occupation"
                    value={parents.occupation}
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-3 flex items-center gap-2 border-b-2 border-teal-800/20 pb-2 font-serif text-lg font-bold text-teal-950">
                  <MapPin size={18} className="text-teal-700" />
                  Address Information
                </h3>

                <div className="grid gap-x-6 sm:grid-cols-2">
                  <DetailCard
                    icon={MapPin}
                    label="Address"
                    value={selected.address?.addressLine}
                  />
                  <DetailCard
                    icon={MapPin}
                    label="City"
                    value={selected.address?.city}
                  />
                  <DetailCard
                    icon={MapPin}
                    label="District"
                    value={selected.address?.district}
                  />
                  <DetailCard
                    icon={MapPin}
                    label="State"
                    value={selected.address?.state}
                  />
                  <DetailCard
                    icon={MapPin}
                    label="Postal Code"
                    value={selected.address?.postalCode}
                  />
                  <DetailCard
                    icon={CalendarDays}
                    label="Application Submitted"
                    value={formatDate(selected.createdAt)}
                  />
                </div>
              </section>

              {/* APPLICATION REVIEW */}
              <section className="rounded-2xl border border-teal-200 bg-teal-50 p-4 sm:p-5">
                <h3 className="mb-4 font-bold text-slate-900">
                  Application Review
                </h3>

                <div className="space-y-4">
                  <Field label="Application Status">
                    <select
                      value={newStatus}
                      onChange={(event) => setNewStatus(event.target.value)}
                      disabled={saving}
                      className={inputClass}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </Field>

                  {/* Student admission fields appear only on approval */}
                  {newStatus === "Approved" && (
                    <div className="space-y-4 rounded-xl border border-emerald-200 bg-white p-4">
                      <div>
                        <h4 className="font-bold text-emerald-800">
                          Student Admission Details
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          Approval ke baad student automatically Student
                          Management mein add hoga.
                        </p>
                      </div>

                      {linkedStudent && selected.studentRecord?.admissionNo ? (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                          <div className="flex items-center gap-2 font-semibold text-emerald-800">
                            <CheckCircle2 size={18} />
                            Student Already Created
                          </div>

                          <p className="mt-2 break-all text-sm text-emerald-700">
                            Student ID: {selected.studentRecord?._id || "—"}
                          </p>

                          <p className="mt-1 text-xs text-emerald-700">
                            Is application ke liye dobara Student create nahi
                            hoga.
                          </p>
                        </div>
                      ) : (
                        <>
                          <Field label="Roll Number">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              required
                              value={rollNo}
                              onChange={(event) =>
                                setRollNo(event.target.value)
                              }
                              disabled={saving}
                              placeholder="Enter student roll number"
                              className={inputClass}
                            />
                          </Field>

                          <Field label="Section">
                            <input
                              type="text"
                              required
                              value={section}
                              onChange={(event) =>
                                setSection(event.target.value)
                              }
                              disabled={saving}
                              placeholder="Example: A"
                              maxLength={20}
                              className={inputClass}
                            />
                          </Field>

                          <div className="rounded-xl border border-teal-100 bg-teal-50 p-3">
                            <p className="text-sm font-semibold text-teal-800">
                              Admission Number
                            </p>
                            <p className="mt-1 text-sm text-teal-700">
                              Automatically generated by backend.
                            </p>
     <p className="mt-1 text-xs text-teal-600">
  Expected format: {getAdmissionNumberFormat(selected?.academicSession)}
</p>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <Field label="Admin Remarks">
                    <textarea
                      rows={3}
                      value={remarks}
                      onChange={(event) => setRemarks(event.target.value)}
                      disabled={saving}
                      placeholder="Enter review remarks..."
                      className={inputClass}
                    />
                  </Field>

                  <div className="flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      disabled={saving}
                      className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Close
                    </button>

                    <button
                      type="button"
                      onClick={updateApplication}
                      disabled={saving}
                      className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${
                        newStatus === "Approved"
                          ? "bg-emerald-700 hover:bg-emerald-800"
                          : "bg-teal-700 hover:bg-teal-800"
                      }`}
                    >
                      {saving ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Save size={16} />
                      )}

                      {saving
                        ? "Processing..."
                        : newStatus === "Approved" && !linkedStudent
                          ? "Approve & Add Student"
                          : newStatus === "Approved" && linkedStudent
                            ? "Save Approval"
                            : "Save Review"}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-8 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} School ERP. All rights reserved.
      </footer>
    </main>
  );
}
