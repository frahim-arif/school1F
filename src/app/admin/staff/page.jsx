"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus, Search, Users, GraduationCap, UserRoundCog, CheckCircle2, RefreshCw, UserX,
} from "lucide-react";

const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com/api"
).replace(/\/+$/, "");
const API_BASE = /\/api$/i.test(API_ORIGIN) ? API_ORIGIN : `${API_ORIGIN}/api`;

function getAuthHeaders() {
  const headers = { Accept: "application/json" };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(
      data.message ||
        (response.status === 401
          ? "Session expired. Please login again."
          : response.status === 403
            ? "You are not authorized to access staff records."
            : "Something went wrong.")
    );
  }
  return data;
}

const getStaffName = (staff) =>
  staff.name || [staff.firstName, staff.lastName].filter(Boolean).join(" ") || "Unnamed Staff";

function isTeacher(staff) {
  const designation = String(staff.designation || staff.role || "").toLowerCase();
  const department =
    typeof staff.department === "object"
      ? String(staff.department?.name || "")
      : String(staff.department || "");

  return (
    designation.includes("teacher") ||
    designation.includes("tutor") ||
    department.toLowerCase().includes("teaching")
  );
}

export default function StaffPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState("");

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/staff`, {
        method: "GET",
        headers: getAuthHeaders(),
        cache: "no-store",
      });
      const data = await parseResponse(response);
      setStaff(Array.isArray(data.staff) ? data.staff : []);
    } catch (err) {
      setError(err.message || "Backend se connection nahi ho saka. API URL aur server check karein.");
      setStaff([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const searchText = search.toLowerCase().trim();
  const filteredStaff = staff.filter((item) =>
    [
      getStaffName(item), item.staffId, item.designation, item.role,
      item.department?.name || item.department, item.phone, item.email, item.status,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchText)
  );

  const totalStaff = staff.length;
  const teachers = staff.filter(isTeacher).length;

  async function deactivateStaff(item) {
    if (!window.confirm(`Kya aap ${getStaffName(item)} ko inactive karna chahte hain?`)) return;

    setActionId(item._id);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/staff/${item._id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      const data = await parseResponse(response);

      // Backend DELETE route staff ko Inactive karta hai.
      if (data.staff) {
        setStaff((previous) => previous.map((s) => (s._id === item._id ? data.staff : s)));
      } else {
        await loadStaff();
      }
    } catch (err) {
      setError(err.message || "Staff inactive nahi ho saka.");
    } finally {
      setActionId("");
    }
  }

  const addStaff = () => router.push("/admin/staff/create");

  const stats = [
    ["Total Staff", totalStaff, Users, "bg-teal-50 text-teal-700"],
    ["Teachers", teachers, GraduationCap, "bg-emerald-50 text-emerald-700"],
    ["Non Teaching", totalStaff - teachers, UserRoundCog, "bg-amber-50 text-amber-700"],
    ["Active Staff", staff.filter((s) => s.status === "Active").length, CheckCircle2, "bg-indigo-50 text-indigo-700"],
  ];

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Staff Management</h1>
          <p className="text-xs text-teal-100">Manage teachers and school staff records</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={loadStaff} disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50 disabled:opacity-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button type="button" onClick={addStaff}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
            <Plus size={15} /> Add Staff
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <p>{error}</p>
          <button type="button" onClick={loadStaff} className="font-semibold underline">Try again</button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, Icon, color]) => (
          <div key={label} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200">
            <span className={`rounded-lg p-2 ${color}`}><Icon size={17} /></span>
            <div>
              <p className="text-xl font-bold tabular-nums text-slate-900">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-base font-bold text-teal-950">Staff List</h2>
            <p className="text-xs text-slate-500">
              Showing {filteredStaff.length} of {totalStaff} staff record(s)
            </p>
          </div>
          <div className="relative w-full md:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff..." aria-label="Search staff"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-12 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15" />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {["Name", "Staff ID", "Designation", "Type", "Phone", "Status", "Action"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    <RefreshCw size={20} className="mx-auto mb-2 animate-spin text-teal-700" />
                    Loading staff records...
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center">
                    <Users className="mx-auto mb-2 text-teal-700/40" size={30} />
                    <p className="font-semibold text-slate-800">
                      {search ? "No matching staff found" : "No staff records yet"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {search
                        ? "Search ka naam ya phone number check karein."
                        : "Add Staff button se pehla staff record banayein."}
                    </p>
                    {!search && (
                      <button type="button" onClick={addStaff}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-3.5 py-2 font-semibold text-white hover:bg-teal-900">
                        <Plus size={14} /> Add First Staff
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredStaff.map((item) => (
                  <tr key={item._id} className="hover:bg-teal-50/60">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-900">
                          {getStaffName(item).trim().charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{getStaffName(item)}</p>
                          {item.email && <p className="text-[11px] text-slate-500">{item.email}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2 tabular-nums">{item.staffId || "—"}</td>
                    <td className="px-4 py-2">{item.designation || "—"}</td>
                    <td className="px-4 py-2">
                      <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        isTeacher(item) ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
                      }`}>
                        {isTeacher(item) ? "Teacher" : "Non Teaching"}
                      </span>
                    </td>
                    <td className="px-4 py-2 tabular-nums">{item.phone || "—"}</td>
                    <td className="px-4 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                        item.status === "Inactive"
                          ? "bg-rose-50 text-rose-700 ring-rose-600/25"
                          : "bg-emerald-50 text-emerald-700 ring-emerald-600/25"
                      }`}>
                        {item.status || "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      {item.status === "Inactive" ? (
                        <span className="text-xs text-slate-400">Inactive</span>
                      ) : (
                        <button type="button" onClick={() => deactivateStaff(item)}
                          disabled={actionId === item._id} title="Deactivate staff"
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white disabled:opacity-50">
                          <UserX size={13} />
                          {actionId === item._id ? "Please wait..." : "Deactivate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
  
}