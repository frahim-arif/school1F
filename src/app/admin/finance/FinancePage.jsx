
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Download,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  AlertCircle,
  X,
  RefreshCw,
  Loader2,
} from "lucide-react";

const API_ROOT = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_BASE = API_ROOT.endsWith("/api")
  ? API_ROOT
  : `${API_ROOT}/api`;

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const getToday = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const entryFields = (titleLabel) => [
  ["title", titleLabel],
  ["category", "Category"],
  ["amount", "Amount (₹)"],
  ["date", "Date"],
  ["method", "Payment Method"],
  ["party", "Received From / Paid To"],
  ["reference", "Reference Number"],
  ["remarks", "Remarks"],
];

const entryColumns = [
  "title",
  "category",
  "amount",
  "date",
  "method",
];

const entryLabels = (title) => ({
  title,
  category: "Category",
  amount: "Amount",
  date: "Date",
  method: "Payment Method",
});

const configs = {
  income: {
    title: "Other Income",
    description:
      "Manage school income apart from regular student fees.",
    icon: TrendingUp,
    fields: entryFields("Income Title"),
    columns: entryColumns,
    labels: entryLabels("Income Title"),
    categories: [
      "Admission",
      "Donation",
      "Transport",
      "Event",
      "Other",
    ],
    endpoint: "/finance/income",
    partyLabel: "receivedFrom",
  },

  expenses: {
    title: "School Expenses",
    description:
      "Record and manage the school's operating expenses.",
    icon: TrendingDown,
    fields: entryFields("Expense Title"),
    columns: entryColumns,
    labels: entryLabels("Expense Title"),
    categories: [
      "Salary",
      "Electricity",
      "Maintenance",
      "Stationery",
      "Transport",
      "Equipment",
      "Other",
    ],
    endpoint: "/finance/expenses",
    partyLabel: "paidTo",
  },

  transactions: {
    title: "Financial Transactions",
    description:
      "Review fee collections, other income, expenses and paid payroll.",
    icon: ArrowLeftRight,
    fields: [],
    columns: [
      "title",
      "type",
      "source",
      "category",
      "amount",
      "date",
      "method",
    ],
    labels: {
      title: "Description",
      type: "Type",
      source: "Source",
      category: "Category",
      amount: "Amount",
      date: "Date",
      method: "Method",
    },
    categories: [],
    endpoint: "/finance/transactions",
  },
};

const emptyForm = {
  title: "",
  category: "",
  amount: "",
  date: getToday(),
  method: "Cash",
  party: "",
  reference: "",
  remarks: "",
};

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

