"use client";

import { useMemo, useState } from "react";
import {
  Search, Plus, Download, TrendingUp, TrendingDown, ArrowLeftRight, AlertCircle, X,
} from "lucide-react";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const entryFields = (titleLabel) => [
  ["title", titleLabel],
  ["category", "Category"],
  ["amount", "Amount (₹)"],
  ["date", "Date"],
  ["method", "Payment Method"],
  ["reference", "Reference Number"],
  ["remarks", "Remarks"],
];

const entryColumns = ["title", "category", "amount", "date", "method"];

const entryLabels = (title) => ({
  title, category: "Category", amount: "Amount", date: "Date", method: "Payment Method",
});

const configs = {
  income: {
    title: "Other Income",
    description: "Manage school income apart from regular student fees.",
    icon: TrendingUp,
    fields: entryFields("Income Title"),
    columns: entryColumns,
    labels: entryLabels("Income Title"),
    categories: ["Admission", "Donation", "Transport", "Event", "Other"],
  },
  expenses: {
    title: "School Expenses",
    description: "Record and manage the school's operating expenses.",
    icon: TrendingDown,
    fields: entryFields("Expense Title"),
    columns: entryColumns,
    labels: entryLabels("Expense Title"),
    categories: ["Salary", "Electricity", "Maintenance", "Stationery", "Transport", "Equipment", "Other"],
  },
  transactions: {
    title: "Financial Transactions",
    description: "Review income, expenses and payment records.",
    icon: ArrowLeftRight,
    fields: [],
    columns: ["title", "type", "category", "amount", "date", "method"],
    labels: {
      title: "Description", type: "Type", category: "Category",
      amount: "Amount", date: "Date", method: "Method",
    },
    categories: [],
  },
};

const emptyForm = {
  title: "",
  category: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  method: "Cash",
  reference: "",
  remarks: "",
};

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

export default function FinancePage({ type }) {
  const config = configs[type];
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const total = records.reduce((sum, item) => sum + Number(item.amount || 0), 0);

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
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function saveRecord(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.category || !form.amount || Number(form.amount) <= 0 || !form.date) {
      setError("Title, category, valid amount aur date required hain.");
      return;
    }

    const record = {
      ...form,
      amount: Number(form.amount),
      type,
      id: editingId || `${Date.now()}-${Math.random()}`,
      createdAt: new Date().toISOString(),
    };

    setRecords((current) =>
      editingId
        ? current.map((item) => (item.id === editingId ? record : item))
        : [record, ...current]
    );

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  }

  function editRecord(record) {
    setForm({
      title: record.title || "",
      category: record.category || "",
      amount: String(record.amount ?? ""),
      date: record.date || "",
      method: record.method || "Cash",
      reference: record.reference || "",
      remarks: record.remarks || "",
    });
    setEditingId(record.id);
    setShowForm(true);
    setError("");
  }

  function deleteRecord(id) {
    if (!window.confirm("Is record ko delete karna hai?")) return;
    setRecords((current) => current.filter((item) => item.id !== id));
  }

  function exportCSV() {
    const rows = [
      config.columns,
      ...filtered.map((record) => config.columns.map((column) => record[column] ?? "")),
    ];

    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\r\n");

    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${type}-records.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const stats = [
    [type === "expenses" ? "Total Expenses" : type === "income" ? "Total Income" : "Total Transactions", money(total)],
    ["Total records", records.length],
    ["Visible records", filtered.length],
  ];

  const setField = (name) => (event) => setForm({ ...form, [name]: event.target.value });

  const renderInput = (field) => {
    if (field === "category" || field === "method") {
      const options =
        field === "category"
          ? config.categories
          : ["Cash", "UPI", "Bank Transfer", "Card", "Cheque", "Other"];
      return (
        <select required={field === "category"} value={form[field]} onChange={setField(field)} className={fieldClass}>
          {field === "category" && <option value="">Select category</option>}
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      );
    }
    if (field === "remarks") {
      return <textarea rows={3} value={form.remarks} onChange={setField(field)} className={fieldClass} />;
    }
    return (
      <input
        required={["title", "amount", "date"].includes(field)}
        type={field === "amount" ? "number" : field === "date" ? "date" : "text"}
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
          <h1 className="font-serif text-xl font-bold text-white">{config.title}</h1>
          <p className="text-xs text-teal-100">{config.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCSV} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50">
            <Download size={14} /> Export CSV
          </button>
          {type !== "transactions" && (
            <button onClick={openNewForm} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
              <Plus size={15} /> Add Record
            </button>
          )}
        </div>
      </header>

      <div className="grid rounded-xl bg-white ring-1 ring-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-slate-200">
        {stats.map(([label, value]) => (
          <div key={label} className="px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="text-xl font-bold tabular-nums text-teal-950">{value}</p>
          </div>
        ))}
      </div>

      <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-600/25">
        <AlertCircle size={15} className="shrink-0" />
        Frontend preview: records are held in page memory only. Backend integration is still required.
      </p>

      <section className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center">
          <h2 className="font-serif text-base font-bold text-teal-950">Records</h2>
          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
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
                  <th key={column} className="px-4 py-2.5 font-semibold">{config.labels[column] || column}</th>
                ))}
                {type !== "transactions" && <th className="px-4 py-2.5 text-right font-semibold">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={config.columns.length + (type === "transactions" ? 0 : 1)} className="px-4 py-10 text-center">
                    <Icon size={28} className="mx-auto text-teal-700/40" />
                    <p className="mt-2 font-semibold text-slate-800">No records found</p>
                    <p className="text-xs text-slate-500">Add a record to see it listed here.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((record) => (
                  <tr key={record.id} className="hover:bg-teal-50/60">
                    {config.columns.map((column) => (
                      <td key={column} className={`px-4 py-2 ${column === "amount" ? "font-semibold tabular-nums text-slate-900" : ""}`}>
                        {column === "amount" ? money(record.amount) : record[column] || "-"}
                      </td>
                    ))}
                    {type !== "transactions" && (
                      <td className="px-4 py-2 text-right">
                        <button onClick={() => editRecord(record)} className="mr-1.5 rounded-md bg-amber-50 px-2.5 py-1 font-semibold text-amber-800 hover:bg-amber-100">
                          Edit
                        </button>
                        <button onClick={() => deleteRecord(record.id)} className="rounded-md bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100">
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
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-teal-950/70 p-4">
          <form onSubmit={saveRecord} className="my-auto w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b-4 border-amber-400 bg-teal-950 px-4 py-3">
              <h2 className="font-serif text-base font-bold text-white">
                {editingId ? "Edit Record" : `Add ${config.title}`}
              </h2>
              <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-full p-1.5 text-white hover:bg-white/15">
                <X size={17} />
              </button>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2">
              {config.fields.map(([field, label]) => (
                <label key={field} className={`block ${field === "remarks" ? "sm:col-span-2" : ""}`}>
                  <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
                  {renderInput(field)}
                </label>
              ))}
            </div>

            {error && <p className="mx-4 mb-3 rounded-lg bg-rose-50 p-2.5 font-semibold text-rose-700">{error}</p>}

            <div className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900">
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}