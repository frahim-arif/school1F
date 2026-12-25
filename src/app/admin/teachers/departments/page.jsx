"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Building2, Plus, Search, Pencil, Trash2, X, LoaderCircle,
  RefreshCw, CheckCircle2, XCircle, AlertCircle,
} from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://schoolnb.onrender.com"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api")
  ? `${API_BASE}/departments`
  : `${API_BASE}/api/departments`;

const emptyForm = { name: "", code: "", description: "", status: "Active" };

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

function Alert({ style, Icon, text, onClose }) {
  return (
    <div role="status" className={`flex items-start gap-2 rounded-xl border p-3 ${style}`}>
      <Icon size={16} className="mt-0.5 shrink-0" />
      <span className="flex-1">{text}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss">
        <X size={15} />
      </button>
    </div>
  );
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request(API_URL);
      setDepartments(Array.isArray(data) ? data : data.departments || data.data || []);
    } catch (err) {
      setError(err.message || "Departments load nahi ho paye.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (department) => {
    setEditingId(department._id);
    setForm({
      name: department.name || "",
      code: department.code || "",
      description: department.description || "",
      status: department.status || "Active",
    });
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: name === "code" ? value.toUpperCase().replace(/\s/g, "") : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.name.trim() || !form.code.trim()) {
      setError("Department name aur code dono required hain.");
      return;
    }

    setSaving(true);
    try {
      await request(editingId ? `${API_URL}/${editingId}` : API_URL, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          description: form.description.trim(),
          status: form.status,
        }),
      });

      setModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      setNotice(editingId ? "Department updated successfully." : "Department added successfully.");
      await loadDepartments();
    } catch (err) {
      setError(err.message || "Department save nahi hua.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (department) => {
    setError("");
    setNotice("");
    try {
      await request(`${API_URL}/${department._id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: department.name,
          code: department.code,
          description: department.description || "",
          status: department.status === "Active" ? "Inactive" : "Active",
        }),
      });
      setNotice("Department status updated.");
      await loadDepartments();
    } catch (err) {
      setError(err.message || "Status update nahi hua.");
    }
  };

  const handleDelete = async (department) => {
    if (!window.confirm(`Kya aap "${department.name}" department delete karna chahte hain?`)) return;
    setError("");
    setNotice("");
    try {
      await request(`${API_URL}/${department._id}`, { method: "DELETE" });
      setNotice("Department deleted successfully.");
      await loadDepartments();
    } catch (err) {
      setError(err.message || "Department delete nahi hua.");
    }
  };

  const term = search.trim().toLowerCase();
  const filtered = departments.filter((d) =>
    [d.name, d.code, d.description].some((v) => (v || "").toLowerCase().includes(term))
  );
  const activeCount = departments.filter((d) => d.status === "Active").length;

  const stats = [
    ["Total Departments", departments.length, "text-slate-900"],
    ["Active", activeCount, "text-emerald-700"],
    ["Inactive", departments.length - activeCount, "text-amber-700"],
  ];

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Departments</h1>
          <p className="text-xs text-teal-100">School departments ko manage karein.</p>
        </div>
        <button type="button" onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
          <Plus size={15} /> Add Department
        </button>
      </div>

      {notice && (
        <Alert style="border-emerald-200 bg-emerald-50 text-emerald-800" Icon={CheckCircle2}
          text={notice} onClose={() => setNotice("")} />
      )}
      {error && !modalOpen && (
        <Alert style="border-rose-200 bg-rose-50 text-rose-700" Icon={AlertCircle}
          text={error} onClose={() => setError("")} />
      )}

      <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl bg-white ring-1 ring-slate-200">
        {stats.map(([label, value, color]) => (
          <div key={label} className="px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-base font-bold text-teal-950">All Departments</h2>
            <p className="text-xs text-slate-500">{filtered.length} department(s) found</p>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search departments..." className={`${fieldClass} pl-9`} />
            </div>
            <button type="button" onClick={loadDepartments} disabled={loading}
              title="Refresh" aria-label="Refresh departments"
              className="rounded-lg border border-slate-200 px-2.5 hover:bg-slate-50 disabled:opacity-50">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-slate-500">
            <LoaderCircle size={22} className="mx-auto mb-2 animate-spin text-teal-700" />
            Loading departments...
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <Building2 size={30} className="mx-auto text-teal-700/40" />
            <h3 className="mt-2 font-semibold text-slate-800">
              {search ? "No matching departments" : "No departments yet"}
            </h3>
            <p className="text-xs text-slate-500">
              {search ? "Search term change karke dobara try karein." : "Apne school ka pehla department add karein."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Department</th>
                  <th className="px-4 py-2.5 font-semibold">Code</th>
                  <th className="hidden px-4 py-2.5 font-semibold md:table-cell">Description</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((department) => {
                  const active = department.status === "Active";
                  return (
                    <tr key={department._id} className="hover:bg-teal-50/60">
                      <td className="px-4 py-2 font-semibold text-slate-900">{department.name}</td>
                      <td className="px-4 py-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold">
                          {department.code}
                        </span>
                      </td>
                      <td className="hidden max-w-xs px-4 py-2 text-slate-500 md:table-cell">
                        <p className="line-clamp-2">{department.description || "—"}</p>
                      </td>
                      <td className="px-4 py-2">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                          active
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/25"
                            : "bg-slate-100 text-slate-600 ring-slate-300"
                        }`}>
                          {department.status || "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex justify-end gap-1.5">
                          {[
                            [active ? "Deactivate" : "Activate", active ? XCircle : CheckCircle2, toggleStatus, "bg-teal-50 text-teal-700 hover:bg-teal-100"],
                            ["Edit department", Pencil, openEditModal, "bg-amber-50 text-amber-700 hover:bg-amber-100"],
                            ["Delete department", Trash2, handleDelete, "bg-rose-50 text-rose-700 hover:bg-rose-100"],
                          ].map(([title, Icon, action, color]) => (
                            <button key={title} type="button" title={title} aria-label={title}
                              onClick={() => action(department)} className={`rounded-md p-1.5 ${color}`}>
                              <Icon size={14} />
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-teal-950/70 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}>
          <div role="dialog" aria-modal="true" aria-labelledby="department-modal-title"
            className="my-auto w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b-4 border-amber-400 bg-teal-950 px-4 py-3">
              <h2 id="department-modal-title" className="font-serif text-base font-bold text-white">
                {editingId ? "Edit Department" : "Add Department"}
              </h2>
              <button type="button" onClick={closeModal} disabled={saving} aria-label="Close modal"
                className="rounded-full p-1.5 text-white hover:bg-white/15 disabled:opacity-50">
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 p-4">
              {error && (
                <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-rose-700">{error}</div>
              )}
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Department Name *</span>
                <input name="name" value={form.name} onChange={handleChange} required maxLength={100}
                  placeholder="e.g. Science Department" className={fieldClass} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Department Code *</span>
                <input name="code" value={form.code} onChange={handleChange} required maxLength={20}
                  placeholder="e.g. SCI" className={`${fieldClass} uppercase`} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Description</span>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3}
                  maxLength={500} placeholder="Department ke baare mein likhein..." className={fieldClass} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Status</span>
                <select name="status" value={form.status} onChange={handleChange} className={fieldClass}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button type="button" onClick={closeModal} disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50 disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60">
                  {saving && <LoaderCircle size={14} className="animate-spin" />}
                  {saving ? "Saving..." : editingId ? "Update Department" : "Save Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}