async function apiRequest(path, options = {}) {
  const token =
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token");

  if (!token) {
    throw new Error(
      "Admin login token nahi mila. Please dobara login karein."
    );
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

const normalizeRecord = (item, type) => ({
  ...item,
  id: item._id || item.id,
  title:
    item.title ||
    item.student ||
    item.description ||
    "Financial Transaction",
  amount: Number(item.amount || 0),
  date: item.date || item.paymentDate || item.createdAt || "",
  method: item.paymentMethod || item.method || "-",
  type: item.type || (type === "income" ? "Income" : "Expense"),
  source: item.source || "",
  category: item.category || "-",
});

export default function FinancePage({ type }) {
  const config = configs[type];

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({
    income: 0,
    expenses: 0,
    balance: 0,
  });

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadRecords = useCallback(async () => {
    if (!config) return;

    setLoading(true);
    setPageError("");

    try {
      const data = await apiRequest(
        `${config.endpoint}?limit=100`
      );

      const list = Array.isArray(data.records)
        ? data.records
        : [];

      setRecords(list.map((item) => normalizeRecord(item, type)));

      if (type === "transactions") {
        setSummary({
          income: Number(data.summary?.income || 0),
          expenses: Number(data.summary?.expenses || 0),
          balance: Number(data.summary?.balance || 0),
        });
      } else {
        setSummary({
          income:
            type === "income"
              ? Number(data.totalAmount || 0)
              : 0,
          expenses:
            type === "expenses"
              ? Number(data.totalAmount || 0)
              : 0,
          balance: 0,
        });
      }
    } catch (err) {
      setPageError(err.message || "Records load nahi ho sake.");
    } finally {
      setLoading(false);
    }
  }, [config, type]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return records;

    return records.filter((item) =>
      Object.values(item).some((value) =>
        String(value ?? "").toLowerCase().includes(q)
      )
    );
  }, [records, search]);

  if (!config) {
    return <p className="p-6">Invalid Finance page.</p>;
  }

  const Icon = config.icon;

  function openNewForm() {
    setForm({ ...emptyForm, date: getToday() });
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function editRecord(record) {
    setForm({
      title: record.title || "",
      category: record.category || "",
      amount: String(record.amount ?? ""),
      date: record.date
        ? new Date(record.date).toISOString().slice(0, 10)
        : getToday(),
      method: record.method || "Cash",
      party:
        record[config.partyLabel] ||
        record.receivedFrom ||
        record.paidTo ||
        "",
      reference: record.reference || "",
      remarks: record.description || record.remarks || "",
    });

    setEditingId(record.id);
    setShowForm(true);
    setError("");
  }

  async function saveRecord(event) {
    event.preventDefault();
    setError("");

    if (
      !form.title.trim() ||
      !form.category ||
      !form.amount ||
      Number(form.amount) <= 0 ||
      !Number.isFinite(Number(form.amount)) ||
      !form.date
    ) {
      setError(
        "Title, category, valid amount aur date required hain."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
      paymentMethod: form.method,
      reference: form.reference.trim(),
      description: form.remarks.trim(),
      [config.partyLabel]: form.party.trim(),
    };

    setSaving(true);

    try {
      const endpoint = editingId
        ? `${config.endpoint}/${editingId}`
        : config.endpoint;

      await apiRequest(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadRecords();
    } catch (err) {
      setError(err.message || "Record save nahi ho saka.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(id) {
    if (!window.confirm("Is record ko permanently delete karna hai?")) {
      return;
    }

    setPageError("");

    try {
      await apiRequest(`${config.endpoint}/${id}`, {
        method: "DELETE",
      });

      await loadRecords();
    } catch (err) {
      setPageError(err.message || "Record delete nahi ho saka.");
    }
  }

  function exportCSV() {
    const rows = [
      config.columns.map(
        (column) => config.labels[column] || column
      ),
      ...filtered.map((record) =>
        config.columns.map((column) => {
          if (column === "date") return formatDate(record.date);
          if (column === "amount") return record.amount;
          return record[column] ?? "";
        })
      ),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
      })
    );

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${type}-records.csv`;
    anchor.click();

    URL.revokeObjectURL(url);
  }

  const stats =
    type === "transactions"
      ? [
          ["Total Income", money(summary.income)],
          ["Total Expenses", money(summary.expenses)],
          ["Net Balance", money(summary.balance)],
        ]
      : [
          [
            type === "expenses" ? "Total Expenses" : "Total Income",
            money(type === "expenses" ? summary.expenses : summary.income),
          ],
          ["Total records", records.length],
          ["Visible records", filtered.length],
        ];

  const setField = (name) => (event) =>
    setForm((current) => ({
      ...current,
      [name]: event.target.value,
    }));

  const renderInput = (field) => {
    if (field === "category" || field === "method") {
      const options =
        field === "category"
          ? config.categories
          : ["Cash", "UPI", "Bank Transfer", "Card", "Cheque", "Other"];

      return (
        <select
          required={field === "category"}
          value={form[field]}
          onChange={setField(field)}
          className={fieldClass}
        >
          {field === "category" && (
            <option value="">Select category</option>
          )}

          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    if (field === "remarks") {
      return (
        <textarea
          rows={3}
          value={form.remarks}
          onChange={setField(field)}
          className={fieldClass}
          placeholder="Enter additional details"
        />
      );
    }

    return (
      <input
        required={["title", "amount", "date"].includes(field)}
        type={
          field === "amount"
            ? "number"
            : field === "date"
              ? "date"
              : "text"
        }
        min={field === "amount" ? "0.01" : undefined}
        step={field === "amount" ? "0.01" : undefined}
        value={form[field] || ""}
        onChange={setField(field)}
        className={fieldClass}
      />
    );
  };

  return (
    <main className="min-h-screen space-y-4 bg-slate-100/70 p-4 text-[13px] text-slate-700 sm:p-6">
      <header className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">
            {config.title}
          </h1>
          <p className="text-xs text-teal-100">
            {config.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            disabled={!records.length}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={14} />
            Export CSV
          </button>

          <button
            onClick={loadRecords}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-3.5 py-2 font-semibold text-white hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {type !== "transactions" && (
            <button
              onClick={openNewForm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300"
            >
              <Plus size={15} />
              Add Record
            </button>
          )}
        </div>
      </header>

      <div className="grid rounded-xl bg-white ring-1 ring-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-slate-200">
        {stats.map(([label, value]) => (
          <div key={label} className="px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="text-xl font-bold tabular-nums text-teal-950">
              {loading ? "Loading..." : value}
            </p>
          </div>
        ))}
      </div>

      {pageError && (
        <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-3 text-xs text-rose-800 ring-1 ring-rose-600/25">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{pageError}</span>
          <button
            onClick={() => setPageError("")}
            className="ml-auto"
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center">
          <h2 className="font-serif text-base font-bold text-teal-950">
            Records
          </h2>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search records..."
              className={`${fieldClass} pl-9`}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full whitespace-nowrap text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {config.columns.map((column) => (
                  <th
                    key={column}
                    className="px-4 py-2.5 font-semibold"
                  >
                    {config.labels[column] || column}
                  </th>
                ))}

                {type !== "transactions" && (
                  <th className="px-4 py-2.5 text-right font-semibold">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={
                      config.columns.length +
                      (type === "transactions" ? 0 : 1)
                    }
                    className="px-4 py-12 text-center"
                  >
                    <Loader2
                      size={24}
                      className="mx-auto animate-spin text-teal-700"
                    />
                    <p className="mt-2 text-slate-500">
                      Loading records from database...
                    </p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      config.columns.length +
                      (type === "transactions" ? 0 : 1)
                    }
                    className="px-4 py-10 text-center"
                  >
                    <Icon
                      size={28}
                      className="mx-auto text-teal-700/40"
                    />
                    <p className="mt-2 font-semibold text-slate-800">
                      No records found
                    </p>
                    <p className="text-xs text-slate-500">
                      {search
                        ? "Try another search term."
                        : "No database records are available yet."}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-teal-50/60"
                  >
                    {config.columns.map((column) => (
                      <td
                        key={column}
                        className={`px-4 py-2 ${
                          column === "amount"
                            ? "font-semibold tabular-nums text-slate-900"
                            : ""
                        }`}
                      >
                        {column === "amount" ? (
                          <span
                            className={
                              type === "transactions"
                                ? record.type === "Expense"
                                  ? "text-rose-700"
                                  : "text-emerald-700"
                                : "text-slate-900"
                            }
                          >
                            {type === "transactions" &&
                            record.type === "Expense"
                              ? "- "
                              : type === "transactions"
                                ? "+ "
                                : ""}
                            {money(record.amount)}
                          </span>
                        ) : column === "date" ? (
                          formatDate(record.date)
                        ) : column === "type" ? (
                          <span
                            className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
                              record.type === "Expense"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {record.type}
                          </span>
                        ) : (
                          record[column] || "-"
                        )}
                      </td>
                    ))}

                    {type !== "transactions" && (
                      <td className="px-4 py-2 text-right">
                        <button
                          onClick={() => editRecord(record)}
                          className="mr-1.5 rounded-md bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteRecord(record.id)}
                          className="rounded-md bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {records.length} loaded records.
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-teal-950/70 p-4">
          <form
            onSubmit={saveRecord}
            className="my-auto w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b-4 border-amber-400 bg-teal-950 px-4 py-3">
              <h2 className="font-serif text-base font-bold text-white">
                {editingId
                  ? "Edit Record"
                  : `Add ${config.title}`}
              </h2>

              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowForm(false)}
                className="rounded-full p-1.5 text-white hover:bg-white/15"
              >
                <X size={17} />
              </button>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2">
              {config.fields.map(([field, label]) => (
                <label
                  key={field}
                  className={`block ${
                    field === "remarks" ? "sm:col-span-2" : ""
                  }`}
                >
                  <span className="mb-1 block text-xs font-semibold text-slate-600">
                    {label}
                  </span>
                  {renderInput(field)}
                </label>
              ))}
            </div>

            {error && (
              <p className="mx-4 mb-3 rounded-lg bg-rose-50 p-2.5 font-semibold text-rose-700">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                {saving ? "Saving..." : "Save Record"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
