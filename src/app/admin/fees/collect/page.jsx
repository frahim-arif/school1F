
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  UserRound,
  Receipt,
  IndianRupee,
  CalendarDays,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  X,
  ChevronDown,
  ChevronUp,
  Wallet,
  RefreshCw,
  Printer,
} from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const METHODS = ["Cash", "UPI", "Card", "Bank Transfer", "Other"];

const initialFilters = {
  name: "",
  className: "",
  section: "",
  rollNo: "",
};

const initialForm = {
  studentId: "",
  admissionNo: "",
  student: "",
  className: "",
  section: "",
  rollNo: "",
  session: "",
  paid: "",
  paymentMethod: "Cash",
  paymentDate: today(),
  remarks: "",
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("en-IN");
};

const getStudentName = (student) =>
  student?.student ||
  [student?.firstName, student?.houseName, student?.lastName]
    .filter(Boolean)
    .join(" ");

const getFeeStudentId = (fee) =>
  typeof fee.studentId === "object"
    ? String(fee.studentId?._id || "")
    : String(fee.studentId || "");

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 disabled:bg-slate-100";

function Field({ label, required, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function SummaryCard({ label, value, icon: Icon, color = "slate" }) {
  const colors = {
    slate: "bg-slate-50 text-slate-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-blue-50 text-blue-700",
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <span className={`rounded-xl p-2 ${colors[color]}`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 text-xl font-black text-slate-800 sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Paid: "bg-emerald-100 text-emerald-700",
    Partial: "bg-amber-100 text-amber-700",
    Pending: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
        styles[status] || styles.Pending
      }`}
    >
      {status || "Pending"}
    </span>
  );
}

export default function CollectFeePage() {
  const [form, setForm] = useState(initialForm);
  const [filters, setFilters] = useState(initialFilters);

  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState("");
  const [feeStructures, setFeeStructures] = useState([]);

  const [existingFees, setExistingFees] = useState([]);
  const [selectedFee, setSelectedFee] = useState(null);

  const [loadingSettings, setLoadingSettings] = useState(true);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [searching, setSearching] = useState(false);
  const [loadingFees, setLoadingFees] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [hasSearched, setHasSearched] = useState(false);
  const [showPreviousFees, setShowPreviousFees] = useState(true);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [lastPayment, setLastPayment] = useState(0);

  // Load sessions and fee structures.
  useEffect(() => {
    const loadSettings = async () => {
      setLoadingSettings(true);
      setError("");

      try {
        const [sessionRes, currentRes, structureRes] = await Promise.all([
          fetch(`${API_BASE}/api/sessions`),
          fetch(`${API_BASE}/api/sessions/current`),
          fetch(`${API_BASE}/api/fee-structures`),
        ]);

        const [sessionData, currentData, structureData] = await Promise.all([
          sessionRes.json(),
          currentRes.json(),
          structureRes.json(),
        ]);

        if (!sessionRes.ok || sessionData.success === false) {
          throw new Error(sessionData.message || "Sessions load nahi hue.");
        }

        if (!structureRes.ok || structureData.success === false) {
          throw new Error(
            structureData.message || "Fee structures load nahi hue."
          );
        }

        const sessionList = Array.isArray(sessionData.sessions)
          ? sessionData.sessions
          : [];

        setSessions(sessionList);
        setFeeStructures(
          Array.isArray(structureData.structures)
            ? structureData.structures
            : []
        );

        setCurrentSession(
          currentData?.session?.name ||
            sessionList.find((item) => item.isCurrent)?.name ||
            ""
        );
      } catch (err) {
        setError(err.message || "Fee settings load nahi ho sake.");
      } finally {
        setLoadingSettings(false);
      }
    };

    loadSettings();
  }, []);

  const selectedStructure = useMemo(
    () =>
      feeStructures.find(
        (item) =>
          String(item.className || "").trim().toLowerCase() ===
          String(form.className || "").trim().toLowerCase()
      ),
    [feeStructures, form.className]
  );

  const total = useMemo(() => {
    if (!selectedStructure) return 0;

    return [
      "tuition",
      "admission",
      "exam",
      "computer",
      "library",
      "transport",
    ].reduce(
      (sum, field) => sum + (Number(selectedStructure[field]) || 0),
      0
    );
  }, [selectedStructure]);

  // Find the fee record belonging to this student and session.
  const sessionFees = useMemo(
    () =>
      existingFees.filter(
        (fee) =>
          String(fee.session || "").trim() ===
          String(form.session || "").trim()
      ),
    [existingFees, form.session]
  );

  const payableFee = useMemo(() => {
    const dueFees = sessionFees
      .filter((fee) => Number(fee.due) > 0)
      .sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
      );

    return dueFees[0] || null;
  }, [sessionFees]);

  const amountReceived = Number(form.paid) || 0;
  const remainingDue = selectedFee
    ? Math.max(0, Number(selectedFee.due || 0) - amountReceived)
    : Math.max(0, total - amountReceived);

  const currentTotal = selectedFee
    ? Number(selectedFee.amount) || 0
    : total;

  const currentPaid = selectedFee
    ? Number(selectedFee.paid) || 0
    : 0;

  const newPaidTotal = currentPaid + amountReceived;

  const paymentStatus =
    currentTotal > 0 && newPaidTotal >= currentTotal
      ? "Paid"
      : newPaidTotal > 0
      ? "Partial"
      : "Pending";

  const previousTotal = existingFees.reduce(
    (sum, fee) => sum + (Number(fee.amount) || 0),
    0
  );

  const previousPaid = existingFees.reduce(
    (sum, fee) => sum + (Number(fee.paid) || 0),
    0
  );

  const previousDue = existingFees.reduce(
    (sum, fee) => sum + (Number(fee.due) || 0),
    0
  );

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
    setMessage("");
    setReceipt(null);
  };

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  // Load all fee records of selected student.
  const loadExistingFees = useCallback(async (student) => {
    setLoadingFees(true);
    setExistingFees([]);
    setSelectedFee(null);

    try {
      const admissionNo = String(student.admissionNo || "").trim();

      if (!admissionNo) {
        throw new Error("Student admission number nahi mila.");
      }

      const response = await fetch(
        `${API_BASE}/api/fees?search=${encodeURIComponent(admissionNo)}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Previous fees load nahi hue.");
      }

      const studentId = String(student._id || "");
      const allFees = Array.isArray(data.fees) ? data.fees : [];

      const matched = allFees.filter((fee) => {
        const feeStudentId = getFeeStudentId(fee);

        if (feeStudentId && studentId) {
          return feeStudentId === studentId;
        }

        return (
          String(fee.admissionNo || "").trim().toLowerCase() ===
          admissionNo.toLowerCase()
        );
      });

      matched.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );

      setExistingFees(matched);
    } catch (err) {
      setError(err.message || "Previous fee records load nahi hue.");
    } finally {
      setLoadingFees(false);
    }
  }, []);

  const chooseStudent = useCallback(
    (student) => {
      const studentSession =
        student.session || currentSession || "";

      setSelectedStudent(student);
      setForm({
        ...initialForm,
        studentId: student._id,
        admissionNo: student.admissionNo || "",
        student: getStudentName(student),
        className: student.className || "",
        section: student.section || "",
        rollNo: student.rollNo ?? "",
        session: studentSession,
        paymentDate: today(),
      });

      setStudents([]);
      setHasSearched(false);
      setShowPreviousFees(true);
      setError("");
      setMessage("");
      setReceipt(null);
      setLastPayment(0);

      loadExistingFees(student);
    },
    [currentSession, loadExistingFees]
  );

  // Auto-select student when opened from Student Management.
  useEffect(() => {
    if (loadingSettings) return;

    const params = new URLSearchParams(window.location.search);
    const studentId = params.get("studentId")?.trim();

    if (!studentId) return;

    let cancelled = false;

    const loadStudent = async () => {
      setLoadingStudent(true);

      try {
        const response = await fetch(
          `${API_BASE}/api/students/${encodeURIComponent(studentId)}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Student load nahi hua.");
        }

        const student =
          data.student || data.data?.student || data.data || null;

        if (!student?._id) {
          throw new Error("Student record nahi mila.");
        }

        const admissionNo = params.get("admissionNo")?.trim();

        if (
          admissionNo &&
          String(student.admissionNo || "").toLowerCase() !==
            admissionNo.toLowerCase()
        ) {
          throw new Error("Admission number match nahi kar raha.");
        }

        if (!cancelled) chooseStudent(student);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoadingStudent(false);
      }
    };

    loadStudent();

    return () => {
      cancelled = true;
    };
  }, [loadingSettings, chooseStudent]);

  // Select the outstanding fee record for the selected session.
  useEffect(() => {
    if (!form.session || loadingFees) {
      setSelectedFee(null);
      return;
    }

    const dueRecord = existingFees
      .filter(
        (fee) =>
          String(fee.session || "").trim() ===
            String(form.session).trim() &&
          Number(fee.due) > 0
      )
      .sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
      )[0];

    setSelectedFee(dueRecord || null);
  }, [form.session, existingFees, loadingFees]);

  const searchStudents = async (event) => {
    event.preventDefault();

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (String(value).trim()) {
        params.set(key, String(value).trim());
      }
    });

    if (!params.toString()) {
      setError("Student Name, Class, Section ya Roll Number enter karein.");
      return;
    }

    setSearching(true);
    setHasSearched(true);
    setStudents([]);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/fees/students/search?${params.toString()}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Student search failed.");
      }

      setStudents(Array.isArray(data.students) ? data.students : []);
    } catch (err) {
      setError(err.message || "Student search nahi ho saka.");
    } finally {
      setSearching(false);
    }
  };

  const clearSelectedStudent = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete("studentId");
    params.delete("admissionNo");

    const query = params.toString();

    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    );

    setSelectedStudent(null);
    setStudents([]);
    setFilters(initialFilters);
    setForm({ ...initialForm, paymentDate: today() });
    setExistingFees([]);
    setSelectedFee(null);
    setHasSearched(false);
    setReceipt(null);
    setLastPayment(0);
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setReceipt(null);

    if (!selectedStudent) {
      setError("Pehle student select karein.");
      return;
    }

    if (!form.session) {
      setError("Academic session select karein.");
      return;
    }

    if (loadingFees) {
      setError("Previous fee records load ho rahe hain. Thoda wait karein.");
      return;
    }

    if (!selectedFee && !selectedStructure) {
      setError(
        `Class ${form.className} ke liye Fee Structure nahi mila.`
      );
      return;
    }

    if (!selectedFee && total <= 0) {
      setError("Fee Structure ka total amount valid nahi hai.");
      return;
    }

    if (!Number.isFinite(amountReceived) || amountReceived <= 0) {
      setError("Amount Received zero se zyada enter karein.");
      return;
    }

    const maximum = selectedFee
      ? Number(selectedFee.due)
      : total;

    if (amountReceived > maximum) {
      setError(
        `Payment remaining due ${money(maximum)} se zyada nahi ho sakti.`
      );
      return;
    }

    if (!form.paymentDate) {
      setError("Payment date select karein.");
      return;
    }

    setSubmitting(true);

    try {
      const isInstallment = Boolean(selectedFee);

      const url = isInstallment
        ? `${API_BASE}/api/fees/${selectedFee._id}/pay`
        : `${API_BASE}/api/fees`;

      const body = isInstallment
        ? {
            payment: amountReceived,
            paymentMethod: form.paymentMethod,
            paymentDate: form.paymentDate,
            remarks: form.remarks.trim(),
          }
        : {
            studentId: form.studentId,
            admissionNo: form.admissionNo,
            student: form.student,
            className: form.className,
            section: form.section,
            rollNo: form.rollNo === "" ? null : Number(form.rollNo),
            session: form.session,
            amount: total,
            paid: amountReceived,
            paymentMethod: form.paymentMethod,
            paymentDate: form.paymentDate,
            remarks: form.remarks.trim(),
          };

      const response = await fetch(url, {
        method: isInstallment ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Payment save nahi ho saki.");
      }

      const savedFee = data.fee || data.data?.fee || data.data || data;

      setReceipt(savedFee);
      setLastPayment(amountReceived);

      setMessage(
        isInstallment
          ? "Installment successfully collect ho gayi."
          : "New fee record successfully create ho gaya."
      );

      setForm((previous) => ({
        ...previous,
        paid: "",
        remarks: "",
        paymentDate: today(),
      }));

      await loadExistingFees(selectedStudent);
    } catch (err) {
      setError(err.message || "Payment save nahi ho saki.");
    } finally {
      setSubmitting(false);
    }
  };

  const printReceipt = () => {
    if (!receipt) return;

    const printWindow = window.open("", "_blank", "width=800,height=750");

    if (!printWindow) {
      setError("Receipt print karne ke liye pop-ups allow karein.");
      return;
    }

    const safe = (value) =>
      String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]);

    const rows = [
      ["Receipt Number", receipt.receipt || "-"],
      ["Student", form.student],
      ["Admission Number", form.admissionNo],
      ["Class", form.className],
      ["Session", form.session],
      ["Section", form.section || "-"],
      ["Roll Number", form.rollNo || "-"],
      ["Payment Received", money(lastPayment)],
      ["Total Fee", money(receipt.amount ?? currentTotal)],
      ["Total Paid", money(receipt.paid ?? newPaidTotal)],
      ["Remaining Due", money(receipt.due ?? remainingDue)],
      ["Payment Date", form.paymentDate],
      ["Payment Method", form.paymentMethod],
      ["Status", receipt.status || paymentStatus],
      ["Remarks", form.remarks || "-"],
    ];

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>School Fee Receipt</title>
        <style>
          body { font-family: Arial,sans-serif; padding: 35px; color:#172033; }
          h1,.subtitle { text-align:center; }
          .subtitle { color:#64748b; }
          table { width:100%; border-collapse:collapse; margin-top:28px; }
          td { padding:12px; border:1px solid #ddd; }
          td:first-child { width:40%; font-weight:bold; background:#f8fafc; }
          .sign { display:flex; justify-content:space-between; margin-top:65px; }
          @media print { button { display:none; } }
        </style>
      </head>
      <body>
        <h1>Adarsha Markaz Academy</h1>
        <p class="subtitle">Official School Fee Receipt</p>
        <table>
          ${rows.map(([label, value]) =>
            `<tr><td>${safe(label)}</td><td>${safe(value)}</td></tr>`
          ).join("")}
        </table>
        <div class="sign">
          <span>Parent/Guardian Signature</span>
          <span>Authorized Signature</span>
        </div>
        <script>window.onload = () => window.print();<\/script>
      </body>
      </html>
    `);

    printWindow.document.close();
  };

  const sessionAlreadyPaid =
    !loadingFees &&
    !selectedFee &&
    sessionFees.some((fee) => Number(fee.due) <= 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin/fees"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-700"
            >
              <ArrowLeft size={17} />
              Back to Fees
            </Link>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                <Wallet size={25} />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
                  Collect Student Fee
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Search student, collect payment and generate receipt.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
            <Receipt size={17} className="mr-2 inline" />
            Fee Collection Desk
          </div>
        </div>
      </div>

      {loadingSettings && (
        <div className="flex items-center gap-3 rounded-xl border bg-white p-4 text-slate-600">
          <LoaderCircle className="animate-spin text-emerald-600" />
          Loading sessions and fee structures...
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {message && (
        <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-emerald-800">
            <CheckCircle2 size={21} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">{message}</p>
              <p className="mt-1 text-sm">
                Receipt: {receipt?.receipt || "-"}
              </p>
            </div>
          </div>
          {receipt && (
            <button
              type="button"
              onClick={printReceipt}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <Printer size={17} />
              Print Receipt
            </button>
          )}
        </div>
      )}

      {loadingStudent && (
        <div className="flex items-center gap-3 rounded-xl border bg-white p-5">
          <LoaderCircle className="animate-spin text-emerald-600" />
          <span className="text-sm font-semibold text-slate-600">
            Loading selected student...
          </span>
        </div>
      )}

      {/* Student Search */}
      {!selectedStudent && !loadingStudent && (
        <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Search size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Find Student
              </h2>
              <p className="text-sm text-slate-500">
                Search using name, class, section or roll number.
              </p>
            </div>
          </div>

          <form
            onSubmit={searchStudents}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <Field label="Student Name">
              <input
                name="name"
                value={filters.name}
                onChange={updateFilter}
                placeholder="Enter student name"
                className={inputClass}
              />
            </Field>

            <Field label="Class">
              <input
                name="className"
                value={filters.className}
                onChange={updateFilter}
                placeholder="Enter class"
                className={inputClass}
              />
            </Field>

            <Field label="Section">
              <input
                name="section"
                value={filters.section}
                onChange={updateFilter}
                placeholder="Enter section"
                className={inputClass}
              />
            </Field>

            <Field label="Roll Number">
              <input
                name="rollNo"
                type="number"
                min="0"
                value={filters.rollNo}
                onChange={updateFilter}
                placeholder="Enter roll number"
                className={inputClass}
              />
            </Field>

            <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                disabled={searching}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {searching ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Search size={18} />
                )}
                {searching ? "Searching..." : "Search Students"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setFilters(initialFilters);
                  setStudents([]);
                  setHasSearched(false);
                  setError("");
                }}
                className="rounded-xl border px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          </form>

          {hasSearched && !searching && (
            <div className="mt-6 border-t pt-5">
              <p className="mb-3 text-sm font-bold text-slate-600">
                {students.length} student(s) found
              </p>

              {students.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No student found. Search details check karein.
                </div>
              ) : (
                <div className="space-y-3">
                  {students.map((student) => (
                    <div
                      key={student._id}
                      className="flex flex-col justify-between gap-4 rounded-xl border p-4 transition hover:border-emerald-300 hover:bg-emerald-50/30 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                          <UserRound size={21} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">
                            {getStudentName(student)}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            Admission: {student.admissionNo || "-"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Class: {student.className || "-"} · Section:{" "}
                            {student.section || "-"} · Roll:{" "}
                            {student.rollNo ?? "-"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => chooseStudent(student)}
                        className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                      >
                        Select Student
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Selected Student and Collection */}
      {selectedStudent && (
        <>
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-white p-3 text-emerald-700 shadow-sm">
                  <UserRound size={25} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                    Selected Student
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-900">
                    {form.student}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span>Admission: {form.admissionNo}</span>
                    <span>Class: {form.className}</span>
                    <span>Section: {form.section || "-"}</span>
                    <span>Roll: {form.rollNo || "-"}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={clearSelectedStudent}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                <X size={17} />
                Change Student
              </button>
            </div>
          </section>

          {/* Student fee overview */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              label="Previous Total Fee"
              value={money(previousTotal)}
              icon={Receipt}
              color="blue"
            />
            <SummaryCard
              label="Total Collected"
              value={money(previousPaid)}
              icon={CheckCircle2}
              color="emerald"
            />
            <SummaryCard
              label="Total Outstanding"
              value={money(previousDue)}
              icon={Wallet}
              color="red"
            />
            <SummaryCard
              label="Current Class Fee"
              value={money(total)}
              icon={IndianRupee}
              color="amber"
            />
          </div>

          <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {/* Academic session */}
              <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3 border-b pb-4">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <CalendarDays size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">
                      Academic Session
                    </h2>
                    <p className="text-sm text-slate-500">
                      Select the session for which you are collecting fees.
                    </p>
                  </div>
                </div>

                <Field label="Admission Session" required>
                  <select
                    name="session"
                    value={form.session}
                    onChange={updateField}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Academic Session</option>
                    {form.session &&
                      !sessions.some((item) => item.name === form.session) && (
                        <option value={form.session}>{form.session}</option>
                      )}
                    {sessions.map((item) => (
                      <option key={item._id} value={item.name}>
                        {item.name}
                        {item.isCurrent ? " (Current)" : ""}
                      </option>
                    ))}
                  </select>
                </Field>
              </section>

              {/* Fee record information */}
              <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                      <Receipt size={21} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-800">
                        Fee Record
                      </h2>
                      <p className="text-sm text-slate-500">
                        Session-wise fee and outstanding balance.
                      </p>
                    </div>
                  </div>
                  {loadingFees && (
                    <LoaderCircle
                      size={19}
                      className="animate-spin text-emerald-600"
                    />
                  )}
                </div>

                {selectedFee ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase text-amber-700">
                          Existing fee record
                        </p>
                        <p className="mt-1 font-bold text-slate-800">
                          {selectedFee.receipt}
                        </p>
                      </div>
                      <StatusBadge status={selectedFee.status} />
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div>
                        <p className="text-xs text-slate-500">Total</p>
                        <p className="mt-1 font-bold text-slate-800">
                          {money(selectedFee.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Paid</p>
                        <p className="mt-1 font-bold text-emerald-700">
                          {money(selectedFee.paid)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Remaining</p>
                        <p className="mt-1 font-bold text-red-600">
                          {money(selectedFee.due)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-5 text-amber-800">
                      Payment isi existing fee record mein installment ke
                      roop mein add hogi. Naya duplicate fee record nahi
                      banega.
                    </p>
                  </div>
                ) : sessionAlreadyPaid ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    <p className="font-bold">
                      Is session ki fee already fully paid hai.
                    </p>
                    <p className="mt-1">
                      Agar additional fee charge karni hai, pehle fee
                      structure aur existing record verify karein.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                    <p className="font-bold">New fee record</p>
                    <p className="mt-1">
                      Is student ke selected session mein outstanding fee
                      record nahi mila. Class fee structure se naya record
                      create hoga.
                    </p>
                  </div>
                )}

                {!selectedFee && selectedStructure && (
                  <div className="mt-4 rounded-xl border p-4">
                    <h3 className="mb-3 text-sm font-bold text-slate-700">
                      Fee Structure Breakdown
                    </h3>
                    <div className="space-y-2">
                      {[
                        ["Tuition Fee", selectedStructure.tuition],
                        ["Admission Fee", selectedStructure.admission],
                        ["Examination Fee", selectedStructure.exam],
                        ["Computer Fee", selectedStructure.computer],
                        ["Library Fee", selectedStructure.library],
                        ["Transport Fee", selectedStructure.transport],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex justify-between gap-3 text-sm"
                        >
                          <span className="text-slate-500">{label}</span>
                          <span className="font-semibold text-slate-800">
                            {money(value)}
                          </span>
                        </div>
                      ))}
                      <div className="flex justify-between border-t pt-3 font-black">
                        <span>Total Fee</span>
                        <span className="text-emerald-700">
                          {money(total)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Payment form */}
              <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3 border-b pb-4">
                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                    <CreditCard size={22} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">
                      Collect Payment
                    </h2>
                    <p className="text-sm text-slate-500">
                      Enter the amount received from the student.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Amount Received (₹)" required>
                    <div className="relative">
                      <IndianRupee
                        size={17}
                        className="absolute left-3 top-3.5 text-slate-400"
                      />
                      <input
                        name="paid"
                        type="number"
                        min="0.01"
                        max={selectedFee ? selectedFee.due : total}
                        step="0.01"
                        value={form.paid}
                        onChange={updateField}
                        placeholder="Enter received amount"
                        className={`${inputClass} pl-9`}
                        required
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Maximum payable: {money(selectedFee ? selectedFee.due : total)}
                    </p>
                  </Field>

                  <Field label="Payment Method" required>
                    <select
                      name="paymentMethod"
                      value={form.paymentMethod}
                      onChange={updateField}
                      className={inputClass}
                    >
                      {METHODS.map((method) => (
                        <option key={method} value={method}>
                          {method}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Payment Date" required>
                    <div className="relative">
                      <CalendarDays
                        size={18}
                        className="absolute left-3 top-3.5 text-slate-400"
                      />
                      <input
                        name="paymentDate"
                        type="date"
                        value={form.paymentDate}
                        onChange={updateField}
                        className={`${inputClass} pl-10`}
                        required
                      />
                    </div>
                  </Field>

                  <Field label="Remarks (Optional)">
                    <input
                      name="remarks"
                      value={form.remarks}
                      onChange={updateField}
                      placeholder="Payment notes"
                      maxLength={1000}
                      className={inputClass}
                    />
                  </Field>
                </div>
              </section>

              {/* Previous records */}
              <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setShowPreviousFees((value) => !value)}
                  className="flex w-full items-center justify-between gap-3 p-5 text-left sm:p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                      <Receipt size={21} />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-800">
                        Previous Fee Records
                      </h2>
                      <p className="text-sm text-slate-500">
                        View all fee records and balances.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                      {existingFees.length}
                    </span>
                    {showPreviousFees ? (
                      <ChevronUp size={20} />
                    ) : (
                      <ChevronDown size={20} />
                    )}
                  </div>
                </button>

                {showPreviousFees && (
                  <div className="border-t p-5 sm:p-6">
                    {loadingFees ? (
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                        Loading fee records...
                      </div>
                    ) : existingFees.length === 0 ? (
                      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                        Is student ka koi previous fee record nahi mila.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {existingFees.map((fee) => (
                          <div
                            key={fee._id}
                            className="rounded-xl border p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="font-bold text-slate-800">
                                  {fee.receipt || "Fee Receipt"}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  Session: {fee.session || "Legacy / Not recorded"}
                                  {" · "}
                                  {formatDate(fee.createdAt)}
                                </p>
                              </div>
                              <StatusBadge status={fee.status} />
                            </div>

                            <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3">
                              <div>
                                <p className="text-xs text-slate-500">Total</p>
                                <p className="mt-1 font-bold text-slate-800">
                                  {money(fee.amount)}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-500">Paid</p>
                                <p className="mt-1 font-bold text-emerald-700">
                                  {money(fee.paid)}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-500">Due</p>
                                <p className="mt-1 font-bold text-red-600">
                                  {money(fee.due)}
                                </p>
                              </div>
                            </div>

                            <p className="mt-3 text-xs text-slate-500">
                              Payment Method: {fee.paymentMethod || "-"}
                              {" · "}
                              Last Payment: {formatDate(fee.paymentDate)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Link
                  href="/admin/fees"
                  className="rounded-xl border bg-white px-6 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    loadingSettings ||
                    loadingFees ||
                    !form.session ||
                    !selectedStructure ||
                    total <= 0 ||
                    sessionAlreadyPaid
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <Receipt size={19} />
                      {selectedFee
                        ? "Collect Installment"
                        : "Create Fee & Collect"}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right payment summary */}
            <aside className="h-fit rounded-2xl border bg-white p-5 shadow-sm lg:sticky lg:top-5 sm:p-6">
              <div className="flex items-center gap-3 border-b pb-4">
                <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                  <Wallet size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-800">
                    Payment Summary
                  </h2>
                  <p className="text-xs text-slate-500">
                    Live payment calculation
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Total Fee</span>
                  <span className="font-bold text-slate-800">
                    {money(currentTotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Already Paid</span>
                  <span className="font-bold text-emerald-700">
                    {money(currentPaid)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Current Due</span>
                  <span className="font-bold text-red-600">
                    {money(selectedFee ? selectedFee.due : total)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t pt-4 text-sm">
                  <span className="font-semibold text-slate-600">
                    Receiving Now
                  </span>
                  <span className="font-black text-emerald-700">
                    {money(amountReceived)}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-900 p-4 text-white">
                  <p className="text-xs font-semibold text-slate-300">
                    Balance After Payment
                  </p>
                  <p className="mt-2 text-2xl font-black">
                    {money(remainingDue)}
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <span className="text-sm font-semibold text-slate-600">
                    Payment Status
                  </span>
                  <StatusBadge status={paymentStatus} />
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-6 text-blue-800">
                  {selectedFee
                    ? "This payment will be added to the existing fee record. The remaining balance will update automatically."
                    : "A new fee record will be created for the selected academic session using the class fee structure."}
                </div>

                {receipt && (
                  <button
                    type="button"
                    onClick={printReceipt}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    <Printer size={18} />
                    Print Last Receipt
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => selectedStudent && loadExistingFees(selectedStudent)}
                  disabled={loadingFees}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={loadingFees ? "animate-spin" : ""}
                  />
                  Refresh Fee Records
                </button>
              </div>
            </aside>
          </form>
        </>
      )}
    </div>
  );
}
