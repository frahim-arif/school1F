
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  MapPin,
  Bus,
  Route as RouteIcon,
  Users,
  Pencil,
  Trash2,
  X,
  ArrowRight,
  Navigation,
  IndianRupee,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "school_transport_routes";

const emptyForm = {
  routeName: "",
  routeCode: "",
  startPoint: "",
  destination: "",
  stops: "",
  distance: "",
  monthlyFee: "",
  driverName: "",
  driverPhone: "",
  status: "Active",
};

export default function TransportationRoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setRoutes(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Routes loading error:", error);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(routes));
    }
  }, [routes, loaded]);

  const filteredRoutes = useMemo(() => {
    return routes.filter((route) => {
      const term = search.toLowerCase();

      const matchesSearch = [
        route.routeName,
        route.routeCode,
        route.startPoint,
        route.destination,
        route.driverName,
      ].some((value) => String(value || "").toLowerCase().includes(term));

      const matchesStatus =
        statusFilter === "All" || route.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [routes, search, statusFilter]);

  const activeRoutes = routes.filter((r) => r.status === "Active").length;
  const inactiveRoutes = routes.filter((r) => r.status === "Inactive").length;

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (route) => {
    setEditingId(route.id);
    setForm({
      routeName: route.routeName || "",
      routeCode: route.routeCode || "",
      startPoint: route.startPoint || "",
      destination: route.destination || "",
      stops: route.stops || "",
      distance: route.distance || "",
      monthlyFee: route.monthlyFee || "",
      driverName: route.driverName || "",
      driverPhone: route.driverPhone || "",
      status: route.status || "Active",
    });
    setShowModal(true);
  };

  const saveRoute = (e) => {
    e.preventDefault();

    if (
      !form.routeName.trim() ||
      !form.routeCode.trim() ||
      !form.startPoint.trim() ||
      !form.destination.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (editingId) {
      setRoutes((prev) =>
        prev.map((route) =>
          route.id === editingId
            ? { ...form, id: editingId }
            : route
        )
      );
    } else {
      const newRoute = {
        ...form,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
      setRoutes((prev) => [newRoute, ...prev]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteRoute = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this route?"
    );

    if (confirmDelete) {
      setRoutes((prev) => prev.filter((route) => route.id !== id));
    }
  };

  const toggleStatus = (route) => {
    setRoutes((prev) =>
      prev.map((item) =>
        item.id === route.id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item
      )
    );
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-500">
            <Bus size={16} />
            <span>Transportation</span>
            <span>/</span>
            <span className="text-blue-600">Routes</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Transportation Routes
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage school bus routes, stops, drivers and route charges.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Add New Route
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Routes"
          value={routes.length}
          icon={<RouteIcon size={22} />}
          color="blue"
        />
        <StatCard
          title="Active Routes"
          value={activeRoutes}
          icon={<CheckCircle2 size={22} />}
          color="emerald"
        />
        <StatCard
          title="Inactive Routes"
          value={inactiveRoutes}
          icon={<XCircle size={22} />}
          color="rose"
        />
        <StatCard
          title="Total Stops"
          value={routes.reduce(
            (total, route) =>
              total +
              (route.stops
                ? route.stops.split(",").filter((s) => s.trim()).length
                : 0),
            0
          )}
          icon={<MapPin size={22} />}
          color="violet"
        />
      </div>

      {/* Routes Section */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              All Transportation Routes
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage all school transportation routes.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search routes..."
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Route Details</th>
                <th className="px-5 py-4">Route Path</th>
                <th className="px-5 py-4">Stops</th>
                <th className="px-5 py-4">Distance</th>
                <th className="px-5 py-4">Monthly Fee</th>
                <th className="px-5 py-4">Driver</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredRoutes.map((route) => (
                <tr
                  key={route.id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Bus size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">
                          {route.routeName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {route.routeCode}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <span>{route.startPoint}</span>
                      <ArrowRight size={15} className="shrink-0 text-blue-500" />
                      <span>{route.destination}</span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-600">
                      {route.stops
                        ? route.stops.split(",").filter((s) => s.trim()).length
                        : 0}{" "}
                      Stops
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {route.distance ? `${route.distance} km` : "—"}
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-semibold text-slate-800">
                      ₹{route.monthlyFee || "0"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-700">
                      {route.driverName || "Not Assigned"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {route.driverPhone || ""}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => toggleStatus(route)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        route.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {route.status}
                    </button>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditModal(route)}
                        title="Edit Route"
                        className="rounded-lg border border-blue-100 p-2 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => deleteRoute(route.id)}
                        title="Delete Route"
                        className="rounded-lg border border-rose-100 p-2 text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRoutes.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <Bus size={30} />
                    </div>
                    <h3 className="mt-4 font-bold text-slate-800">
                      No Routes Found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {search || statusFilter !== "All"
                        ? "Try changing your search or filter."
                        : "Start by adding your first transportation route."}
                    </p>
                    {!search && statusFilter === "All" && (
                      <button
                        onClick={openAddModal}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        <Plus size={17} />
                        Add First Route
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
            Showing {filteredRoutes.length} of {routes.length} routes
          </span>
          <span>School Transportation Management</span>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Transportation Route" : "Add New Route"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter route and transportation details.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveRoute}>
              <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
                <div>
                  <label className={labelClass}>Route Name *</label>
                  <input
                    name="routeName"
                    value={form.routeName}
                    onChange={updateField}
                    placeholder="e.g. Laharighat Route"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Route Code *</label>
                  <input
                    name="routeCode"
                    value={form.routeCode}
                    onChange={updateField}
                    placeholder="e.g. RT-001"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Starting Point *</label>
                  <input
                    name="startPoint"
                    value={form.startPoint}
                    onChange={updateField}
                    placeholder="Enter starting point"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Destination *</label>
                  <input
                    name="destination"
                    value={form.destination}
                    onChange={updateField}
                    placeholder="Enter destination"
                    className={inputClass}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Route Stops</label>
                  <textarea
                    name="stops"
                    value={form.stops}
                    onChange={updateField}
                    rows={3}
                    placeholder="Enter stops separated by commas. Example: Town, Market, School Gate"
                    className={inputClass}
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    Separate each stop with a comma.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Distance (KM)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    name="distance"
                    value={form.distance}
                    onChange={updateField}
                    placeholder="e.g. 12"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Monthly Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    name="monthlyFee"
                    value={form.monthlyFee}
                    onChange={updateField}
                    placeholder="e.g. 800"
                    className={inputClass}
                  />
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
                    placeholder="Enter phone number"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Route Status</label>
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
                  {editingId ? "Update Route" : "Save Route"}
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
    rose: "bg-rose-50 text-rose-600",
    violet: "bg-violet-50 text-violet-600",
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
