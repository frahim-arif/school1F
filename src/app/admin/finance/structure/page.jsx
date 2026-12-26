"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, X, LoaderCircle, RefreshCw } from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const feeFields = [
  { key: "tuition", label: "Tuition Fee" },
  { key: "admission", label: "Admission Fee" },
  { key: "exam", label: "Exam Fee" },
  { key: "computer", label: "Computer Fee" },
  { key: "library", label: "Library Fee" },
  { key: "transport", label: "Transport Fee" },
];

const emptyForm = {
  className: "",
  tuition: "0",
  admission: "0",
  exam: "0",
  computer: "0",
  library: "0",
  transport: "0",
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const getTotal = (item) =>
  feeFields.reduce((sum, field) => sum + (Number(item[field.key]) || 0), 0);

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

export default function FeeStructurePage() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadStructures = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/fee-structures`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Fee structures load nahi hui.");
      setRows(Array.isArray(data.structures) ? data.structures : []);
    } catch (err) {
      setError(err.message || "Backend se connection nahi ho raha.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStructures();
  }, [loadStructures]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((item) => String(item.className || "").toLowerCase().includes(query));
  }, [rows, search]);

  const totalMonthlyFees = rows.reduce(
    (sum, item) =>
      sum +
      ["tuition", "computer", "library", "transport"].reduce(
        (subtotal, field) => subtotal + (Number(item[field]) || 0),
        0
      ),
    0
  );
  const averageMonthlyFee = rows.length ? totalMonthlyFees / rows.length : 0;
  const highestFee = rows.reduce((highest, item) => Math.max(highest, getTotal(item)), 0);

  const openModal = (item) => {
    setEditingId(item ? item._id : null);
    setForm(
      item
        ? {
            className: item.className || "",
            ...Object.fromEntries(feeFields.map(({ key }) => [key, String(item[key] ?? 0)])),
          }
        : emptyForm
    );
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.className.trim()) return setError("Class name enter karein.");

    for (const field of feeFields) {
      const value = form[field.key];
      if (value === "" || !Number.isFinite(Number(value)) || Number(value) < 0) {
        return setError(`${field.label} valid non-negative amount hona chahiye.`);
      }
    }

    setSaving(true);
    try {
      const payload = {
        className: form.className.trim(),
        ...Object.fromEntries(feeFields.map(({ key }) => [key, Number(form[key])])),
      };
      const url = editingId
        ? `${API_BASE}/api/fee-structures/${editingId}`
        : `${API_BASE}/api/fee-structures`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Fee structure save nahi hui.");
      }

      setModalOpen(false);
      setNotice(
        editingId
          ? "Fee structure successfully update ho gayi."
          : "Fee structure successfully add ho gayi."
      );
      await loadStructures();
    } catch (err) {
      setError(err.message || "Fee structure save nahi hui.");
    } finally {
      setSaving(false);
    }
  };

  const deleteStructure = async (item) => {
    if (!window.confirm(`Kya aap "${item.className}" ki fee structure delete karna chahte hain?`)) return;

    setDeletingId(item._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${API_BASE}/api/fee-structures/${item._id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Delete nahi ho saka.");
      }
      setNotice("Fee structure delete ho gayi.");
      await loadStructures();
    } catch (err) {
      setError(err.message || "Delete karte waqt error aaya.");
    } finally {
      setDeletingId(null);
    }
  };

  const stats = [
    ["Total Classes", rows.length, "text-slate-900"],
    ["Average Monthly Fee", money(averageMonthlyFee), "text-teal-700"],
    ["Highest Total Fee", money(highestFee), "text-amber-700"],
  ];

  const emptyRow = (text) => (
    <tr>
      <td colSpan={9} className="px-4 py-10 text-center text-slate-500">{text}</td>
    </tr>
  );

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Fee Structure</h1>
          <p className="text-xs text-teal-100">Configure class-wise fee structure</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={loadStructures} disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50 disabled:opacity-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button type="button" onClick={() => openModal()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
            <Plus size={15} /> Add Structure
          </button>
        </div>
      </div>

      {error && !modalOpen && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">{error}</div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">{notice}</div>
      )}

      <div className="grid rounded-xl bg-white ring-1 ring-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-slate-200">
        {stats.map(([label, value, color]) => (
          <div key={label} className="px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">Showing {filteredRows.length} of {rows.length} classes</p>
          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search class..." aria-label="Search class" className={`${inputClass} pl-9`} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full whitespace-nowrap">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="sticky left-0 bg-slate-50 px-4 py-2.5 text-left font-semibold">Class</th>
                {["Tuition", "Admission", "Exam", "Computer", "Library", "Transport", "Total"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-right font-semibold">{h}</th>
                ))}
                <th className="px-4 py-2.5 text-center font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading
                ? emptyRow("Loading fee structures...")
                : filteredRows.length === 0
                ? emptyRow(
                    search
                      ? "Koi matching class nahi mili."
                      : "Abhi fee structure nahi hai. Add Structure par click karein."
                  )
                : filteredRows.map((item) => (
                    <tr key={item._id} className="group hover:bg-teal-50">
                      <td className="sticky left-0 bg-white px-4 py-2 font-serif font-bold text-teal-950 group-hover:bg-teal-50">
                        {item.className}
                      </td>
                      {feeFields.map(({ key }) => (
                        <td key={key} className="px-4 py-2 text-right tabular-nums text-slate-600">
                          {money(item[key])}
                        </td>
                      ))}
                      <td className="bg-amber-50/60 px-4 py-2 text-right font-bold tabular-nums text-teal-900">
                        {money(getTotal(item))}
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex justify-center gap-1.5">
                          <button type="button" title="Edit structure" aria-label="Edit structure"
                            onClick={() => openModal(item)}
                            className="rounded-md bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-600 hover:text-white">
                            <Pencil size={14} />
                          </button>
                          <button type="button" title="Delete structure" aria-label="Delete structure"
                            disabled={deletingId === item._id} onClick={() => deleteStructure(item)}
                            className="rounded-md bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-600 hover:text-white disabled:opacity-50">
                            {deletingId === item._id
                              ? <LoaderCircle size={14} className="animate-spin" />
                              : <Trash2 size={14} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-teal-950/70 p-4"
          onClick={() => !saving && setModalOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="fee-modal-title"
            className="my-auto w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b-4 border-amber-400 bg-teal-950 px-4 py-3">
              <h2 id="fee-modal-title" className="font-serif text-base font-bold text-white">
                {editingId ? "Edit Fee Structure" : "Add Fee Structure"}
              </h2>
              <button type="button" disabled={saving} onClick={() => setModalOpen(false)} aria-label="Close modal"
                className="rounded-full p-1.5 text-white hover:bg-white/15">
                <X size={17} />
              </button>
            </div>

            <form onSubmit={submitForm} className="space-y-3 p-4">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Class Name *</span>
                <input name="className" value={form.className} onChange={updateForm}
                  placeholder="e.g. Nursery, Class 1" required maxLength={80} className={inputClass} />
              </label>

              <div className="grid grid-cols-2 gap-3">
                {feeFields.map(({ key, label }) => (
                  <label key={key} className="block">
                    <span className="mb-1 block text-xs font-semibold text-slate-600">{label} (₹)</span>
                    <input type="number" name={key} value={form[key]} onChange={updateForm}
                      min="0" step="0.01" required className={inputClass} />
                  </label>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 ring-1 ring-amber-600/25">
                <span className="font-semibold">Total Fee</span>
                <span className="text-lg font-bold tabular-nums text-teal-900">{money(getTotal(form))}</span>
              </div>

              {error && <p role="alert" className="text-rose-700">{error}</p>}

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button type="button" disabled={saving} onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50 disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:opacity-50">
                  {saving ? <LoaderCircle size={14} className="animate-spin" /> : <Plus size={14} />}
                  {saving ? "Saving..." : editingId ? "Update Structure" : "Save Structure"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}