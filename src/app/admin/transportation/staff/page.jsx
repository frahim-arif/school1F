
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X, Users, UserRound,
  Phone, Download, Printer, RefreshCw, ShieldCheck
} from "lucide-react";

const STAFF_KEY = "school_transport_drivers";
const VEHICLE_KEY = "school_transport_vehicles";

const emptyForm = {
  name: "",
  staffType: "Driver",
  phone: "",
  alternatePhone: "",
  licenseNumber: "",
  licenseExpiry: "",
  address: "",
  assignedVehicle: "",
  joiningDate: "",
  status: "Active",
};

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function todayLocal() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function escapeCSV(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export default function TransportStaffPage() {
  const [staff, setStaff] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setStaff(readStorage(STAFF_KEY));
    setVehicles(readStorage(VEHICLE_KEY));
  }, []);

  const saveStaff = (data) => {
    setStaff(data);
    localStorage.setItem(STAFF_KEY, JSON.stringify(data));
  };

  const filteredStaff = useMemo(() => {
    return staff.filter((person) => {
      const matchesSearch = [
        person.name,
        person.phone,
        person.licenseNumber,
        person.assignedVehicle,
        person.staffType || "Driver",
      ].join(" ").toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All" ||
        (person.staffType || "Driver") === typeFilter;

      const matchesStatus =
        statusFilter === "All" || person.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [staff, search, typeFilter, statusFilter]);

  const activeCount = staff.filter((p) => p.status === "Active").length;
  const driverCount = staff.filter(
    (p) => (p.staffType || "Driver") === "Driver"
  ).length;
  const attendantCount = staff.filter(
    (p) => p.staffType === "Attendant"
  ).length;

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (person) => {
    setEditingId(person.id);
    setForm({
      ...emptyForm,
      ...person,
      staffType: person.staffType || "Driver",
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.phone.trim()) {
      alert("Name aur phone number zaroori hain.");
      return;
    }

    const duplicatePhone = staff.some(
      (p) =>
        String(p.phone).trim() === form.phone.trim() &&
        p.id !== editingId
    );

    if (duplicatePhone) {
      alert("Ye phone number pehle se registered hai.");
      return;
    }

    const record = {
      ...form,
      id: editingId || Date.now().toString(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      alternatePhone: form.alternatePhone.trim(),
      licenseNumber: form.licenseNumber.trim(),
      address: form.address.trim(),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      saveStaff(staff.map((p) => p.id === editingId ? record : p));
    } else {
      saveStaff([{ ...record, createdAt: new Date().toISOString() }, ...staff]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteStaff = (id) => {
    if (!confirm("Kya aap is staff member ko delete karna chahte hain?")) return;
    saveStaff(staff.filter((p) => p.id !== id));
  };

  const toggleStatus = (person) => {
    const updated = {
      ...person,
      status: person.status === "Active" ? "Inactive" : "Active",
    };
    saveStaff(staff.map((p) => p.id === person.id ? updated : p));
  };

  const exportCSV = () => {
    const headers = [
      "Name", "Staff Type", "Phone", "Alternate Phone",
      "License Number", "License Expiry", "Assigned Vehicle",
      "Joining Date", "Status", "Address",
    ];

    const rows = filteredStaff.map((p) => [
      p.name,
      p.staffType || "Driver",
      p.phone,
      p.alternatePhone,
      p.licenseNumber,
      p.licenseExpiry,
      p.assignedVehicle,
      p.joiningDate,
      p.status,
      p.address,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transport-staff.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const getLicenseStatus = (expiry) => {
    if (!expiry) return "Not added";
    const today = todayLocal();

    if (expiry < today) return "Expired";

    const diff = Math.ceil(
      (new Date(expiry + "T00:00:00") - new Date(today + "T00:00:00")) /
      (1000 * 60 * 60 * 24)
    );

    if (diff <= 30) return "Expiring Soon";
    return "Valid";
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-area { padding: 0 !important; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border: 1px solid #ccc !important; padding: 7px !important; }
        }
      `}</style>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Drivers & Attendants
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage transport drivers and attendants.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <Download size={16} /> Excel / CSV
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <Printer size={16} /> PDF / Print
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={17} /> Add Staff
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Staff" value={staff.length} icon={<Users />} />
        <StatCard title="Active Staff" value={activeCount} icon={<UserRound />} />
        <StatCard title="Drivers" value={driverCount} icon={<ShieldCheck />} />
        <StatCard title="Attendants" value={attendantCount} icon={<Users />} />
      </div>

      <div className="no-print flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, license or vehicle..."
            className="w-full rounded-lg border py-2.5 pl-10 pr-3 outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border px-3 py-2.5"
        >
          <option value="All">All Staff Types</option>
          <option value="Driver">Drivers</option>
          <option value="Attendant">Attendants</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border px-3 py-2.5"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setTypeFilter("All");
            setStatusFilter("All");
          }}
          className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 hover:bg-gray-50"
        >
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="print-area overflow-hidden rounded-xl border bg-white">
        <div className="border-b px-4 py-4">
          <h2 className="font-semibold text-gray-800">Staff Directory</h2>
          <p className="text-sm text-gray-500">
            Showing {filteredStaff.length} of {staff.length} staff members
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">License</th>
                <th className="px-4 py-3">License Status</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Joining Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="no-print px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-4 py-12 text-center text-gray-500">
                    No staff members found. Click Add Staff to create one.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((person) => {
                  const licenseStatus = getLicenseStatus(person.licenseExpiry);

                  return (
                    <tr key={person.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800">{person.name}</p>
                        <p className="text-xs text-gray-500">{person.address || "No address"}</p>
                      </td>
                      <td className="px-4 py-3">{person.staffType || "Driver"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Phone size={14} /> {person.phone}
                        </div>
                        {person.alternatePhone && (
                          <p className="mt-1 text-xs text-gray-500">
                            Alt: {person.alternatePhone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">{person.licenseNumber || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          licenseStatus === "Expired"
                            ? "bg-red-100 text-red-700"
                            : licenseStatus === "Expiring Soon"
                            ? "bg-amber-100 text-amber-700"
                            : licenseStatus === "Valid"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {licenseStatus}
                        </span>
                        {person.licenseExpiry && (
                          <p className="mt-1 text-xs text-gray-500">
                            {person.licenseExpiry}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">{person.assignedVehicle || "—"}</td>
                      <td className="px-4 py-3">{person.joiningDate || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          person.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}>
                          {person.status}
                        </span>
                      </td>
                      <td className="no-print px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(person)}
                            title="Edit"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => toggleStatus(person)}
                            title="Change status"
                            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                          >
                            <RefreshCw size={16} />
                          </button>
                          <button
                            onClick={() => deleteStaff(person.id)}
                            title="Delete"
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {editingId ? "Edit Staff Member" : "Add Staff Member"}
                </h2>
                <p className="text-sm text-gray-500">
                  Enter driver or attendant details.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full Name *">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="field-input"
                    placeholder="Enter full name"
                  />
                </Field>

                <Field label="Staff Type *">
                  <select
                    value={form.staffType}
                    onChange={(e) => setForm({ ...form, staffType: e.target.value })}
                    className="field-input"
                  >
                    <option value="Driver">Driver</option>
                    <option value="Attendant">Attendant</option>
                  </select>
                </Field>

                <Field label="Phone Number *">
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="field-input"
                    placeholder="Mobile number"
                  />
                </Field>

                <Field label="Alternate Phone">
                  <input
                    value={form.alternatePhone}
                    onChange={(e) => setForm({ ...form, alternatePhone: e.target.value })}
                    className="field-input"
                    placeholder="Optional"
                  />
                </Field>

                <Field label="Driving License Number">
                  <input
                    value={form.licenseNumber}
                    onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                    className="field-input"
                    placeholder="License number"
                  />
                </Field>

                <Field label="License Expiry">
                  <input
                    type="date"
                    value={form.licenseExpiry}
                    onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })}
                    className="field-input"
                  />
                </Field>

                <Field label="Assigned Vehicle">
                  <select
                    value={form.assignedVehicle}
                    onChange={(e) => setForm({ ...form, assignedVehicle: e.target.value })}
                    className="field-input"
                  >
                    <option value="">Select vehicle</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.vehicleNumber}>
                        {vehicle.vehicleNumber}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Joining Date">
                  <input
                    type="date"
                    value={form.joiningDate}
                    onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                    className="field-input"
                  />
                </Field>

                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="field-input"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </Field>

                <Field label="Address">
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="field-input min-h-10"
                    placeholder="Enter address"
                  />
                </Field>
              </div>

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border px-5 py-2.5 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {editingId ? "Update Staff" : "Save Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .field-input {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 10px 12px;
          outline: none;
          background: white;
          font-size: 14px;
        }
        .field-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
        }
      `}</style>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="flex items-center justify-between rounded-xl border bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-gray-800">{value}</p>
      </div>
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
        {icon}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}
