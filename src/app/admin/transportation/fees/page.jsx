
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X, Download, Printer,
  Wallet, CheckCircle, Clock, IndianRupee, Receipt, RefreshCw
} from "lucide-react";

const FEE_KEY = "school_transport_fees";
const ASSIGNMENT_KEY = "school_transport_assignments";

const emptyForm = {
  studentName: "",
  admissionNo: "",
  studentClass: "",
  routeName: "",
  vehicleNumber: "",
  month: new Date().toISOString().slice(0, 7),
  feeAmount: "",
  paidAmount: "",
  paymentDate: new Date().toISOString().slice(0, 10),
  paymentMode: "Cash",
  receiptNo: "",
  remarks: "",
};

function readData(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function money(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function getStatus(fee) {
  const total = Number(fee.feeAmount || 0);
  const paid = Number(fee.paidAmount || 0);

  if (paid >= total && total > 0) return "Paid";
  if (paid > 0) return "Partial";
  return "Pending";
}

function makeReceipt() {
  return "TRF-" + Date.now().toString().slice(-8);
}

export default function TransportFeesPage() {
  const [fees, setFees] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    const savedFees = readData(FEE_KEY);
    setFees(savedFees);
    setAssignments(readData(ASSIGNMENT_KEY));
  }, []);

  const saveFees = (data) => {
    setFees(data);
    localStorage.setItem(FEE_KEY, JSON.stringify(data));
  };

  const filteredFees = useMemo(() => {
    return fees.filter((fee) => {
      const text = [
        fee.studentName,
        fee.admissionNo,
        fee.routeName,
        fee.vehicleNumber,
        fee.receiptNo,
      ].join(" ").toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "All" || getStatus(fee) === statusFilter;
      const matchesMonth = !monthFilter || fee.month === monthFilter;

      return matchesSearch && matchesStatus && matchesMonth;
    });
  }, [fees, search, statusFilter, monthFilter]);

  const totalAmount = fees.reduce(
    (sum, fee) => sum + Number(fee.feeAmount || 0), 0
  );
  const totalPaid = fees.reduce(
    (sum, fee) => sum + Number(fee.paidAmount || 0), 0
  );
  const totalPending = Math.max(0, totalAmount - totalPaid);
  const paidCount = fees.filter((fee) => getStatus(fee) === "Paid").length;
  const pendingCount = fees.filter((fee) => getStatus(fee) !== "Paid").length;

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm, receiptNo: makeReceipt() });
    setShowModal(true);
  };

  const openEdit = (fee) => {
    setEditingId(fee.id);
    setForm({ ...emptyForm, ...fee });
    setShowModal(true);
  };

  const chooseAssignment = (id) => {
    const assignment = assignments.find((item) => String(item.id) === id);
    if (!assignment) return;

    setForm((old) => ({
      ...old,
      studentName: assignment.studentName || "",
      admissionNo: assignment.admissionNo || "",
      studentClass: assignment.studentClass || "",
      routeName: assignment.routeName || "",
      vehicleNumber: assignment.vehicleNumber || "",
      feeAmount: String(assignment.monthlyFee || ""),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const feeAmount = Number(form.feeAmount);
    const paidAmount = Number(form.paidAmount || 0);

    if (!form.studentName.trim() || !form.month || feeAmount <= 0) {
      alert("Student, month aur valid fee amount zaroori hain.");
      return;
    }

    if (paidAmount < 0 || paidAmount > feeAmount) {
      alert("Paid amount fee amount se zyada nahi ho sakta.");
      return;
    }

    const record = {
      ...form,
      id: editingId || Date.now().toString(),
      feeAmount,
      paidAmount,
      studentName: form.studentName.trim(),
      receiptNo: form.receiptNo || makeReceipt(),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      saveFees(fees.map((fee) => fee.id === editingId ? record : fee));
    } else {
      saveFees([{ ...record, createdAt: new Date().toISOString() }, ...fees]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteFee = (id) => {
    if (!confirm("Kya aap ye fee record delete karna chahte hain?")) return;
    saveFees(fees.filter((fee) => fee.id !== id));
  };

  const exportCSV = () => {
    const headers = [
      "Receipt No", "Student Name", "Admission No", "Class",
      "Route", "Vehicle", "Month", "Fee Amount", "Paid Amount",
      "Balance", "Status", "Payment Date", "Payment Mode", "Remarks",
    ];

    const rows = filteredFees.map((fee) => [
      fee.receiptNo,
      fee.studentName,
      fee.admissionNo,
      fee.studentClass,
      fee.routeName,
      fee.vehicleNumber,
      fee.month,
      fee.feeAmount,
      fee.paidAmount,
      Math.max(0, Number(fee.feeAmount || 0) - Number(fee.paidAmount || 0)),
      getStatus(fee),
      fee.paymentDate,
      fee.paymentMode,
      fee.remarks,
    ]);

    const csv = [
      headers.map(csvCell).join(","),
      ...rows.map((row) => row.map(csvCell).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transport-fees.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-area { border: 0 !important; padding: 0 !important; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border: 1px solid #ccc !important; padding: 7px !important; }
        }
      `}</style>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Transport Fees</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage student transport fees, payments and pending balances.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button onClick={exportCSV} className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
            <Download size={16} /> Excel / CSV
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
            <Printer size={16} /> PDF / Print
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Plus size={17} /> Add Fee
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat title="Total Fee Amount" value={money(totalAmount)} icon={<IndianRupee />} />
        <Stat title="Total Collected" value={money(totalPaid)} icon={<Wallet />} />
        <Stat title="Pending Balance" value={money(totalPending)} icon={<Clock />} />
        <Stat title="Paid Records" value={`${paidCount} / ${fees.length}`} icon={<CheckCircle />} />
      </div>

      <div className="no-print flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, admission no, route or receipt..."
            className="w-full rounded-lg border py-2.5 pl-10 pr-3 outline-none focus:border-blue-500"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border px-3 py-2.5">
          <option value="All">All Payments</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>
        <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="rounded-lg border px-3 py-2.5" />
        <button
          onClick={() => { setSearch(""); setStatusFilter("All"); setMonthFilter(""); }}
          className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 hover:bg-gray-50"
        >
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="print-area overflow-hidden rounded-xl border bg-white">
        <div className="border-b p-4">
          <h2 className="font-semibold text-gray-800">Student Fee Records</h2>
          <p className="text-sm text-gray-500">
            Showing {filteredFees.length} of {fees.length} records · {pendingCount} unpaid or partially paid
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Route / Vehicle</th>
                <th className="px-4 py-3">Month</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Paid</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Status</th>
                <th className="no-print px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredFees.length === 0 ? (
                <tr><td colSpan="9" className="px-4 py-12 text-center text-gray-500">No fee records found. Click Add Fee to create a record.</td></tr>
              ) : filteredFees.map((fee) => {
                const balance = Math.max(0, Number(fee.feeAmount || 0) - Number(fee.paidAmount || 0));
                const status = getStatus(fee);
                return (
                  <tr key={fee.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{fee.receiptNo || "—"}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">{fee.studentName}</p>
                      <p className="text-xs text-gray-500">{fee.admissionNo} · {fee.studentClass}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{fee.routeName || "—"}</p>
                      <p className="text-xs text-gray-500">{fee.vehicleNumber || "—"}</p>
                    </td>
                    <td className="px-4 py-3">{fee.month}</td>
                    <td className="px-4 py-3">{money(fee.feeAmount)}</td>
                    <td className="px-4 py-3 font-medium text-green-700">{money(fee.paidAmount)}</td>
                    <td className="px-4 py-3 font-medium text-red-600">{money(balance)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        status === "Paid" ? "bg-green-100 text-green-700" :
                        status === "Partial" ? "bg-amber-100 text-amber-700" :
                        "bg-red-100 text-red-700"
                      }`}>{status}</span>
                    </td>
                    <td className="no-print px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(fee)} title="Edit fee" className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Pencil size={16} /></button>
                        <button onClick={() => deleteFee(fee.id)} title="Delete fee" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {filteredFees.length > 0 && (
              <tfoot className="bg-gray-50 font-semibold">
                <tr>
                  <td colSpan="4" className="px-4 py-3 text-right">Filtered Total:</td>
                  <td className="px-4 py-3">{money(filteredFees.reduce((s, f) => s + Number(f.feeAmount || 0), 0))}</td>
                  <td className="px-4 py-3 text-green-700">{money(filteredFees.reduce((s, f) => s + Number(f.paidAmount || 0), 0))}</td>
                  <td className="px-4 py-3 text-red-600">{money(filteredFees.reduce((s, f) => s + Math.max(0, Number(f.feeAmount || 0) - Number(f.paidAmount || 0)), 0))}</td>
                  <td colSpan="2"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {showModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-6 w-full max-w-3xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold">{editingId ? "Edit Fee Record" : "Add Transport Fee"}</h2>
                <p className="text-sm text-gray-500">Enter student and payment details.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-2 hover:bg-gray-100"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {assignments.length > 0 && (
                <div>
                  <label className="mb-1 block text-sm font-medium">Select Existing Transport Assignment</label>
                  <select
                    defaultValue=""
                    onChange={(e) => chooseAssignment(e.target.value)}
                    className="w-full rounded-lg border p-2.5"
                  >
                    <option value="">Choose student (optional)</option>
                    {assignments.map((a) => (
                      <option key={a.id} value={String(a.id)}>
                        {a.studentName} — {a.admissionNo || "No admission no"}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Student Name *">
                  <input required value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="field" />
                </Field>
                <Field label="Admission Number">
                  <input value={form.admissionNo} onChange={(e) => setForm({ ...form, admissionNo: e.target.value })} className="field" />
                </Field>
                <Field label="Class">
                  <input value={form.studentClass} onChange={(e) => setForm({ ...form, studentClass: e.target.value })} className="field" />
                </Field>
                <Field label="Fee Month *">
                  <input required type="month" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} className="field" />
                </Field>
                <Field label="Route">
                  <input value={form.routeName} onChange={(e) => setForm({ ...form, routeName: e.target.value })} className="field" />
                </Field>
                <Field label="Vehicle Number">
                  <input value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className="field" />
                </Field>
                <Field label="Total Fee Amount (₹) *">
                  <input required type="number" min="0.01" step="0.01" value={form.feeAmount} onChange={(e) => setForm({ ...form, feeAmount: e.target.value })} className="field" />
                </Field>
                <Field label="Paid Amount (₹)">
                  <input type="number" min="0" step="0.01" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} className="field" />
                </Field>
                <Field label="Payment Date">
                  <input type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} className="field" />
                </Field>
                <Field label="Payment Mode">
                  <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })} className="field">
                    <option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Cheque</option><option>Other</option>
                  </select>
                </Field>
                <Field label="Receipt Number">
                  <input value={form.receiptNo} onChange={(e) => setForm({ ...form, receiptNo: e.target.value })} className="field" />
                </Field>
                <Field label="Remarks">
                  <input value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} className="field" placeholder="Optional note" />
                </Field>
              </div>

              <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                Current balance: <strong>{money(Math.max(0, Number(form.feeAmount || 0) - Number(form.paidAmount || 0)))}</strong>
              </div>

              <div className="flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-5 py-2.5">Cancel</button>
                <button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700">
                  {editingId ? "Update Fee" : "Save Fee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .field { width:100%; border:1px solid #d1d5db; border-radius:8px; padding:10px 12px; outline:none; background:white; font-size:14px; }
        .field:focus { border-color:#2563eb; }
      `}</style>
    </div>
  );
}

function Stat({ title, value, icon }) {
  return (
    <div className="flex items-center justify-between rounded-xl border bg-white p-5 shadow-sm">
      <div><p className="text-sm text-gray-500">{title}</p><p className="mt-1 text-xl font-bold text-gray-800">{value}</p></div>
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">{icon}</div>
    </div>
  );
}

function Field({ label, children }) {
  return <label className="block space-y-1.5"><span className="text-sm font-medium text-gray-700">{label}</span>{children}</label>;
}