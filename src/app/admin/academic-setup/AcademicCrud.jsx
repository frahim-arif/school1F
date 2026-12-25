"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { schoolRequest, extractList } from "@/lib/examApi";
import {
  Plus, Search, Pencil, Trash2, RefreshCw, X,
  GraduationCap, BookOpen, Users, Link2,
} from "lucide-react";

const iconMap = {
  classes: GraduationCap,
  sections: Users,
  subjects: BookOpen,
  "class-subjects": Link2,
};

// Har render par naya [] banne se baar-baar loading na ho
const EMPTY_LIST = [];

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

const getId = (item) => item?._id || item?.id || "";

const getError = (error) =>
  error?.response?.data?.message ||
  error?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

function getOptionLabel(option, field = {}) {
  if (option === null || option === undefined) return "";
  if (typeof option !== "object") return String(option);

  return (
    option[field.labelKey || "name"] ||
    option.name ||
    option.className ||
    option.subjectName ||
    option.title ||
    option.code ||
    getId(option) ||
    ""
  );
}

function Message({ role, style, text, onClose }) {
  return (
    <div role={role} className={`flex items-start justify-between gap-3 rounded-xl border p-3 ${style}`}>
      <span>{text}</span>
      <button type="button" onClick={onClose} aria-label="Close message">
        <X size={15} />
      </button>
    </div>
  );
}

