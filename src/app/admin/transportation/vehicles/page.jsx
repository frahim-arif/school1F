
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Bus,
  Car,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  Filter,
  CalendarDays,
  Users,
  Route,
  Gauge,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "school_transport_vehicles";

const emptyForm = {
  vehicleNumber: "",
  vehicleType: "Bus",
  vehicleModel: "",
  seatingCapacity: "",
  assignedRoute: "",
  driverName: "",
  driverPhone: "",
  insuranceExpiry: "",
  fitnessExpiry: "",
  status: "Active",
};

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedVehicles = localStorage.getItem(STORAGE_KEY);
      const savedRoutes = localStorage.getItem("school_transport_routes");

      if (savedVehicles) {
        setVehicles(JSON.parse(savedVehicles));
      }

      if (savedRoutes) {
        setRoutes(JSON.parse(savedRoutes));
      }
    } catch (error) {
      console.error("Vehicle loading error:", error);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles));
    }
  }, [vehicles, loaded]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const term = search.toLowerCase();

      const matchesSearch = [
        vehicle.vehicleNumber,
        vehicle.vehicleType,
        vehicle.vehicleModel,
        vehicle.assignedRoute,
        vehicle.driverName,
        vehicle.driverPhone,
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      const matchesStatus =
        statusFilter === "All" || vehicle.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [vehicles, search, statusFilter]);

  const activeCount = vehicles.filter(
    (v) => v.status === "Active"
  ).length;

  const inactiveCount = vehicles.filter(
    (v) => v.status === "Inactive"
  ).length;

  const totalSeats = vehicles.reduce(
    (sum, vehicle) => sum + Number(vehicle.seatingCapacity || 0),
    0
  );

  const expiredDocuments = vehicles.filter((vehicle) => {
    const today = new Date().toISOString().split("T")[0];

    return (
      (vehicle.insuranceExpiry && vehicle.insuranceExpiry < today) ||
      (vehicle.fitnessExpiry && vehicle.fitnessExpiry < today)
    );
  }).length;

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (vehicle) => {
    setEditingId(vehicle.id);

    setForm({
      vehicleNumber: vehicle.vehicleNumber || "",
      vehicleType: vehicle.vehicleType || "Bus",
      vehicleModel: vehicle.vehicleModel || "",
      seatingCapacity: vehicle.seatingCapacity || "",
      assignedRoute: vehicle.assignedRoute || "",
      driverName: vehicle.driverName || "",
      driverPhone: vehicle.driverPhone || "",
      insuranceExpiry: vehicle.insuranceExpiry || "",
      fitnessExpiry: vehicle.fitnessExpiry || "",
      status: vehicle.status || "Active",
    });

    setShowModal(true);
  };

  const saveVehicle = (e) => {
    e.preventDefault();

    const normalizedNumber = form.vehicleNumber.trim().toUpperCase();

    const duplicate = vehicles.some(
      (vehicle) =>
        vehicle.vehicleNumber?.toUpperCase() === normalizedNumber &&
        vehicle.id !== editingId
    );

    if (duplicate) {
      alert("This vehicle number already exists.");
      return;
    }

    const vehicleData = {
      ...form,
      vehicleNumber: normalizedNumber,
      id: editingId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    };

    if (editingId) {
      setVehicles((prev) =>
        prev.map((vehicle) =>
          vehicle.id === editingId ? vehicleData : vehicle
        )
      );
    } else {
      setVehicles((prev) => [vehicleData, ...prev]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteVehicle = (id) => {
    if (window.confirm("Are you sure you want to delete this vehicle?")) {
      setVehicles((prev) => prev.filter((vehicle) => vehicle.id !== id));
    }
  };

  const toggleStatus = (vehicle) => {
    setVehicles((prev) =>
      prev.map((item) =>
        item.id === vehicle.id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item
      )
    );
  };

  const getDocumentStatus = (date) => {
    if (!date) return "Not Added";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(`${date}T00:00:00`);
    const diff = Math.ceil(
      (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diff < 0) return "Expired";
    if (diff <= 30) return "Expiring Soon";

    return "Valid";
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <Bus size={16} />
            <span>Transportation</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Vehicles</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Vehicles Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage school buses, vehicle details and document expiry.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Add New Vehicle
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Vehicles"
          value={vehicles.length}
          icon={<Bus size={22} />}
          color="blue"
        />

        <StatCard
          title="Active Vehicles"
          value={activeCount}
          icon={<CheckCircle2 size={22} />}
          color="emerald"
        />

        <StatCard
          title="Total Seating Capacity"
          value={totalSeats}
          icon={<Users size={22} />}
          color="violet"
        />

        <StatCard
          title="Expired Documents"
          value={expiredDocuments}
          icon={<AlertTriangle size={22} />}
          color="rose"
        />
      </div>

      {/* Vehicle Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All School Vehicles
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Vehicle registration, route and driver information.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vehicle..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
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
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-blue-500 sm:w-40"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Vehicle</th>
                <th className="px-5 py-4">Type / Model</th>
                <th className="px-5 py-4">Capacity</th>
                <th className="px-5 py-4">Assigned Route</th>
                <th className="px-5 py-4">Driver</th>
                <th className="px-5 py-4">Insurance</th>
                <th className="px-5 py-4">Fitness</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Bus size={20} />
                      </div>

                      <div>
                        <p className="font-bold text-slate-800">
                          {vehicle.vehicleNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Vehicle Registration
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-slate-700">
                      {vehicle.vehicleType}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {vehicle.vehicleModel || "Model not added"}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {vehicle.seatingCapacity || 0} Seats
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-700">
                      <Route size={15} className="text-blue-500" />
                      {vehicle.assignedRoute || "Not Assigned"}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-700">
                      {vehicle.driverName || "Not Assigned"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {vehicle.driverPhone || ""}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <DocumentBadge
                      status={getDocumentStatus(vehicle.insuranceExpiry)}
                      date={vehicle.insuranceExpiry}
                    />
                  </td>

                  <td className="px-5 py-4">
                    <DocumentBadge
                      status={getDocumentStatus(vehicle.fitnessExpiry)}
                      date={vehicle.fitnessExpiry}
                    />
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(vehicle)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        vehicle.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {vehicle.status}
                    </button>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditModal(vehicle)}
                        title="Edit Vehicle"
                        className="rounded-lg border border-blue-100 p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => deleteVehicle(vehicle.id)}
                        title="Delete Vehicle"
                        className="rounded-lg border border-rose-100 p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredVehicles.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <Bus size={30} />
                    </div>

                    <h3 className="mt-4 font-bold text-slate-800">
                      No Vehicles Found
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {search || statusFilter !== "All"
                        ? "Try changing your search or filter."
                        : "Add your first school vehicle to get started."}
                    </p>

                    {!search && statusFilter === "All" && (
                      <button
                        onClick={openAddModal}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        <Plus size={17} />
                        Add First Vehicle
                      </button>
                    )}

                    {(search || statusFilter !== "All") && (
                      <button
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("All");
                        }}
                        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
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

        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row">
          <span>
            Showing {filteredVehicles.length} of {vehicles.length} vehicles
          </span>
          <span>{inactiveCount} inactive vehicles</span>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Vehicle" : "Add New Vehicle"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter school vehicle information below.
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

            <form onSubmit={saveVehicle}>
              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
                <div>
                  <label className={labelClass}>
                    Vehicle Number *
                  </label>
                  <input
                    name="vehicleNumber"
                    value={form.vehicleNumber}
                    onChange={updateField}
                    placeholder="e.g. AS 01 AB 1234"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Vehicle Type *</label>
                  <select
                    name="vehicleType"
                    value={form.vehicleType}
                    onChange={updateField}
                    className={inputClass}
                    required
                  >
                    <option value="Bus">School Bus</option>
                    <option value="Mini Bus">Mini Bus</option>
                    <option value="Van">School Van</option>
                    <option value="Car">Car</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Vehicle Model</label>
                  <input
                    name="vehicleModel"
                    value={form.vehicleModel}
                    onChange={updateField}
                    placeholder="e.g. Tata Starbus"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Seating Capacity</label>
                  <input
                    type="number"
                    name="seatingCapacity"
                    min="1"
                    value={form.seatingCapacity}
                    onChange={updateField}
                    placeholder="e.g. 40"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Assigned Route</label>
                  {routes.length > 0 ? (
                    <select
                      name="assignedRoute"
                      value={form.assignedRoute}
                      onChange={updateField}
                      className={inputClass}
                    >
                      <option value="">Select Route</option>
                      {routes.map((route) => (
                        <option key={route.id} value={route.routeName}>
                          {route.routeName} ({route.routeCode})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      name="assignedRoute"
                      value={form.assignedRoute}
                      onChange={updateField}
                      placeholder="Enter route name"
                      className={inputClass}
                    />
                  )}
                </div>

                <div>
                  <label className={labelClass}>Driver Name</label>
                  <input
                    name="driverName"
                    value={form.driverName}
                    onChange={updateField}
                    placeholder="Enter driver name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Driver Phone</label>
                  <input
                    type="tel"
                    name="driverPhone"
                    value={form.driverPhone}
                    onChange={updateField}
                    placeholder="Enter driver mobile"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Insurance Expiry</label>
                  <input
                    type="date"
                    name="insuranceExpiry"
                    value={form.insuranceExpiry}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Fitness Expiry</label>
                  <input
                    type="date"
                    name="fitnessExpiry"
                    value={form.fitnessExpiry}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Vehicle Status</label>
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
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                >
                  {editingId ? "Update Vehicle" : "Save Vehicle"}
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
