
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bus,
  Route,
  Users,
  UserRound,
  Wallet,
  Fuel,
  Wrench,
  ArrowUpRight,
  RefreshCw,
  MapPin,
  CalendarDays,
  Plus,
  Settings,
  FileText,
  AlertCircle,
  ChevronRight,
  Truck,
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
  { title: "Add Driver", href: "/admin/transportation/staff", icon: UserRound },
  { title: "Assign Student", href: "/admin/transportation/assignments", icon: Users },
  { title: "Collect Fees", href: "/admin/transportation/fees", icon: Wallet },
  { title: "Add Maintenance", href: "/admin/transportation/maintenance", icon: Wrench },
  { title: "View Reports", href: "/admin/transportation/reports", icon: FileText },
  { title: "Settings", href: "/admin/transportation/settings", icon: Settings },
];

const initialStats = [
  { title: "Total Vehicles", key: "vehicles", icon: Bus },
  { title: "Total Routes", key: "routes", icon: Route },
  { title: "Assigned Students", key: "students", icon: Users },
  { title: "Drivers & Staff", key: "staff", icon: UserRound },
  { title: "Fee Collection", key: "feeCollection", icon: Wallet, money: true },
  { title: "Pending Fees", key: "pendingFees", icon: AlertCircle, money: true },
];

function StatCard({ item, value }) {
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
        {value === null || value === undefined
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

export default function TransportationDashboard() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");

  const loadDashboard = async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_ROOT}/transportation/dashboard`,
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to load transport data");
      }

      setStats(data.stats || data.data?.stats || {});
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
  };

  useEffect(() => {
    loadDashboard();
  }, []);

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
            Manage school vehicles, routes, drivers and transport fees.
          </p>
        </div>

        <button
          onClick={() => loadDashboard(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-blue-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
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
              Manage transport routes, vehicles, drivers, student
              assignments and fee collection from one place.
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

      {/* CONNECTION STATUS */}
      {!apiConnected && !loading && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Transportation API not connected</p>
            <p className="mt-1">
              {error || "Backend development is pending. Dashboard statistics will appear after API integration."}
            </p>
          </div>
        </div>
      )}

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
              value={loading ? null : apiConnected ? stats[item.key] : null}
            />
          ))}
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Frequently used transportation operations
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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

      {/* LOWER PANELS */}
      <section className="grid gap-5 lg:grid-cols-2">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Route Overview</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage pickup and drop routes
              </p>
            </div>
            <Route size={23} className="text-blue-700" />
          </div>

          <div className="my-6 rounded-lg bg-slate-50 p-8 text-center">
            <MapPin size={30} className="mx-auto text-blue-400" />
            <p className="mt-3 font-semibold text-slate-700">
              Route records will appear here
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create routes and add pickup points.
            </p>
          </div>

          <Link
            href="/admin/transportation/routes"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900"
          >
            Manage Routes <ChevronRight size={16} />
          </Link>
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

          <div className="my-6 rounded-lg bg-slate-50 p-8 text-center">
            <Truck size={30} className="mx-auto text-blue-400" />
            <p className="mt-3 font-semibold text-slate-700">
              Vehicle records will appear here
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Add vehicles and maintain their details.
            </p>
          </div>

          <Link
            href="/admin/transportation/vehicles"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900"
          >
            Manage Vehicles <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500">
        <span>Adarsha Markaz Academy · Transportation Management</span>
        <Link
          href="/admin/transportation/settings"
          className="font-semibold text-blue-700 hover:underline"
        >
          Transport Settings
        </Link>
      </div>
    </div>
  );
}
