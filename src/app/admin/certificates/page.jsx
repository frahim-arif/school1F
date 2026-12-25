"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  HiOutlineDocumentCheck, HiOutlineDocumentPlus, HiOutlineUsers,
  HiOutlineIdentification, HiOutlineMagnifyingGlass, HiOutlineArrowRight,
  HiOutlineArrowPath, HiOutlineExclamationCircle,
} from "react-icons/hi2";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com/api")
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "") + "/api";

// [title, description, href, icon]
const menuItems = [
  ["Create Certificate", "Issue a new certificate to a student or staff member.", "/admin/certificates/create", HiOutlineDocumentPlus],
  ["Issued Certificates", "Search and manage all issued certificates.", "/admin/certificates/issued", HiOutlineDocumentCheck],
  ["Student ID Cards", "Manage student identity cards.", "/admin/students/id-cards", HiOutlineIdentification],
  ["Staff ID Cards", "Manage staff identity cards.", "/admin/certificates/staff-id-cards", HiOutlineUsers],
  ["Certificate Templates", "Manage certificate layouts and templates.", "/admin/certificates/templates", HiOutlineDocumentCheck],
  ["Certificate Settings", "Configure school details and certificate numbering.", "/admin/certificates/settings", HiOutlineIdentification],
];

async function readResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`Server returned an invalid response (${response.status}). Please check the API URL.`);
  }

  const result = await response.json();
  if (!response.ok || result?.success === false || result?._status === false) {
    throw new Error(
      result?._message || result?.message || result?.error || `Request failed (${response.status})`
    );
  }
  return result;
}

function getCertificates(result) {
  const certificates = result?._data?.certificates;
  if (!Array.isArray(certificates)) {
    throw new Error(
      "Certificates API response mein certificates array nahi mila. Please check the API response."
    );
  }
  return certificates;
}

function formatDate(date) {
  if (!date) return "—";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";
  return parsedDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

const getText = (value) => String(value || "").toLowerCase();

export default function CertificateDashboardPage() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Admin login session nahi mila. Please dobara login karein.");
      }

      const response = await fetch(`${API_BASE}/certificates?page=1&limit=100`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        cache: "no-store",
      });

      setCertificates(getCertificates(await readResponse(response)));
    } catch (err) {
      console.error("Certificate dashboard error:", err);
      setCertificates([]);
      setError(err?.message || "Certificates load nahi ho paaye. Backend connection check karein.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  const count = (key, value) => certificates.filter((item) => item[key] === value).length;

  const filteredCertificates = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return certificates;

    return certificates.filter((item) =>
      ["recipientName", "certificateNumber", "certificateType", "admissionNumber", "staffId"]
        .some((key) => getText(item[key]).includes(query))
    );
  }, [certificates, search]);

  const stats = [
    ["Total", certificates.length, "text-slate-900"],
    ["Issued", count("status", "issued"), "text-emerald-700"],
    ["Students", count("recipientType", "student"), "text-teal-700"],
    ["Staff", count("recipientType", "staff"), "text-amber-700"],
    ["Revoked", count("status", "revoked"), "text-rose-700"],
  ];

  const emptyRow = (content) => (
    <tr>
      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">{content}</td>
    </tr>
  );

  return (
    <div className="min-h-screen space-y-4 bg-slate-100/70 p-4 text-[13px] text-slate-700 sm:p-6">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Certificates Dashboard</h1>
          <p className="text-xs text-teal-100">Issue, track and manage school certificates and identity cards.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={fetchCertificates} disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50 disabled:opacity-60">
            <HiOutlineArrowPath className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <Link href="/admin/certificates/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-semibold text-teal-950 hover:bg-amber-300">
            <HiOutlineDocumentPlus className="h-4 w-4" /> Create Certificate
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <HiOutlineExclamationCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Could not load certificates</p>
            <p className="text-xs">{error}</p>
          </div>
          <button type="button" onClick={fetchCertificates} disabled={loading} className="font-semibold underline">
            Try Again
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-slate-200 ring-1 ring-slate-200 sm:grid-cols-5">
        {stats.map(([label, value, color]) => (
          <div key={label} className="bg-white px-4 py-3 last:col-span-2 sm:last:col-span-1">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`text-xl font-bold tabular-nums ${color}`}>{loading ? "—" : value}</p>
          </div>
        ))}
      </div>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {menuItems.map(([title, description, href, Icon]) => (
          <Link key={href} href={href}
            className="group flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200 transition hover:ring-2 hover:ring-teal-600">
            <span className="rounded-lg bg-teal-50 p-2 text-teal-700">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-slate-900">{title}</span>
              <span className="block text-xs text-slate-500">{description}</span>
            </span>
            <HiOutlineArrowRight className="h-4 w-4 shrink-0 text-teal-700 transition group-hover:translate-x-1" />
          </Link>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-base font-bold text-teal-950">Recent Certificates</h2>
            <Link href="/admin/certificates/issued" className="text-xs font-semibold text-teal-700 hover:underline">
              View all
            </Link>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, certificate number..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                {["Certificate No.", "Recipient", "Type", "Issue Date", "Status"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>
                ))}
                <th className="px-4 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading
                ? emptyRow("Loading certificates...")
                : error
                ? emptyRow("Certificates could not be loaded.")
                : filteredCertificates.length === 0
                ? emptyRow(
                    <>
                      <p className="font-semibold text-slate-800">No certificates found</p>
                      <p className="text-xs">
                        {search ? "Try a different search." : "Create your first certificate to see it here."}
                      </p>
                    </>
                  )
                : filteredCertificates.slice(0, 10).map((item, index) => (
                    <tr key={item._id || item.certificateNumber || index} className="hover:bg-teal-50/60">
                      <td className="px-4 py-2 font-semibold tabular-nums">{item.certificateNumber || "—"}</td>
                      <td className="px-4 py-2">
                        <p className="font-semibold text-slate-900">{item.recipientName || "—"}</p>
                        <p className="text-[11px] capitalize text-slate-500">{item.recipientType || "student"}</p>
                      </td>
                      <td className="px-4 py-2 capitalize">{(item.certificateType || "other").replace(/-/g, " ")}</td>
                      <td className="px-4 py-2 tabular-nums">{formatDate(item.issueDate)}</td>
                      <td className="px-4 py-2">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                          item.status === "issued" ? "bg-emerald-50 text-emerald-700 ring-emerald-600/25"
                          : item.status === "revoked" ? "bg-rose-50 text-rose-700 ring-rose-600/25"
                          : "bg-slate-100 text-slate-700 ring-slate-300"
                        }`}>
                          {item.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <Link href="/admin/certificates/issued" className="font-semibold text-teal-700 hover:underline">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!loading && !error && filteredCertificates.length > 0 && (
          <div className="border-t border-slate-200 px-4 py-2 text-xs text-slate-500">
            Showing {Math.min(filteredCertificates.length, 10)} of {filteredCertificates.length} matching
            records from the latest 100 loaded certificates.
          </div>
        )}
      </section>
    </div>
  );
}