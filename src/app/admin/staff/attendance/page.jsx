"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Save, RefreshCw, AlertCircle } from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/$/, "");

const today = () => {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

function getHeaders(json = false) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false || data._status === false) {
    throw new Error(data.message || data._message || `Request failed (${response.status})`);
  }
  return data;
}

const staffName = (staff) =>
  staff?.name || [staff?.firstName, staff?.lastName].filter(Boolean).join(" ") || "Unknown Staff";

const staffIdOf = (staff) => (typeof staff === "string" ? staff : staff?._id || staff?.id);

// department object ho to uska naam
const departmentName = (person) => person.department?.name || person.department || "";

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();
  if (value === "present") return "Present";
  if (value === "absent") return "Absent";
  if (value === "leave" || value === "on leave") return "Leave";
  return "Unmarked";
}

const statusStyles = {
  Present: "border-emerald-300 bg-emerald-50 text-emerald-800",
  Absent: "border-rose-300 bg-rose-50 text-rose-800",
  Leave: "border-indigo-300 bg-indigo-50 text-indigo-800",
  Unmarked: "border-slate-200 bg-white text-slate-600",
};

export default function StaffAttendancePage() {
  const [search, setSearch] = useState("");
  const [date, setDate] = useState(today());
  const [staff, setStaff] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const [staffResponse, attendanceResponse] = await Promise.all([
        fetch(`${API_BASE}/api/staff`, { headers: getHeaders(), cache: "no-store" }),
        fetch(`${API_BASE}/api/staff-attendance?date=${encodeURIComponent(date)}`, {
          headers: getHeaders(),
          cache: "no-store",
        }),
      ]);

      const [staffData, attendanceData] = await Promise.all([
        readResponse(staffResponse),
        readResponse(attendanceResponse),
      ]);

      const staffRecords = Array.isArray(staffData)
        ? staffData
        : staffData.staff || staffData.data || staffData.records || [];

      const attendanceRecords = Array.isArray(attendanceData)
        ? attendanceData
        : attendanceData.attendance || attendanceData.records || attendanceData.data || [];

      const map = {};
      attendanceRecords.forEach((record) => {
        const id = staffIdOf(record.staff || record.staffId);
        if (id) map[id] = normalizeStatus(record.status);
      });

      setStaff(
        staffRecords.filter((p) => !p.status || String(p.status).toLowerCase() === "active")
      );
      setAttendance(map);
    } catch (err) {
      setError(
        `${err.message || "Attendance load nahi ho saki."} API check karein: ${API_BASE}/api/staff-attendance`
      );
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();
    return staff.filter((p) =>
      [staffName(p), p.staffId, p.designation, p.role, departmentName(p)]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [staff, search]);

  const values = staff.map((p) => attendance[staffIdOf(p)] || "Unmarked");
  const countOf = (status) => values.filter((v) => v === status).length;
  const unmarked = countOf("Unmarked");

  function changeAttendance(id, value) {
    setAttendance((previous) => ({ ...previous, [id]: value }));
    setNotice("");
  }

  async function saveAttendance() {
    if (!staff.length) {
      setError("Save karne ke liye staff records nahi mile.");
      return;
    }

    const missing = staff.filter(
      (p) => !["Present", "Absent", "Leave"].includes(attendance[staffIdOf(p)])
    );
    if (missing.length > 0) {
      setError(
        `${missing.length} staff member(s) ki attendance select nahi hui. Sabhi staff ki attendance select karein.`
      );
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      // Backend ko staffId + date par upsert karna chahiye.
      const results = await Promise.all(
        staff.map(async (person) => {
          const id = staffIdOf(person);
          const response = await fetch(`${API_BASE}/api/staff-attendance/check-in`, {
            method: "POST",
            headers: getHeaders(true),
            body: JSON.stringify({ staffId: id, date, status: attendance[id] }),
          });
          return readResponse(response);
        })
      );

      // pehle reload, phir message, warna reload message ko hata deta hai
      await loadAttendance();
      setNotice(`Attendance saved successfully for ${results.length} staff members.`);
    } catch (err) {
      setError(
        `${err.message || "Attendance save nahi ho saki."} Backend check-in route aur request format verify karein.`
      );
    } finally {
      setSaving(false);
    }
  }

  const stats = [
    ["Total Staff", staff.length, "text-slate-900"],
    ["Present", countOf("Present"), "text-emerald-700"],
    ["Absent", countOf("Absent"), "text-rose-700"],
    ["Leave", countOf("Leave"), "text-indigo-700"],
    ["Unmarked", unmarked, "text-amber-700"],
  ];

  const emptyRow = (text) => (
    <tr>
      <td colSpan={4} className="px-4 py-10 text-center text-slate-500">{text}</td>
    </tr>
  );

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Staff Attendance</h1>
          <p className="text-xs text-teal-100">Manage daily staff attendance records</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)}
            aria-label="Attendance date"
            className="rounded-lg bg-white px-3 py-2 font-semibold text-teal-950 outline-none focus:ring-2 focus:ring-amber-400" />
          <button type="button" onClick={loadAttendance} disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300 disabled:opacity-50">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="break-words">{error}</p>
            <button type="button" onClick={loadAttendance} className="font-semibold underline">Try again</button>
          </div>
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">{notice}</div>
      )}

      <div className="grid grid-cols-5 rounded-xl bg-white py-3 ring-1 ring-slate-200">
        {stats.map(([label, value, color]) => (
          <div key={label} className="px-1 text-center">
            <p className={`text-xl font-bold tabular-nums ${color}`}>{value}</p>
            <p className="text-[11px] text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-white ring-1 ring-slate-200">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h2 className="font-serif text-base font-bold text-teal-950">Attendance Records</h2>
            <p className="text-xs text-slate-500">
              Showing {filteredStaff.length} of {staff.length} staff members
              {unmarked > 0 && <span className="text-amber-700"> · {unmarked} unmarked</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search staff..." aria-label="Search staff"
                className="rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15" />
            </div>
            <button type="button" onClick={saveAttendance} disabled={loading || saving || staff.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-50">
              {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {["Staff Name", "Role", "Department", "Attendance"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading
                ? emptyRow("Loading staff attendance...")
                : filteredStaff.length === 0
                ? emptyRow(staff.length === 0 ? "No active staff records found." : "No staff match your search.")
                : filteredStaff.map((person) => {
                    const id = staffIdOf(person);
                    const status = attendance[id] || "Unmarked";

                    return (
                      <tr key={id} className="hover:bg-teal-50/60">
                        <td className="px-4 py-2">
                          <p className="font-semibold text-slate-900">{staffName(person)}</p>
                          {person.staffId && <p className="text-[11px] text-slate-500">ID: {person.staffId}</p>}
                        </td>
                        <td className="px-4 py-2">{person.designation || person.role || "—"}</td>
                        <td className="px-4 py-2">{departmentName(person) || "—"}</td>
                        <td className="px-4 py-2">
                          <select value={status} onChange={(e) => changeAttendance(id, e.target.value)}
                            aria-label={`Attendance for ${staffName(person)}`}
                            className={`w-32 rounded-lg border px-2 py-1.5 font-semibold outline-none focus:ring-2 focus:ring-teal-600/30 ${statusStyles[status]}`}>
                            <option value="Unmarked">Select status</option>
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Leave">Leave</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}