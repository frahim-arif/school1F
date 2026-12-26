
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Percent,
  User,
  RefreshCw,
  Loader2,
  X,
  AlertCircle,
  CalendarDays,
  Tag,
} from "lucide-react";

const API_ROOT = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_BASE = API_ROOT.endsWith("/api")
  ? API_ROOT
  : `${API_ROOT}/api`;

const emptyForm = {
  name: "",
  type: "Percentage",
  value: "",
  appliesTo: "All Classes",
  className: "",
  fromClass: "",
  toClass: "",
  admissionNo: "",
  validFrom: "",
  validTill: "",
  status: "Active",
  remarks: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10";

async function apiRequest(path, options = {}) {
  const token =
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token");

  if (!token) {
    throw new Error("Admin login token nahi mila. Please login karein.");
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

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function dateInput(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-2 text-3xl font-black text-slate-900">
            {value}
          </h2>
        </div>

        <div className={`rounded-2xl p-3 ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}

export default function DiscountPage() {
  const [discounts, setDiscounts] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    active: 0,
    percentage: 0,
    fixed: 0,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadDiscounts = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const data = await apiRequest("/finance/discounts");

      setDiscounts(
        Array.isArray(data.discounts) ? data.discounts : []
      );

      setSummary({
        total: Number(data.summary?.total || 0),
        active: Number(data.summary?.active || 0),
        percentage: Number(data.summary?.percentage || 0),
        fixed: Number(data.summary?.fixed || 0),
      });
    } catch (error) {
      setPageError(error.message || "Discounts load nahi ho sake.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDiscounts();
  }, [loadDiscounts]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return discounts;

    return discounts.filter((item) =>
      [
        item.name,
        item.type,
        item.appliesTo,
        item.className,
        item.fromClass,
        item.toClass,
        item.admissionNo,
        item.status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [discounts, search]);

  function setField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function openNewForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormError("");
    setShowForm(true);
  }

  function editDiscount(item) {
    setEditingId(item._id);

    setForm({
      name: item.name || "",
      type: item.type || "Percentage",
      value: String(item.value ?? ""),
      appliesTo: item.appliesTo || "All Classes",
      className: item.className || "",
      fromClass: item.fromClass || "",
      toClass: item.toClass || "",
      admissionNo: item.admissionNo || "",
      validFrom: dateInput(item.validFrom),
      validTill: dateInput(item.validTill),
      status: item.status || "Active",
      remarks: item.remarks || "",
    });

    setFormError("");
    setShowForm(true);
  }

  async function saveDiscount(event) {
    event.preventDefault();
    setFormError("");

    const value = Number(form.value);

    if (!form.name.trim()) {
      setFormError("Discount name required hai.");
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      setFormError("Valid discount value enter karein.");
      return;
    }

    if (form.type === "Percentage" && value > 100) {
      setFormError("Percentage discount 100% se zyada nahi ho sakta.");
      return;
    }

    if (
      form.appliesTo === "Specific Class" &&
      !form.className.trim()
    ) {
      setFormError("Please select a class.");
      return;
    }

    if (
      form.appliesTo === "Class Range" &&
      (!form.fromClass.trim() || !form.toClass.trim())
    ) {
      setFormError("From Class aur To Class select karein.");
      return;
    }

    if (
      form.appliesTo === "Student Specific" &&
      !form.admissionNo.trim()
    ) {
      setFormError("Student Admission Number required hai.");
      return;
    }

    if (
      form.validFrom &&
      form.validTill &&
      form.validTill < form.validFrom
    ) {
      setFormError("Valid Till date, Valid From se pehle nahi ho sakti.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      type: form.type,
      value,
      appliesTo: form.appliesTo,
      className: form.className.trim(),
      fromClass: form.fromClass.trim(),
      toClass: form.toClass.trim(),
      admissionNo: form.admissionNo.trim(),
      validFrom: form.validFrom || null,
      validTill: form.validTill || null,
      status: form.status,
      remarks: form.remarks.trim(),
    };

    setSaving(true);

    try {
      const endpoint = editingId
        ? `/finance/discounts/${editingId}`
        : "/finance/discounts";

      await apiRequest(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyForm });

      await loadDiscounts();
    } catch (error) {
      setFormError(error.message || "Discount save nahi ho saka.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteDiscount(item) {
    const confirmed = window.confirm(
      `Kya aap "${item.name}" discount permanently delete karna chahte hain?`
    );

    if (!confirmed) return;

    setPageError("");

    try {
      await apiRequest(`/finance/discounts/${item._id}`, {
        method: "DELETE",
      });

      await loadDiscounts();
    } catch (error) {
      setPageError(error.message || "Discount delete nahi ho saka.");
    }
  }

  function getAppliesTo(item) {
    if (item.appliesTo === "Specific Class") {
      return item.className || "Specific Class";
    }

    if (item.appliesTo === "Class Range") {
      return `${item.fromClass || "-"} to ${item.toClass || "-"}`;
    }

    if (item.appliesTo === "Student Specific") {
      return item.admissionNo || "Specific Student";
    }

    return "All Classes";
  }

  return (
    <main className="min-h-screen space-y-5 bg-slate-100/70 p-4 text-slate-700 sm:p-6">
      <header className="flex flex-col justify-between gap-4 rounded-2xl border-b-4 border-amber-400 bg-teal-950 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Percent className="text-amber-400" size={23} />
            <h1 className="text-2xl font-black text-white">
              Discount Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-teal-100">
            Manage fee discounts, scholarships and concessions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadDiscounts}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openNewForm}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-teal-950 hover:bg-amber-300"
          >
            <Plus size={17} />
            Add Discount
          </button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Discounts"
          value={summary.total}
          icon={Tag}
          color="bg-blue-50 text-blue-700"
        />

        <SummaryCard
          title="Active Discounts"
          value={summary.active}
          icon={User}
          color="bg-emerald-50 text-emerald-700"
        />

        <SummaryCard
          title="Percentage Discounts"
          value={summary.percentage}
          icon={Percent}
          color="bg-violet-50 text-violet-700"
        />

        <SummaryCard
          title="Fixed Discounts"
          value={summary.fixed}
          icon={Tag}
          color="bg-amber-50 text-amber-700"
        />
      </section>

      {pageError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{pageError}</span>
          <button
            onClick={() => setPageError("")}
            className="ml-auto"
            aria-label="Close error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-teal-950">
              Discount Records
            </h2>
            <p className="text-xs text-slate-500">
              {filtered.length} records displayed
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search discount..."
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[950px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-4">Discount Name</th>
                <th className="px-5 py-4 text-center">Type</th>
                <th className="px-5 py-4 text-center">Value</th>
                <th className="px-5 py-4 text-center">Applies To</th>
                <th className="px-5 py-4 text-center">Valid Till</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <Loader2 className="mx-auto animate-spin text-teal-700" size={28} />
                    <p className="mt-2 text-slate-500">
                      Loading discounts...
                    </p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <Percent size={32} className="mx-auto text-slate-300" />
                    <p className="mt-3 font-bold text-slate-700">
                      No discounts found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {search
                        ? "Try another search term."
                        : "Click Add Discount to create your first discount."}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item._id} className="transition hover:bg-emerald-50/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                          <Percent size={19} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">
                            {item.name}
                          </p>
                          {item.admissionNo && (
                            <p className="mt-0.5 text-xs text-slate-500">
                              Admission: {item.admissionNo}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {item.type}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center font-bold text-slate-900">
                      {item.type === "Percentage"
                        ? `${item.value}%`
                        : money(item.value)}
                    </td>

                    <td className="px-5 py-4 text-center">
                      {getAppliesTo(item)}
                    </td>

                    <td className="px-5 py-4 text-center">
                      {formatDate(item.validTill)}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          item.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => editDiscount(item)}
                          title="Edit Discount"
                          className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteDiscount(item)}
                          title="Delete Discount"
                          className="rounded-lg bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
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

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Showing {filtered.length} of {discounts.length} discounts.
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/65 p-3 sm:p-5">
          <form
            onSubmit={saveDiscount}
            className="my-auto max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b-4 border-amber-400 bg-teal-950 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {editingId ? "Edit Discount" : "Add New Discount"}
                </h2>
                <p className="mt-1 text-xs text-teal-100">
                  Enter discount details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-white hover:bg-white/10"
              >
                <X size={19} />
              </button>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Discount Name *
                </span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="e.g. Sibling Discount"
                  className={inputClass}
                />
              </label>

              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Discount Type *
                </span>
                <select
                  value={form.type}
                  onChange={(e) => setField("type", e.target.value)}
                  className={inputClass}
                >
                  <option value="Percentage">Percentage (%)</option>
                  <option value="Fixed">Fixed Amount (₹)</option>
                </select>
              </label>

              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Discount Value *
                </span>
                <input
                  required
                  type="number"
                  min="0.01"
                  max={form.type === "Percentage" ? "100" : undefined}
                  step="0.01"
                  value={form.value}
                  onChange={(e) => setField("value", e.target.value)}
                  placeholder={form.type === "Percentage" ? "10" : "500"}
                  className={inputClass}
                />
              </label>

              <label className="sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Applies To *
                </span>
                <select
                  value={form.appliesTo}
                  onChange={(e) => setField("appliesTo", e.target.value)}
                  className={inputClass}
                >
                  <option>All Classes</option>
                  <option>Specific Class</option>
                  <option>Class Range</option>
                  <option>Student Specific</option>
                </select>
              </label>

              {form.appliesTo === "Specific Class" && (
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-bold text-slate-600">
                    Class *
                  </span>
                  <select
                    required
                    value={form.className}
                    onChange={(e) => setField("className", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select Class</option>
                    {[
                      "Nursery", "LKG", "UKG",
                      "I", "II", "III", "IV", "V",
                      "VI", "VII", "VIII", "IX", "X", "XI", "XII",
                    ].map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>
              )}

              {form.appliesTo === "Class Range" && (
                <>
                  <label>
                    <span className="mb-1.5 block text-xs font-bold text-slate-600">
                      From Class *
                    </span>
                    <select
                      required
                      value={form.fromClass}
                      onChange={(e) => setField("fromClass", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select Class</option>
                      {[
                        "Nursery", "LKG", "UKG",
                        "I", "II", "III", "IV", "V",
                        "VI", "VII", "VIII", "IX", "X", "XI", "XII",
                      ].map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span className="mb-1.5 block text-xs font-bold text-slate-600">
                      To Class *
                    </span>
                    <select
                      required
                      value={form.toClass}
                      onChange={(e) => setField("toClass", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select Class</option>
                      {[
                        "Nursery", "LKG", "UKG",
                        "I", "II", "III", "IV", "V",
                        "VI", "VII", "VIII", "IX", "X", "XI", "XII",
                      ].map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}

              {form.appliesTo === "Student Specific" && (
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-bold text-slate-600">
                    Student Admission Number *
                  </span>
                  <input
                    required
                    value={form.admissionNo}
                    onChange={(e) => setField("admissionNo", e.target.value)}
                    placeholder="e.g. AMA-2026-001"
                    className={inputClass}
                  />
                </label>
              )}

              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Valid From
                </span>
                <input
                  type="date"
                  value={form.validFrom}
                  onChange={(e) => setField("validFrom", e.target.value)}
                  className={inputClass}
                />
              </label>

              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Valid Till
                </span>
                <input
                  type="date"
                  value={form.validTill}
                  onChange={(e) => setField("validTill", e.target.value)}
                  className={inputClass}
                />
              </label>

              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Status
                </span>
                <select
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value)}
                  className={inputClass}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>

              <label>
                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                  Remarks
                </span>
                <input
                  value={form.remarks}
                  onChange={(e) => setField("remarks", e.target.value)}
                  placeholder="Optional remarks"
                  className={inputClass}
                />
              </label>
            </div>

            {formError && (
              <div className="mx-5 mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                {formError}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-900 disabled:opacity-60"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Discount"
                    : "Save Discount"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
