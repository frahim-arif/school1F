"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Plus, Eye, Printer, RefreshCw, X } from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const getStatus = (fee) => {
  if (fee.status) return fee.status;
  if (Number(fee.due) <= 0) return "Paid";
  if (Number(fee.paid) > 0) return "Partial";
  return "Pending";
};

const statusStyles = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/25",
  Partial: "bg-amber-50 text-amber-800 ring-amber-600/25",
};

export default function FeesPage() {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({ totalAmount: 0, collected: 0, pending: 0, todayCollection: 0 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedFee, setSelectedFee] = useState(null);

  const loadFees = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");

    try {
      const [feesResponse, summaryResponse] = await Promise.all([
        fetch(`${API_BASE}/api/fees`, { cache: "no-store" }),
        fetch(`${API_BASE}/api/fees/summary`, { cache: "no-store" }),
      ]);

      const feesData = await feesResponse.json();
      const summaryData = await summaryResponse.json();

      if (!feesResponse.ok) {
        throw new Error(feesData.message || feesData.error || "Fees load nahi hui.");
      }
      if (!summaryResponse.ok) {
        throw new Error(summaryData.message || summaryData.error || "Fee summary load nahi hui.");
      }

      setFees(Array.isArray(feesData.fees) ? feesData.fees : []);

      const data = summaryData.summary || summaryData;
      setSummary({
        totalAmount: Number(data.totalAmount) || 0,
        collected: Number(data.collected) || 0,
        pending:
          data.pending !== undefined
            ? Number(data.pending) || 0
            : Math.max(0, (Number(data.totalAmount) || 0) - (Number(data.collected) || 0)),
        todayCollection: Number(data.todayCollection) || 0,
      });
    } catch (err) {
      setError(err.message || "Backend se connection nahi ho raha. Server check karein.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFees();
  }, [loadFees]);

  const filteredFees = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return fees;

    return fees.filter((fee) =>
      [fee.receipt, fee.admissionNo, fee.student, fee.className, fee.class, getStatus(fee)]
        .some((value) => String(value || "").toLowerCase().includes(query))
    );
  }, [fees, search]);

  const refresh = () => {
    setRefreshing(true);
    loadFees(false);
  };

  const printReceipt = (fee) => {
    const receiptWindow = window.open("", "_blank", "width=800,height=700");

    if (!receiptWindow) {
      alert("Receipt print karne ke liye browser mein pop-ups allow karein.");
      return;
    }

    const rows = [
      ["Receipt No.", fee.receipt],
      ["Student Name", fee.student],
      ["Admission No.", fee.admissionNo],
      ["Class", fee.className || fee.class || "-"],
      ["Total Fee", formatMoney(fee.amount)],
      ["Paid Amount", formatMoney(fee.paid)],
      ["Due Amount", formatMoney(fee.due)],
      ["Payment Date", formatDate(fee.paymentDate || fee.date)],
      ["Payment Method", fee.paymentMethod || "-"],
      ["Status", getStatus(fee)],
    ]
      .map(([label, value]) => `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`)
      .join("");

    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Fee Receipt - ${escapeHtml(fee.receipt || "")}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 35px; color: #172033; font-size: 13px; }
            h1 { text-align: center; margin-bottom: 4px; color: #042f2e; font-size: 22px; }
            p { text-align: center; color: #64748b; padding-bottom: 12px; border-bottom: 3px solid #fbbf24; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            td { padding: 9px 12px; border: 1px solid #ddd; }
            td:first-child { font-weight: bold; width: 40%; background: #f0fdfa; }
            .footer { margin-top: 45px; display: flex; justify-content: space-between; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>School Fee Receipt</h1>
          <p>Official Fee Payment Record</p>
          <table>${rows}</table>
          <div class="footer">
            <span>Parent/Guardian Signature</span>
            <span>Authorized Signature</span>
          </div>
          <script>window.onload = () => window.print();<\/script>
        </body>
      </html>
    `);

    receiptWindow.document.close();
  };

  const stats = [
    ["Collected", summary.collected, "text-emerald-700"],
    ["Pending", summary.pending, "text-rose-700"],
    ["Today's Collection", summary.todayCollection, "text-teal-700"],
  ];

  const emptyRow = (text) => (
    <tr>
      <td colSpan={8} className="px-4 py-10 text-center text-slate-500">{text}</td>
    </tr>
  );

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Fee Collection</h1>
          <p className="text-xs text-teal-100">Manage student fee payments</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={refresh} disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50 disabled:opacity-50">
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /> Refresh
          </button>
          <Link href="/admin/fees/collect"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
            <Plus size={15} /> Collect Fee
          </Link>
        </div>
      </div>

      <div className="grid rounded-xl bg-white ring-1 ring-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-slate-200">
        {stats.map(([label, value, color]) => (
          <div key={label} className="px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`text-xl font-bold tabular-nums ${color}`}>{formatMoney(value)}</p>
          </div>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <p>{error}</p>
          <button type="button" onClick={() => loadFees()} className="font-semibold underline">
            Try Again
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing {filteredFees.length} of {fees.length} fee records
          </p>
          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, admission no. or receipt..." aria-label="Search fees"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full whitespace-nowrap text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {["Receipt", "Student", "Class", "Amount", "Paid", "Due", "Status"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>
                ))}
                <th className="px-4 py-2.5 text-center font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading
                ? emptyRow("Loading fee records...")
                : filteredFees.length === 0
                ? emptyRow(
                    search
                      ? "Aapki search se koi fee record nahi mila."
                      : "Abhi koi fee record nahi hai. Collect Fee se pehli entry add karein."
                  )
                : filteredFees.map((item) => {
                    const status = getStatus(item);
                    return (
                      <tr key={item._id || item.id || item.receipt} className="hover:bg-teal-50/60">
                        <td className="px-4 py-2 font-semibold tabular-nums">{item.receipt || "-"}</td>
                        <td className="px-4 py-2">
                          <p className="font-semibold text-slate-900">{item.student || "-"}</p>
                          <p className="text-[11px] text-slate-500">{item.admissionNo || "-"}</p>
                        </td>
                        <td className="px-4 py-2">{item.className || item.class || "-"}</td>
                        <td className="px-4 py-2 tabular-nums">{formatMoney(item.amount)}</td>
                        <td className="px-4 py-2 font-semibold tabular-nums text-emerald-700">{formatMoney(item.paid)}</td>
                        <td className="px-4 py-2 font-semibold tabular-nums text-rose-700">{formatMoney(item.due)}</td>
                        <td className="px-4 py-2">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                            statusStyles[status] || "bg-rose-50 text-rose-700 ring-rose-600/25"
                          }`}>{status}</span>
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex justify-center gap-1.5">
                            <button type="button" title="View receipt details" aria-label={`View ${item.receipt}`}
                              onClick={() => setSelectedFee(item)}
                              className="rounded-md bg-sky-50 p-1.5 text-sky-700 hover:bg-sky-600 hover:text-white">
                              <Eye size={14} />
                            </button>
                            <button type="button" title="Print receipt" aria-label={`Print ${item.receipt}`}
                              onClick={() => printReceipt(item)}
                              className="rounded-md bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-600 hover:text-white">
                              <Printer size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-950/70 p-4"
          onClick={() => setSelectedFee(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="fee-details-title"
            className="max-h-full w-full max-w-md overflow-y-auto rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b-4 border-amber-400 bg-teal-950 px-4 py-3">
              <div>
                <h2 id="fee-details-title" className="font-serif text-base font-bold text-white">Fee Receipt Details</h2>
                <p className="text-xs text-teal-100">{selectedFee.receipt}</p>
              </div>
              <button type="button" onClick={() => setSelectedFee(null)} aria-label="Close receipt details"
                className="rounded-full p-1.5 text-white hover:bg-white/15">
                <X size={17} />
              </button>
            </div>

            <div className="p-4">
              <dl className="divide-y divide-slate-100">
                {[
                  ["Student", selectedFee.student],
                  ["Admission No.", selectedFee.admissionNo],
                  ["Class", selectedFee.className || selectedFee.class],
                  ["Total Amount", formatMoney(selectedFee.amount)],
                  ["Paid", formatMoney(selectedFee.paid)],
                  ["Due", formatMoney(selectedFee.due)],
                  ["Payment Date", formatDate(selectedFee.paymentDate || selectedFee.date)],
                  ["Payment Method", selectedFee.paymentMethod || "-"],
                  ["Status", getStatus(selectedFee)],
                  ["Remarks", selectedFee.remarks || "-"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="text-right font-semibold text-slate-900">{value || "-"}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" onClick={() => printReceipt(selectedFee)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900">
                <Printer size={15} /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
}