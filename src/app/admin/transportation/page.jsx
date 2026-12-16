
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Bus,
  Route,
  Users,
  UserRound,
  Wallet,
  Wrench,
  ArrowUpRight,
  RefreshCw,
  MapPin,
  Plus,
  Settings,
  FileText,
  AlertCircle,
  ChevronRight,
  Truck,
  CalendarCheck,
  ClipboardList,
  Clock,
  Fuel,
  CheckCircle2,
} from "lucide-react";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_ROOT = API_BASE.endsWith("/api")
  ? API_BASE
  : `${API_BASE}/api`;

const quickLinks = [
  { title: "Add Route", href: "/admin/transportation/routes", icon: Route },
  { title: "Add Vehicle", href: "/admin/transportation/vehicles", icon: Bus },
  { title: "Manage Drivers", href: "/admin/transportation/drivers", icon: UserRound },
  { title: "Assign Student", href: "/admin/transportation/assignments", icon: Users },
  { title: "Attendance", href: "/admin/transportation/attendance", icon: CalendarCheck },
  { title: "Transport Reports", href: "/admin/transportation/reports", icon: FileText },
  { title: "Maintenance", href: "/admin/transportation/maintenance", icon: Wrench },
  { title: "Collect Fees", href: "/admin/transportation/fees", icon: Wallet },
  { title: "Transport Settings", href: "/admin/transportation/settings", icon: Settings },
];

const initialStats = [
  { title: "Total Vehicles", key: "vehicles", icon: Bus },
  { title: "Total Routes", key: "routes", icon: Route },
  { title: "Assigned Students", key: "students", icon: Users },
  { title: "Drivers & Staff", key: "staff", icon: UserRound },
  { title: "Fee Collection", key: "feeCollection", icon: Wallet, money: true },
  { title: "Pending Fees", key: "pendingFees", icon: AlertCircle, money: true },
];

function StatCard({ item, value, loading }) {
  const Icon = item.icon;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Icon size={22} />
        </div>
        <ArrowUpRight size={17} className="text-slate-300" />
      </div>

      <p className="mt-5 text-2xl font-bold text-slate-800">
        {loading
          ? "..."
          : value === null || value === undefined
            ? "—"
            : item.money
              ? `₹${Number(value).toLocaleString("en-IN")}`
              : Number(value).toLocaleString("en-IN")}
      </p>

      <p className="mt-1 text-sm font-medium text-slate-500">
        {item.title}
      </p>
    </div>
  );
}

function PanelLink({ href, children }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900"
    >
      {children}
      <ChevronRight size={16} />
    </Link>
  );
}