export default function AcademicCrud({
  title,
  description,
  resource,
  fields = EMPTY_LIST,
  listKeys = EMPTY_LIST,
}) {
  const [items, setItems] = useState([]);
  const [options, setOptions] = useState({});
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const Icon = iconMap[resource] || BookOpen;

  const loadOptions = useCallback(async () => {
    const next = {};

    await Promise.all(
      fields.map(async (field) => {
        if (!field.optionsFrom) return;
        try {
          const result = await schoolRequest(field.optionsFrom);
          next[field.name] = extractList(result, [
            field.optionsKey || "",
            "items",
            "results",
            field.optionsFrom,
          ]);
        } catch (err) {
          console.error(`Failed to load dropdown "${field.label}":`, err);
          next[field.name] = [];
        }
      })
    );

    setOptions(next);
  }, [fields]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await schoolRequest(resource);
      const records = extractList(result, [...listKeys, "items", "results", resource]);
      setItems(Array.isArray(records) ? records : []);
      await loadOptions();
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, [resource, listKeys, loadOptions]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  function resetForm() {
    setForm({});
    setEditing(null);
    setError("");
    setNotice("");
  }

  function startEdit(item) {
    const values = {};
    fields.forEach((field) => {
      const value = item[field.name];
      values[field.name] = value && typeof value === "object" ? getId(value) : value ?? "";
    });

    setForm(values);
    setEditing(getId(item));
    setError("");
    setNotice("");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {};
      fields.forEach((field) => {
        const value = form[field.name];
        if (field.type === "number") {
          payload[field.name] = value === "" || value === undefined ? "" : Number(value);
        } else if (typeof value === "string") {
          payload[field.name] = value.trim();
        } else {
          payload[field.name] = value ?? "";
        }
      });

      await schoolRequest(editing ? `${resource}/${editing}` : resource, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      setNotice(editing ? "Record updated successfully." : "Record added successfully.");
      setForm({});
      setEditing(null);
      await loadItems();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    const id = getId(item);
    if (!id) return setError("Record ID nahi mila.");
    if (deleting) return;
    if (!window.confirm("Kya aap is record ko delete karna chahte hain?")) return;

    setDeleting(id);
    setError("");
    setNotice("");

    try {
      await schoolRequest(`${resource}/${id}`, { method: "DELETE" });
      if (editing === id) {
        setForm({});
        setEditing(null);
      }
      setNotice("Record deleted successfully.");
      await loadItems();
    } catch (err) {
      setError(getError(err));
    } finally {
      setDeleting(null);
    }
  }

  function displayValue(item, field) {
    const value = item?.[field.name];
    if (value === undefined || value === null || value === "") return "—";
    if (typeof value === "object") return getOptionLabel(value, field) || "—";

    if (field.type === "select") {
      const match = (field.options || options[field.name] || []).find(
        (option) => String(getId(option)) === String(value)
      );
      if (match) return getOptionLabel(match, field);
    }
    return String(value);
  }

  const filtered = items.filter((item) => {
    const term = search.trim().toLowerCase();
    return !term || fields.some((field) => displayValue(item, field).toLowerCase().includes(term));
  });

  const setValue = (name) => (event) =>
    setForm((previous) => ({ ...previous, [name]: event.target.value }));

  return (
    <main className="min-h-screen bg-slate-100/70 p-4 text-[13px] text-slate-700 sm:p-6">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4">
          <div>
            <Link href="/admin/academic-setup" className="text-xs font-semibold text-amber-300 hover:underline">
              ← Academic Setup
            </Link>
            <h1 className="flex items-center gap-2 font-serif text-xl font-bold text-white">
              <Icon size={19} /> {title}
            </h1>
            <p className="text-xs text-teal-100">{description}</p>
          </div>
          <button type="button" onClick={loadItems} disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50 disabled:opacity-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        {error && (
          <Message role="alert" style="border-rose-200 bg-rose-50 text-rose-700" text={error} onClose={() => setError("")} />
        )}
        {notice && (
          <Message role="status" style="border-emerald-200 bg-emerald-50 text-emerald-800" text={notice} onClose={() => setNotice("")} />
        )}

        <section className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
          <h2 className="mb-3 font-serif text-base font-bold text-teal-950">
            {editing ? "Edit Record" : "Add New Record"}
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((field) => (
              <label key={field.name} className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">
                  {field.label}
                  {field.required && <span className="text-rose-600"> *</span>}
                </span>

                {field.type === "select" ? (
                  <select required={field.required} value={form[field.name] ?? ""}
                    onChange={setValue(field.name)} className={fieldClass}>
                    <option value="">Select {field.label}</option>
                    {(field.options || options[field.name] || []).map((option, index) => (
                      <option key={getId(option) || `${field.name}-${index}`} value={getId(option)}>
                        {getOptionLabel(option, field)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input type={field.type || "text"} required={field.required} min={field.min} max={field.max}
                    placeholder={field.placeholder || `Enter ${field.label}`}
                    value={form[field.name] ?? ""} onChange={setValue(field.name)} className={fieldClass} />
                )}
              </label>
            ))}

            <div className="flex items-end gap-2">
              <button type="submit" disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-50">
                <Plus size={15} />
                {saving ? "Saving..." : editing ? "Update" : "Save"}
              </button>
              {editing && (
                <button type="button" onClick={resetForm} disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100 disabled:opacity-50">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="font-serif text-base font-bold text-teal-950">{title} List</h2>
              <p className="text-xs text-slate-500">Total records: {items.length}</p>
            </div>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search records..." aria-label="Search records" className={`${fieldClass} px-9`} />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-500">Loading records...</p>
          ) : filtered.length === 0 ? (
            <p className="p-8 text-center text-slate-500">
              {search ? "No matching records found." : "No records found."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">#</th>
                    {fields.map((field) => (
                      <th key={field.name} className="px-4 py-2.5 font-semibold">{field.label}</th>
                    ))}
                    <th className="px-4 py-2.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item, index) => {
                    const id = getId(item);
                    return (
                      <tr key={id || index} className="hover:bg-teal-50/60">
                        <td className="px-4 py-2 tabular-nums text-slate-400">{index + 1}</td>
                        {fields.map((field) => (
                          <td key={field.name} className="px-4 py-2">{displayValue(item, field)}</td>
                        ))}
                        <td className="px-4 py-2">
                          <div className="flex justify-end gap-1.5">
                            <button type="button" onClick={() => startEdit(item)}
                              disabled={!id || saving || deleting !== null}
                              title="Edit" aria-label={`Edit record ${index + 1}`}
                              className="rounded-md bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50">
                              <Pencil size={14} />
                            </button>
                            <button type="button" onClick={() => handleDelete(item)}
                              disabled={!id || deleting !== null || saving}
                              title="Delete" aria-label={`Delete record ${index + 1}`}
                              className="rounded-md bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50">
                              {deleting === id ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}