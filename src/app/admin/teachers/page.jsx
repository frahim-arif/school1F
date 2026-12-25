"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus, Search, Eye, Pencil, Trash2, Phone, Mail, User,
  RefreshCw, AlertCircle, GraduationCap, Users,
} from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://schoolnb.onrender.com"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api") ? `${API_BASE}/teachers` : `${API_BASE}/api/teachers`;

const names = (list) =>
  (list || []).map((item) => (typeof item === "string" ? item : item?.name));

export default function TeachersPage() {
  const router = useRouter();
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, { method: "GET", cache: "no-store" });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) throw new Error(data.message || "Teachers load nahi ho sake.");

      const list = Array.isArray(data)
        ? data
        : data.teachers || data.data?.teachers || data.data || [];

      if (!Array.isArray(list)) throw new Error("Backend se teachers ka valid data nahi mila.");

      setTeachers(list);
    } catch (err) {
      setError(err.message || "Backend se connect nahi ho saka. Server check karein.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  const filteredTeachers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return teachers;

    return teachers.filter((t) =>
      [t.name, t.employeeId, t.email, t.phone, t.qualification, t.gender,
        ...names(t.classIds), ...names(t.subjectIds)]
        .some((value) => String(value || "").toLowerCase().includes(query))
    );
  }, [teachers, search]);

  const handleDelete = async (teacher) => {
    if (!window.confirm(`Kya aap "${teacher.name}" ko permanently delete karna chahte hain?`)) return;

    setDeletingId(teacher._id);
    setError("");

    try {
      const response = await fetch(`${API_URL}/${encodeURIComponent(teacher._id)}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Teacher delete nahi hua. Backend DELETE route check karein.");
      }

      setTeachers((previous) => previous.filter((item) => item._id !== teacher._id));
    } catch (err) {
      setError(err.message || "Teacher delete karte waqt error aaya.");
    } finally {
      setDeletingId(null);
    }
  };

  const stats = [
    ["Total Teachers", teachers.length, "text-slate-900"],
    ["Active", teachers.filter((t) => t.status === "Active").length, "text-emerald-700"],
    ["Inactive", teachers.filter((t) => t.status === "Inactive").length, "text-rose-700"],
  ];

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Teacher Management</h1>
          <p className="text-xs text-teal-100">Manage all teachers in your school</p>
        </div>
        <Link href="/admin/teachers/create"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
          <Plus size={15} /> Add Teacher
        </Link>
      </div>

      <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl bg-white ring-1 ring-slate-200">
        {stats.map(([label, value, color]) => (
          <div key={label} className="px-4 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, teacher ID, email or phone..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15" />
        </div>
        {!loading && (
          <p className="text-xs text-slate-500">
            Showing {filteredTeachers.length} of {teachers.length} teachers
          </p>
        )}
      </div>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <p className="flex items-center gap-2"><AlertCircle size={16} />{error}</p>
          <button type="button" onClick={loadTeachers} className="font-semibold underline">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white py-10 text-center ring-1 ring-slate-200">
          <RefreshCw size={22} className="mx-auto animate-spin text-teal-700" />
          <p className="mt-2 text-slate-500">Loading teachers...</p>
        </div>
      ) : filteredTeachers.length === 0 ? (
        <div className="rounded-xl bg-white px-4 py-10 text-center ring-1 ring-slate-200">
          <Users size={30} className="mx-auto text-teal-700/40" />
          <h2 className="mt-2 font-semibold text-slate-800">
            {search ? "No teachers found" : "No teachers added yet"}
          </h2>
          <p className="text-xs text-slate-500">
            {search
              ? "Try another name, teacher ID, email or phone number."
              : "Add your first teacher to start managing your staff."}
          </p>
          {!search && (
            <Link href="/admin/teachers/create"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-3.5 py-2 font-semibold text-white hover:bg-teal-900">
              <Plus size={14} /> Add First Teacher
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredTeachers.map((teacher) => (
            <div key={teacher._id} className="flex flex-col rounded-xl bg-white p-4 ring-1 ring-slate-200 transition hover:shadow-md hover:ring-teal-600">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-amber-400 bg-teal-50">
                  {teacher.photo ? (
                    <img src={teacher.photo} alt={teacher.name || "Teacher"} className="h-full w-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = "none"; }} />
                  ) : (
                    <User size={24} className="text-teal-700" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-serif text-base font-bold text-teal-950">
                    {teacher.name || "Unnamed Teacher"}
                  </h3>
                  <p className="text-[11px] text-slate-500">ID: {teacher.employeeId || "Not assigned"}</p>
                  <p className="truncate text-xs text-teal-700">
                    {teacher.qualification || "Qualification not provided"}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex-1 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                {[
                  [Phone, teacher.phone || "Phone not provided"],
                  [Mail, teacher.email || "Email not provided"],
                  [GraduationCap,
                    (Array.isArray(teacher.subjectIds) && names(teacher.subjectIds).filter(Boolean).join(", ")) ||
                    "No subjects assigned"],
                ].map(([Icon, value], index) => (
                  <p key={index} className="flex items-start gap-2">
                    <Icon size={14} className="mt-0.5 shrink-0 text-teal-700" />
                    <span className="break-all">{value}</span>
                  </p>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                  teacher.status === "Active"
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-600/25"
                    : "bg-rose-50 text-rose-700 ring-rose-600/25"
                }`}>
                  {teacher.status || "Unknown"}
                </span>
                <div className="flex gap-1.5">
                  <ActionButton label="View teacher" color="sky"
                    onClick={() => router.push(`/admin/teachers/${teacher._id}`)}>
                    <Eye size={14} />
                  </ActionButton>
                  <ActionButton label="Edit teacher" color="amber"
                    onClick={() => router.push(`/admin/teachers/${teacher._id}/edit`)}>
                    <Pencil size={14} />
                  </ActionButton>
                  <ActionButton label="Delete teacher" color="rose"
                    disabled={deletingId === teacher._id} onClick={() => handleDelete(teacher)}>
                    {deletingId === teacher._id
                      ? <RefreshCw size={14} className="animate-spin" />
                      : <Trash2 size={14} />}
                  </ActionButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ActionButton({ label, color, onClick, disabled, children }) {
  const colors = {
    sky: "bg-sky-50 text-sky-700 hover:bg-sky-600",
    amber: "bg-amber-50 text-amber-700 hover:bg-amber-600",
    rose: "bg-rose-50 text-rose-700 hover:bg-rose-600",
  };

  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      className={`rounded-md p-1.5 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${colors[color]}`}>
      {children}
    </button>
  );
}