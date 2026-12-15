
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Bus, Users, MapPin, Pencil, Trash2,
  X, Filter, FileSpreadsheet, FileText, CheckCircle2,
  IndianRupee, Route, RotateCcw
} from "lucide-react";

const STORAGE_KEY = "school_transport_assignments";

const emptyForm = {
  studentName: "",
  admissionNo: "",
  studentClass: "",
  section: "",
  routeName: "",
  vehicleNumber: "",
  pickupPoint: "",
  dropPoint: "",
  monthlyFee: "",
  startDate: "",
  status: "Active",
};

export default function StudentTransportAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const savedRoutes = localStorage.getItem("school_transport_routes");
      const savedVehicles = localStorage.getItem("school_transport_vehicles");

      if (saved) setAssignments(JSON.parse(saved));
      if (savedRoutes) setRoutes(JSON.parse(savedRoutes));
      if (savedVehicles) setVehicles(JSON.parse(savedVehicles));
    } catch (error) {
      console.error("Loading error:", error);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
    }
  }, [assignments, loaded]);

  const filtered = useMemo(() => {
    return assignments.filter((item) => {
      const term = search.toLowerCase();

      const matchesSearch = [
        item.studentName,
        item.admissionNo,
        item.studentClass,
        item.section,
        item.routeName,
        item.vehicleNumber,
        item.pickupPoint,
        item.dropPoint,
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      return (
        matchesSearch &&
        (statusFilter === "All" || item.status === statusFilter)
      );
    });
  }, [assignments, search, statusFilter]);

  const activeCount = assignments.filter(
    (item) => item.status === "Active"
  ).length;

  const inactiveCount = assignments.filter(
    (item) => item.status === "Inactive"
  ).length;

  const totalFees = assignments
    .filter((item) => item.status === "Active")
    .reduce((sum, item) => sum + Number(item.monthlyFee || 0), 0);

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      studentName: item.studentName || "",
      admissionNo: item.admissionNo || "",
      studentClass: item.studentClass || "",
      section: item.section || "",
      routeName: item.routeName || "",
      vehicleNumber: item.vehicleNumber || "",
      pickupPoint: item.pickupPoint || "",
      dropPoint: item.dropPoint || "",
      monthlyFee: item.monthlyFee || "",
      startDate: item.startDate || "",
      status: item.status || "Active",
    });
    setShowModal(true);
  };

  const saveAssignment = (e) => {
    e.preventDefault();

    const duplicate = assignments.some(
      (item) =>
        item.admissionNo.trim().toLowerCase() ===
          form.admissionNo.trim().toLowerCase() &&
        item.id !== editingId &&
        item.status === "Active"
    );

    if (duplicate) {
      alert("This student already has an active transport assignment.");
      return;
    }

    const data = {
      ...form,
      studentName: form.studentName.trim(),
      admissionNo: form.admissionNo.trim(),
      id: editingId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };

    if (editingId) {
      setAssignments((prev) =>
        prev.map((item) => item.id === editingId ? data : item)
      );
    } else {
      setAssignments((prev) => [data, ...prev]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteAssignment = (id) => {
    if (window.confirm("Delete this transport assignment?")) {
      setAssignments((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const toggleStatus = (item) => {
    setAssignments((prev) =>
      prev.map((row) =>
        row.id === item.id
          ? {
              ...row,
              status: row.status === "Active" ? "Inactive" : "Active",
            }
          : row
      )
    );
  };

  const exportExcel = () => {
    const headers = [
      "Student Name", "Admission No", "Class", "Section",
      "Route", "Vehicle", "Pickup Point", "Drop Point",
      "Monthly Fee", "Start Date", "Status",
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filtered.map((item) => [
      item.studentName,
      item.admissionNo,
      item.studentClass,
      item.section,
      item.routeName,
      item.vehicleNumber,
      item.pickupPoint,
      item.dropPoint,
      item.monthlyFee,
      item.startDate,
      item.status,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-transport-assignments.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6">
      <style jsx global>{`
        @media print {
          .no-print, aside, nav, header, button {
            display: none !important;
          }
          .print-area {
            width: 100% !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
          }
          .print-area table {
            width: 100% !important;
            min-width: 0 !important;
            font-size: 9px !important;
          }
          .print-area th, .print-area td {
            padding: 6px !important;
          }
        }
      `}</style>

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <Bus size={16} />
            Transportation / Student Assignments
          </div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Student Transport Assignment
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Assign students to school buses, routes and pickup points.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="no-print inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
        >
          <Plus size={19} />
          Assign Student
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Assignments"
          value={assignments.length}
          icon={<Users size={22} />}
          color="blue"
        />
        <StatCard
          title="Active Students"
          value={activeCount}
          icon={<CheckCircle2 size={22} />}
          color="emerald"
        />
        <StatCard
          title="Inactive Assignments"
          value={inactiveCount}
          icon={<Bus size={22} />}
          color="violet"
        />
        <StatCard
          title="Monthly Fee Total"
          value={`₹${totalFees.toLocaleString("en-IN")}`}
          icon={<IndianRupee size={22} />}
          color="amber"
        />
      </div>

      {/* Table */}
      <div className="print-area overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="no-print flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Student Assignments
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Student, route, vehicle and pickup information.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-56"
              />
            </div>

            <div className="relative">
              <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm sm:w-36"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button
              onClick={exportExcel}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700"
            >
              <FileSpreadsheet size={17} /> Excel
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
            >
              <FileText size={17} /> PDF / Print
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Class</th>
                <th className="px-5 py-4">Route</th>
                <th className="px-5 py-4">Vehicle</th>
                <th className="px-5 py-4">Pickup / Drop</th>
                <th className="px-5 py-4">Monthly Fee</th>
                <th className="px-5 py-4">Status</th>
                <th className="no-print px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-bold text-slate-800">{item.studentName}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.admissionNo}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {item.studentClass} {item.section && `- ${item.section}`}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-700">
                      <Route size={16} className="text-blue-500" />
                      {item.routeName || "—"}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-slate-700">
                    {item.vehicleNumber || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm text-slate-700">
                      <span className="text-xs text-slate-400">P:</span> {item.pickupPoint || "—"}
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      <span className="text-xs text-slate-400">D:</span> {item.dropPoint || "—"}
                    </p>
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-800">
                    ₹{Number(item.monthlyFee || 0).toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(item)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        item.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {item.status}
                    </button>
                  </td>

                  <td className="no-print px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(item)}
                        className="rounded-lg border border-blue-100 p-2 text-blue-600 hover:bg-blue-50"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deleteAssignment(item.id)}
                        className="rounded-lg border border-rose-100 p-2 text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <Users size={36} className="mx-auto text-slate-300" />
                    <h3 className="mt-4 font-bold text-slate-800">
                      No Assignments Found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Add a student transport assignment to get started.
                    </p>
                    {!search && statusFilter === "All" ? (
                      <button
                        onClick={openAdd}
                        className="no-print mt-4 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        <Plus size={16} className="mr-1 inline" />
                        Assign First Student
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("All");
                        }}
                        className="no-print mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
                      >
                        <RotateCcw size={15} /> Reset Filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          <span>Showing {filtered.length} of {assignments.length} assignments</span>
          <span>Student Transport Management</span>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="no-print fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Transport Assignment" : "Assign Student to Transport"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter student and transportation details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveAssignment}>
              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
                <div>
                  <label className={labelClass}>Student Name *</label>
                  <input
                    name="studentName"
                    value={form.studentName}
                    onChange={updateField}
                    placeholder="Enter student name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Admission Number *</label>
                  <input
                    name="admissionNo"
                    value={form.admissionNo}
                    onChange={updateField}
                    placeholder="Enter admission number"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Class *</label>
                  <select
                    name="studentClass"
                    value={form.studentClass}
                    onChange={updateField}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Class</option>
                    {[
                      "Nursery", "LKG", "UKG", "I", "II", "III", "IV",
                      "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"
                    ].map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Section</label>
                  <input
                    name="section"
                    value={form.section}
                    onChange={updateField}
                    placeholder="e.g. A"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Transportation Route *</label>
                  <select
                    name="routeName"
                    value={form.routeName}
                    onChange={updateField}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Route</option>
                    {routes.map((route) => (
                      <option key={route.id} value={route.routeName}>
                        {route.routeName} ({route.routeCode})
                      </option>
                    ))}
                  </select>
                  {routes.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      Add a route first in Routes Management.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Vehicle *</label>
                  <select
                    name="vehicleNumber"
                    value={form.vehicleNumber}
                    onChange={updateField}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Vehicle</option>
                    {vehicles
                      .filter((vehicle) => vehicle.status === "Active")
                      .map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.vehicleNumber}>
                          {vehicle.vehicleNumber} - {vehicle.vehicleType}
                        </option>
                      ))}
                  </select>
                  {vehicles.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      Add a vehicle first in Vehicles Management.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Pickup Point *</label>
                  <input
                    name="pickupPoint"
                    value={form.pickupPoint}
                    onChange={updateField}
                    placeholder="Student pickup location"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Drop Point *</label>
                  <input
                    name="dropPoint"
                    value={form.dropPoint}
                    onChange={updateField}
                    placeholder="Student drop location"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Monthly Transport Fee (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    name="monthlyFee"
                    value={form.monthlyFee}
                    onChange={updateField}
                    placeholder="e.g. 800"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Transport Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Assignment Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                    className={inputClass}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {editingId ? "Update Assignment" : "Save Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
