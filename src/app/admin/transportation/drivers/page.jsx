
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Users,
  Pencil,
  Trash2,
  X,
  Phone,
  IdCard,
  Bus,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  MapPin,
} from "lucide-react";

const STORAGE_KEY = "school_transport_drivers";

const emptyForm = {
  name: "",
  phone: "",
  alternatePhone: "",
  licenseNumber: "",
  licenseExpiry: "",
  address: "",
  assignedVehicle: "",
  joiningDate: "",
  status: "Active",
};

export default function DriversPage() {
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedDrivers = localStorage.getItem(STORAGE_KEY);
      const savedVehicles = localStorage.getItem(
        "school_transport_vehicles"
      );

      if (savedDrivers) setDrivers(JSON.parse(savedDrivers));
      if (savedVehicles) setVehicles(JSON.parse(savedVehicles));
    } catch (error) {
      console.error("Loading error:", error);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drivers));
    }
  }, [drivers, loaded]);

  const filteredDrivers = useMemo(() => {
    return drivers.filter((driver) => {
      const term = search.toLowerCase();

      const matchesSearch = [
        driver.name,
        driver.phone,
        driver.licenseNumber,
        driver.assignedVehicle,
        driver.address,
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      const matchesStatus =
        statusFilter === "All" || driver.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [drivers, search, statusFilter]);

  const activeCount = drivers.filter(
    (driver) => driver.status === "Active"
  ).length;

  const inactiveCount = drivers.filter(
    (driver) => driver.status === "Inactive"
  ).length;

  const expiringCount = drivers.filter((driver) => {
    const status = getLicenseStatus(driver.licenseExpiry);
    return status === "Expired" || status === "Expiring Soon";
  }).length;

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  function getLicenseStatus(date) {
    if (!date) return "Not Added";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(`${date}T00:00:00`);
    const days = Math.ceil(
      (expiry.getTime() - today.getTime()) / 86400000
    );

    if (days < 0) return "Expired";
    if (days <= 30) return "Expiring Soon";
    return "Valid";
  }

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (driver) => {
    setEditingId(driver.id);
    setForm({
      name: driver.name || "",
      phone: driver.phone || "",
      alternatePhone: driver.alternatePhone || "",
      licenseNumber: driver.licenseNumber || "",
      licenseExpiry: driver.licenseExpiry || "",
      address: driver.address || "",
      assignedVehicle: driver.assignedVehicle || "",
      joiningDate: driver.joiningDate || "",
      status: driver.status || "Active",
    });
    setShowModal(true);
  };

  const saveDriver = (e) => {
    e.preventDefault();

    const duplicate = drivers.some(
      (driver) =>
        driver.licenseNumber?.toLowerCase() ===
          form.licenseNumber.trim().toLowerCase() &&
        driver.id !== editingId
    );

    if (duplicate) {
      alert("This driving licence number is already registered.");
      return;
    }

    const driverData = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      licenseNumber: form.licenseNumber.trim().toUpperCase(),
      id:
        editingId ||
        `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };

    if (editingId) {
      setDrivers((prev) =>
        prev.map((driver) =>
          driver.id === editingId ? driverData : driver
        )
      );
    } else {
      setDrivers((prev) => [driverData, ...prev]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteDriver = (id) => {
    if (window.confirm("Are you sure you want to delete this driver?")) {
      setDrivers((prev) => prev.filter((driver) => driver.id !== id));
    }
  };

  const toggleStatus = (driver) => {
    setDrivers((prev) =>
      prev.map((item) =>
        item.id === driver.id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item
      )
    );
  };

  const exportExcel = () => {
    const headers = [
      "Driver Name",
      "Phone",
      "Alternate Phone",
      "Licence Number",
      "Licence Expiry",
      "Assigned Vehicle",
      "Joining Date",
      "Address",
      "Status",
    ];

    const rows = filteredDrivers.map((driver) => [
      driver.name,
      driver.phone,
      driver.alternatePhone,
      driver.licenseNumber,
      driver.licenseExpiry,
      driver.assignedVehicle,
      driver.joiningDate,
      driver.address,
      driver.status,
    ]);

    const escapeCSV = (value) =>
      `"${String(value || "").replace(/"/g, '""')}"`;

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
    link.download = "school-drivers.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    window.print();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6">
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }
          aside,
          nav,
          header,
          button,
          input,
          select,
          .no-print {
            display: none !important;
          }
          main {
            margin: 0 !important;
            padding: 0 !important;
          }
          .print-area {
            display: block !important;
            width: 100% !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
          }
          .print-area table {
            width: 100% !important;
            min-width: 0 !important;
            font-size: 10px !important;
          }
          .print-area th,
          .print-area td {
            padding: 7px !important;
          }
        }
      `}</style>

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <Bus size={16} />
            <span>Transportation</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Drivers</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Drivers Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage driver profiles, driving licences and assigned vehicles.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="no-print inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
        >
          <Plus size={19} />
          Add New Driver
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Drivers"
          value={drivers.length}
          icon={<Users size={22} />}
          color="blue"
        />
        <StatCard
          title="Active Drivers"
          value={activeCount}
          icon={<CheckCircle2 size={22} />}
          color="emerald"
        />
        <StatCard
          title="Inactive Drivers"
          value={inactiveCount}
          icon={<Users size={22} />}
          color="violet"
        />
        <StatCard
          title="Licence Alerts"
          value={expiringCount}
          icon={<AlertTriangle size={22} />}
          color="rose"
        />
      </div>

      {/* Drivers Table */}
      <div className="print-area overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="no-print flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Drivers
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Driver contact and licence information.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search drivers..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-56"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none sm:w-36"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button
              onClick={exportExcel}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              <FileSpreadsheet size={17} />
              Excel
            </button>

            <button
              onClick={exportPDF}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              <FileText size={17} />
              PDF / Print
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Driver</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Licence Number</th>
                <th className="px-5 py-4">Licence Expiry</th>
                <th className="px-5 py-4">Assigned Vehicle</th>
                <th className="px-5 py-4">Joining Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="no-print px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredDrivers.map((driver) => (
                <tr key={driver.id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                        {driver.name?.charAt(0)?.toUpperCase() || "D"}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">
                          {driver.name}
                        </p>
                        <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                          {driver.address || "Address not added"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-700">
                      {driver.phone}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {driver.alternatePhone || "No alternate number"}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                    {driver.licenseNumber}
                  </td>

                  <td className="px-5 py-4">
                    <DocumentBadge
                      status={getLicenseStatus(driver.licenseExpiry)}
                      date={driver.licenseExpiry}
                    />
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {driver.assignedVehicle || "Not Assigned"}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {driver.joiningDate || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(driver)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        driver.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {driver.status}
                    </button>
                  </td>

                  <td className="no-print px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditModal(driver)}
                        title="Edit Driver"
                        className="rounded-lg border border-blue-100 p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deleteDriver(driver.id)}
                        title="Delete Driver"
                        className="rounded-lg border border-rose-100 p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredDrivers.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <Users size={35} className="mx-auto text-slate-300" />
                    <h3 className="mt-4 font-bold text-slate-800">
                      No Drivers Found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Add your first driver to get started.
                    </p>
                    {!search && statusFilter === "All" && (
                      <button
                        onClick={openAddModal}
                        className="no-print mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
                      >
                        <Plus size={17} />
                        Add First Driver
                      </button>
                    )}
                    {(search || statusFilter !== "All") && (
                      <button
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("All");
                        }}
                        className="no-print mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
                      >
                        <RotateCcw size={15} />
                        Reset Filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          <span>
            Showing {filteredDrivers.length} of {drivers.length} drivers
          </span>
          <span>School Transportation Management</span>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="no-print fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Driver" : "Add New Driver"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter driver personal and licence information.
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

            <form onSubmit={saveDriver}>
              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
                <div>
                  <label className={labelClass}>Driver Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="Enter full name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Mobile Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={updateField}
                    placeholder="Enter mobile number"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Alternate Number</label>
                  <input
                    type="tel"
                    name="alternatePhone"
                    value={form.alternatePhone}
                    onChange={updateField}
                    placeholder="Optional mobile number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Driving Licence Number *</label>
                  <input
                    name="licenseNumber"
                    value={form.licenseNumber}
                    onChange={updateField}
                    placeholder="Enter licence number"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Licence Expiry Date</label>
                  <input
                    type="date"
                    name="licenseExpiry"
                    value={form.licenseExpiry}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Joining Date</label>
                  <input
                    type="date"
                    name="joiningDate"
                    value={form.joiningDate}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Assigned Vehicle</label>
                  <select
                    name="assignedVehicle"
                    value={form.assignedVehicle}
                    onChange={updateField}
                    className={inputClass}
                  >
                    <option value="">Select Vehicle</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.vehicleNumber}>
                        {vehicle.vehicleNumber} - {vehicle.vehicleType}
                      </option>
                    ))}
                  </select>
                  {vehicles.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      Add a vehicle first to assign it to this driver.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Driver Status</label>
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

                <div className="sm:col-span-2">
                  <label className={labelClass}>Full Address</label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    rows={3}
                    placeholder="Enter complete address"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {editingId ? "Update Driver" : "Save Driver"}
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
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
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

function DocumentBadge({ status, date }) {
  const styles = {
    Valid: "bg-emerald-50 text-emerald-700",
    Expired: "bg-rose-50 text-rose-700",
    "Expiring Soon": "bg-amber-50 text-amber-700",
    "Not Added": "bg-slate-100 text-slate-500",
  };

  return (
    <div>
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
      >
        {status}
      </span>
      {date && (
        <p className="mt-1 text-xs text-slate-400">
          {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN")}
        </p>
      )}
    </div>
  );
}