export default function TransportationDashboard() {
  const [stats, setStats] = useState({});
  const [routes, setRoutes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");

  const loadDashboard = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_ROOT}/transportation/dashboard`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to load transport data");
      }

      setStats(data.data?.stats || data.data || data.stats || {});
      setApiConnected(true);
      setUpdatedAt(new Date().toLocaleTimeString("en-IN"));
    } catch (err) {
      setApiConnected(false);
      setError(
        err.message || "Transportation backend is not connected yet."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    try {
      setRoutes(JSON.parse(localStorage.getItem("school_transport_routes") || "[]"));
      setVehicles(JSON.parse(localStorage.getItem("school_transport_vehicles") || "[]"));

      const savedAttendance = JSON.parse(
        localStorage.getItem("school_transport_attendance") || "[]"
      );

      const today = new Date().toISOString().slice(0, 10);

      setAttendance(
        savedAttendance.filter((item) => item.date === today)
      );
    } catch {
      setRoutes([]);
      setVehicles([]);
      setAttendance([]);
    }
  }, [loadDashboard]);

  const todayPresent = attendance.filter(
    (item) => item.status === "Present"
  ).length;

  const todayAbsent = attendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const activeVehicles = vehicles.filter(
    (item) => item.status !== "Inactive"
  );

  const activeRoutes = routes.filter(
    (item) => item.status !== "Inactive"
  );

  const recentAttendance = attendance.slice(0, 5);

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 pb-10 text-slate-800">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 pl-14 sm:flex-row sm:items-center lg:pl-0">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <Link href="/admin/dashboard" className="hover:text-blue-700">
              Dashboard
            </Link>
            <ChevronRight size={15} />
            <span className="font-semibold text-slate-700">
              Transportation
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Transport Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage school vehicles, routes, drivers and transport operations.
          </p>
        </div>

        <button
          onClick={() => loadDashboard(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-blue-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* HERO */}
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#172b55] to-[#2856a5] p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">
              <Truck size={15} />
              School Transport Management
            </span>

            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
              Transportation Overview
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
              Manage transport routes, vehicles, drivers, student assignments,
              daily attendance, maintenance and fees from one place.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/admin/transportation/routes"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-blue-900 hover:bg-blue-50"
              >
                <Plus size={17} />
                Add Route
              </Link>

              <Link
                href="/admin/transportation/vehicles"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
              >
                Manage Vehicles
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <div className="flex h-28 w-28 shrink-0 items-center justify-center self-center rounded-2xl bg-white/10 ring-1 ring-white/20 sm:h-36 sm:w-36">
            <Bus size={76} strokeWidth={1.3} />
          </div>
        </div>
      </section>

      {/* API STATUS */}
      <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        apiConnected
          ? "border-green-200 bg-green-50 text-green-800"
          : "border-amber-200 bg-amber-50 text-amber-900"
      }`}>
        {apiConnected ? (
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
        ) : (
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
        )}

        <div>
          <p className="font-bold">
            {apiConnected
              ? "Transportation API Connected"
              : loading
                ? "Connecting to Transportation API..."
                : "Transportation API Not Connected"}
          </p>
          <p className="mt-1">
            {apiConnected
              ? "Dashboard statistics loaded successfully."
              : error || "Statistics will appear after backend integration."}
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Transport Statistics
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Overview of transport operations
            </p>
          </div>

          <span className="text-xs text-slate-400">
            {updatedAt ? `Updated ${updatedAt}` : "Live data"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {initialStats.map((item) => (
            <StatCard
              key={item.key}
              item={item}
              loading={loading}
              value={apiConnected ? stats[item.key] : null}
            />
          ))}
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Frequently used transportation operations
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-center gap-3 rounded-lg border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 group-hover:bg-blue-100">
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-700">
                    {item.title}
                  </span>
                </span>
                <ChevronRight size={16} className="text-slate-400" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* ROUTE AND VEHICLE OVERVIEW */}
      <section className="grid gap-5 lg:grid-cols-2">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Route Overview</h2>
              <p className="mt-1 text-sm text-slate-500">
                Saved transport routes
              </p>
            </div>
            <Route size={23} className="text-blue-700" />
          </div>

          <div className="my-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-xs text-blue-700">Total Routes</p>
              <p className="mt-1 text-2xl font-bold text-blue-900">
                {routes.length}
              </p>
            </div>
            <div className="rounded-lg bg-green-50 p-4">
              <p className="text-xs text-green-700">Active Routes</p>
              <p className="mt-1 text-2xl font-bold text-green-900">
                {activeRoutes.length}
              </p>
            </div>
          </div>

          {routes.length > 0 ? (
            <div className="mb-5 space-y-2">
              {routes.slice(0, 4).map((route, index) => (
                <div
                  key={route.id || route.routeCode || index}
                  className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                >
                  <div className="flex items-center gap-2">
                    <MapPin size={17} className="text-blue-600" />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {route.routeName || "Unnamed Route"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {route.startPoint || "-"} → {route.destination || "-"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500">
                    {route.status || "Active"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="my-5 rounded-lg bg-slate-50 p-8 text-center">
              <MapPin size={30} className="mx-auto text-blue-400" />
              <p className="mt-3 font-semibold text-slate-700">
                No route records found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Create routes and add pickup points.
              </p>
            </div>
          )}

          <PanelLink href="/admin/transportation/routes">
            Manage Routes
          </PanelLink>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Vehicle Overview</h2>
              <p className="mt-1 text-sm text-slate-500">
                School transport fleet
              </p>
            </div>
            <Bus size={23} className="text-blue-700" />
          </div>

          <div className="my-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-xs text-blue-700">Total Vehicles</p>
              <p className="mt-1 text-2xl font-bold text-blue-900">
                {vehicles.length}
              </p>
            </div>
            <div className="rounded-lg bg-green-50 p-4">
              <p className="text-xs text-green-700">Active Vehicles</p>
              <p className="mt-1 text-2xl font-bold text-green-900">
                {activeVehicles.length}
              </p>
            </div>
          </div>

          {vehicles.length > 0 ? (
            <div className="mb-5 space-y-2">
              {vehicles.slice(0, 4).map((vehicle, index) => (
                <div
                  key={vehicle.id || vehicle.vehicleNumber || index}
                  className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                >
                  <div className="flex items-center gap-2">
                    <Truck size={18} className="text-blue-600" />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {vehicle.vehicleNumber || "Vehicle"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {vehicle.vehicleType || vehicle.vehicleModel || "School Vehicle"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500">
                    {vehicle.status || "Active"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="my-5 rounded-lg bg-slate-50 p-8 text-center">
              <Truck size={30} className="mx-auto text-blue-400" />
              <p className="mt-3 font-semibold text-slate-700">
                No vehicle records found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add vehicles and maintain their details.
              </p>
            </div>
          )}

          <PanelLink href="/admin/transportation/vehicles">
            Manage Vehicles
          </PanelLink>
        </div>
      </section>

      {/* TODAY'S ATTENDANCE */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Today's Bus Attendance</h2>
            <p className="mt-1 text-sm text-slate-500">
              Daily transport attendance overview
            </p>
          </div>
          <CalendarCheck size={23} className="text-blue-700" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Total Marked</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">
              {attendance.length}
            </p>
          </div>
          <div className="rounded-lg bg-green-50 p-4">
            <p className="text-xs text-green-700">Present</p>
            <p className="mt-1 text-2xl font-bold text-green-800">
              {todayPresent}
            </p>
          </div>
          <div className="rounded-lg bg-red-50 p-4">
            <p className="text-xs text-red-700">Absent</p>
            <p className="mt-1 text-2xl font-bold text-red-800">
              {todayAbsent}
            </p>
          </div>
        </div>

        {recentAttendance.length > 0 && (
          <div className="mt-4 divide-y divide-slate-100">
            {recentAttendance.map((item, index) => (
              <div
                key={item.id || index}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.studentName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.admissionNo} · {item.routeName || "No route"}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  item.status === "Present"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4">
          <PanelLink href="/admin/transportation/attendance">
            Manage Attendance
          </PanelLink>
        </div>
      </section>

      {/* ADDITIONAL MODULES */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/transportation/assignments"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <ClipboardList size={25} className="text-blue-700" />
          <h3 className="mt-3 font-bold">Student Assignments</h3>
          <p className="mt-1 text-sm text-slate-500">
            Manage student route and vehicle allocation.
          </p>
          <span className="mt-4 inline-flex items-center text-sm font-semibold text-blue-700">
            Open Assignments <ChevronRight size={16} />
          </span>
        </Link>

        <Link
          href="/admin/transportation/reports"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <FileText size={25} className="text-blue-700" />
          <h3 className="mt-3 font-bold">Transport Reports</h3>
          <p className="mt-1 text-sm text-slate-500">
            Review route, vehicle and attendance reports.
          </p>
          <span className="mt-4 inline-flex items-center text-sm font-semibold text-blue-700">
            View Reports <ChevronRight size={16} />
          </span>
        </Link>

        <Link
          href="/admin/transportation/settings"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
        >
          <Settings size={25} className="text-blue-700" />
          <h3 className="mt-3 font-bold">Transport Settings</h3>
          <p className="mt-1 text-sm text-slate-500">
            Configure transport fees, timings and notifications.
          </p>
          <span className="mt-4 inline-flex items-center text-sm font-semibold text-blue-700">
            Open Settings <ChevronRight size={16} />
          </span>
        </Link>
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500">
        <span>Adarsha Markaz Academy · Transportation Management</span>
        <span className="flex items-center gap-1">
          <Clock size={13} />
          {new Date().toLocaleDateString("en-IN")}
        </span>
      </div>
    </div>
  );
}
