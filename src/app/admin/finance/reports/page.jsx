
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Download,
  CalendarDays,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Wallet,
  IndianRupee,
  AlertCircle,
} from "lucide-react";

const API_ROOT = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_BASE = API_ROOT.endsWith("/api")
  ? API_ROOT
  : `${API_ROOT}/api`;

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <h3 className="mt-2 text-xl font-black text-slate-900">
            {formatMoney(value)}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

export default function FinanceReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const loadReport = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (from) params.set("from", from);
      if (to) params.set("to", to);

      const token =
        localStorage.getItem("adminToken") ||
        localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE}/finance/reports?${params.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to load finance report.");
      }

      setReport(data.report || data.data || data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const exportReport = () => {
    if (!report) return;

    try {
      setExporting(true);

      const rows = [
        ["Adarsha Markaz Academy - Financial Report"],
        ["From Date", from || "All Dates"],
        ["To Date", to || "All Dates"],
        [],
        ["Particulars", "Amount (INR)"],
        ["Fee Collection", report.feeCollection || 0],
        ["Other Income", report.otherIncome || 0],
        ["Total Income", report.totalIncome || 0],
        ["Other Expenses", report.otherExpenses || 0],
        ["Payroll Expenses", report.payrollExpenses || 0],
        ["Total Expenses", report.totalExpenses || 0],
        ["Net Balance", report.netBalance || 0],
        [],
        ["Report Generated", new Date().toLocaleString("en-IN")],
      ];

      const csv = rows
        .map((row) =>
          row
            .map((value) => {
              const safeValue = String(value ?? "").replace(/"/g, '""');
              return `"${safeValue}"`;
            })
            .join(",")
        )
        .join("\r\n");

      const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `finance-report-${from || "all"}-${to || "all"}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const summaryItems = [
    {
      title: "Fee Collection",
      value: report?.feeCollection,
      icon: IndianRupee,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Other Income",
      value: report?.otherIncome,
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Total Income",
      value: report?.totalIncome,
      icon: Wallet,
      color: "bg-violet-50 text-violet-700",
    },
    {
      title: "Other Expenses",
      value: report?.otherExpenses,
      icon: TrendingDown,
      color: "bg-orange-50 text-orange-700",
    },
    {
      title: "Payroll Expenses",
      value: report?.payrollExpenses,
      icon: TrendingDown,
      color: "bg-rose-50 text-rose-700",
    },
    {
      title: "Total Expenses",
      value: report?.totalExpenses,
      icon: IndianRupee,
      color: "bg-red-50 text-red-700",
    },
  ];

  return (
    <main className="min-h-screen space-y-6 bg-slate-50/50 p-4 sm:p-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Finance Management
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Financial Reports
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            View actual school income, expenses and financial balance.
          </p>
        </div>

        <button
          onClick={loadReport}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh Report
        </button>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
            <FileText size={24} />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900">Report Filters</h2>
            <p className="text-sm text-slate-500">
              Select a date range to filter financial records.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">
              From Date
            </span>
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-600"
            />
          </label>

          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">
              To Date
            </span>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-600"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={loadReport}
            disabled={loading || (!!from && !!to && from > to)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <CalendarDays size={18} />
            Apply Filters
          </button>

          <button
            onClick={() => {
              setFrom("");
              setTo("");
            }}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Clear Dates
          </button>

          <button
            onClick={exportReport}
            disabled={!report || loading || exporting}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Download size={18} />
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </section>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Report could not be loaded</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
          <RefreshCw size={22} className="mr-3 animate-spin" />
          Loading financial report...
        </div>
      ) : report ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {summaryItems.map((item) => (
              <StatCard
                key={item.title}
                title={item.title}
                value={item.value}
                icon={item.icon}
                color={item.color}
              />
            ))}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Financial Overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Overall income and expenditure for the selected period.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {from || to ? `${from || "Beginning"} to ${to || "Today"}` : "All Dates"}
              </span>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-emerald-50 p-5">
                <p className="text-sm font-bold text-emerald-700">
                  Total Income
                </p>
                <p className="mt-2 text-2xl font-black text-emerald-800">
                  {formatMoney(report.totalIncome)}
                </p>
              </div>

              <div className="rounded-xl bg-red-50 p-5">
                <p className="text-sm font-bold text-red-700">
                  Total Expenses
                </p>
                <p className="mt-2 text-2xl font-black text-red-800">
                  {formatMoney(report.totalExpenses)}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-5">
                <p className="text-sm font-bold text-blue-700">
                  Net Balance
                </p>
                <p className="mt-2 text-2xl font-black text-blue-800">
                  {formatMoney(report.netBalance)}
                </p>
              </div>
            </div>
          </section>
        </>
      ) : (
        !error && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            No financial report data available.
          </div>
        )
      )}
    </main>
  );
}
