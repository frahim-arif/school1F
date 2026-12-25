
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  HiOutlineArrowPath,
  HiOutlineEye,
  HiOutlinePrinter,
  HiOutlinePlus,
  HiOutlineXMark,
} from "react-icons/hi2";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://school1b.onrender.com/api"
).replace(/\/+$/, "");

const API_BASE = API_URL.endsWith("/api")
  ? API_URL
  : `${API_URL}/api`;

const CERTIFICATE_TYPES = [
  { value: "bonafide", label: "Bonafide" },
  { value: "transfer", label: "Transfer" },
  { value: "character", label: "Character" },
  { value: "study", label: "Study" },
  { value: "birth", label: "Birth" },
  { value: "achievement", label: "Achievement" },
  { value: "other", label: "Other" },
];

// Get the admin token saved during login.
function getAdminToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

// Read and validate API responses.
async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (
    !response.ok ||
    data?.success === false ||
    data?._status === false
  ) {
    throw new Error(
      data?.message ||
        data?._message ||
        data?.error ||
        `Request failed (${response.status})`
    );
  }

  return data;
}

// Extract certificate list from backend response.
function extractCertificates(data) {
  if (Array.isArray(data?.certificates)) {
    return data.certificates;
  }

  if (Array.isArray(data?._data?.certificates)) {
    return data._data.certificates;
  }

  if (Array.isArray(data?.data?.certificates)) {
    return data.data.certificates;
  }

  if (Array.isArray(data?._data)) {
    return data._data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

// Extract pagination information.
function extractPagination(data, fallbackPage, fallbackLimit) {
  return (
    data?.pagination ||
    data?._data?.pagination ||
    data?.data?.pagination || {
      page: fallbackPage,
      limit: fallbackLimit,
      total: 0,
      totalPages: 1,
    }
  );
}

// Extract a single certificate from different response shapes.
function extractSingleCertificate(data) {
  const certificate =
    data?._data?.certificate ||
    data?.data?.certificate ||
    data?.certificate ||
    data?._data ||
    data?.data ||
    data;

  if (!certificate || !certificate._id) {
    throw new Error("Certificate details response invalid hai.");
  }

  return certificate;
}

// Format dates.
function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Certificate type label.
function certificateTypeLabel(value) {
  return (
    CERTIFICATE_TYPES.find((item) => item.value === value)?.label ||
    value ||
    "-"
  );
}

// Escape HTML before printing.
function escapeHtml(value) {
  return String(value ?? "-").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character];
  });
}

export default function IssuedCertificatesPage() {
  const [certificates, setCertificates] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [certificateType, setCertificateType] = useState("");
  const [recipientType, setRecipientType] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch certificates.
  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error(
          "Admin login session nahi mila. Dobara login karein."
        );
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (status) {
        params.set("status", status);
      }

      if (certificateType) {
        params.set("certificateType", certificateType);
      }

      if (recipientType) {
        params.set("recipientType", recipientType);
      }

      const response = await fetch(
        `${API_BASE}/certificates?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await readResponse(response);

      setCertificates(extractCertificates(data));
      setPagination(extractPagination(data, page, 10));
    } catch (err) {
      setError(err.message || "Certificates load nahi ho sake.");
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, certificateType, recipientType]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  // Open certificate details.
  const openDetails = async (id) => {
    if (!id) return;

    setSelectedCertificate(null);
    setDetailsLoading(true);
    setError("");

    try {
      const token = getAdminToken();

      if (!token) {
        throw new Error(
          "Admin login session nahi mila. Dobara login karein."
        );
      }

      const response = await fetch(
        `${API_BASE}/certificates/single/${id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await readResponse(response);
      const certificate = extractSingleCertificate(data);

      setSelectedCertificate(certificate);
    } catch (err) {
      setError(
        err.message || "Certificate details load nahi ho sake."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Revoke an issued certificate.
  const revokeCertificate = async (certificate) => {
    if (!certificate?._id) return;

    if (certificate.status !== "issued") {
      window.alert("Sirf issued certificate revoke kiya ja sakta hai.");
      return;
    }

    const reason = window.prompt(
      `Certificate ${certificate.certificateNumber} revoke karne ki wajah likhein:`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      window.alert("Revoke reason likhna zaroori hai.");
      return;
    }

    const confirmed = window.confirm(
      "Kya aap waqai is certificate ko revoke karna chahte hain? Revoke hone ke baad certificate invalid ho jayega."
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setError("");
      setNotice("");

      const token = getAdminToken();

      if (!token) {
        throw new Error(
          "Admin login session nahi mila. Dobara login karein."
        );
      }

      const response = await fetch(
        `${API_BASE}/certificates/${certificate._id}/revoke`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          // Backend controller expects revokedReason.
          body: JSON.stringify({
            revokedReason: reason.trim(),
          }),
        }
      );

      const data = await readResponse(response);

      setNotice(
        data?._message ||
          data?.message ||
          "Certificate successfully revoke ho gaya."
      );

      // Update currently opened certificate details.
      setSelectedCertificate((previous) => {
        if (!previous || previous._id !== certificate._id) {
          return previous;
        }

        return {
          ...previous,
          status: "revoked",
          revokedReason: reason.trim(),
          revokedAt: new Date().toISOString(),
        };
      });

      // Refresh certificate list.
      await fetchCertificates();
    } catch (err) {
      setError(
        err.message || "Certificate revoke nahi ho saka."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Print certificate.
  const printCertificate = (certificate) => {
    if (!certificate) return;

    const settings = certificate.templateSnapshot || {};

    const recipientTypeText =
      certificate.recipientType === "staff" ? "Staff" : "Student";

    const schoolName = escapeHtml(
      certificate.schoolName || "Adarsha Markaz Academy"
    );

    const certificateNumber = escapeHtml(
      certificate.certificateNumber
    );

    const title = escapeHtml(
      settings.title ||
        certificateTypeLabel(certificate.certificateType)
    );

    const body = escapeHtml(
      settings.body ||
        certificate.purpose ||
        certificate.remarks ||
        ""
    );

    const popup = window.open(
      "",
      "_blank",
      "width=900,height=700"
    );

    if (!popup) {
      window.alert(
        "Browser popup block kar raha hai. Popup allow karein."
      );
      return;
    }

    popup.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${certificateNumber}</title>
        <meta charset="UTF-8" />

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            font-family: Georgia, serif;
            color: #222;
            padding: 35px;
            margin: 0;
          }

          .certificate {
            border: 8px double #333;
            min-height: 650px;
            padding: 40px;
            text-align: center;
          }

          h1 {
            margin: 0 0 8px;
            font-size: 30px;
          }

          h2 {
            margin: 35px 0;
            text-decoration: underline;
          }

          .number {
            text-align: right;
            margin: 20px 0;
          }

          .body {
            font-size: 18px;
            line-height: 2;
            text-align: left;
            white-space: pre-wrap;
            margin-top: 35px;
          }

          .meta {
            text-align: left;
            line-height: 1.9;
            margin-top: 25px;
          }

          .footer {
            margin-top: 60px;
            display: flex;
            justify-content: space-between;
            text-align: center;
            gap: 20px;
          }

          .revoked {
            color: red;
            font-weight: bold;
            margin-top: 25px;
          }

          @media print {
            body {
              padding: 0;
            }

            .certificate {
              min-height: 90vh;
            }
          }
        </style>
      </head>

      <body>
        <div class="certificate">
          <h1>${schoolName}</h1>

          <p>${escapeHtml(settings.headerText || "")}</p>

          <div class="number">
            Certificate No:
            <strong>${certificateNumber}</strong>
          </div>

          <h2>${title}</h2>

          <div class="meta">
            <strong>Recipient:</strong>
            ${escapeHtml(certificate.recipientName)}<br/>

            <strong>Recipient Type:</strong>
            ${recipientTypeText}<br/>

            <strong>Certificate Type:</strong>
            ${escapeHtml(certificateTypeLabel(certificate.certificateType))}<br/>

            ${
              certificate.admissionNumber
                ? `<strong>Admission No:</strong> ${escapeHtml(certificate.admissionNumber)}<br/>`
                : ""
            }

            ${
              certificate.className
                ? `<strong>Class:</strong> ${escapeHtml(certificate.className)}<br/>`
                : ""
            }

            ${
              certificate.session
                ? `<strong>Session:</strong> ${escapeHtml(certificate.session)}<br/>`
                : ""
            }

            <strong>Issue Date:</strong>
            ${escapeHtml(formatDate(certificate.issueDate))}
          </div>

          <div class="body">${body}</div>

          ${
            certificate.status === "revoked"
              ? `<p class="revoked">REVOKED CERTIFICATE - INVALID</p>`
              : ""
          }

          <p style="margin-top:35px">
            ${escapeHtml(settings.footerText || "")}
          </p>

          <div class="footer">
            <div>
              ____________________<br/>
              Date
            </div>

            <div>
              ____________________<br/>
              ${escapeHtml(settings.signatureName || "Principal")}<br/>
              ${escapeHtml(settings.signatureDesignation || "Principal")}
            </div>
          </div>
        </div>

        <script>
          window.onload = function () {
            window.print();
          };
        </script>
      </body>
      </html>
    `);

    popup.document.close();
  };

  // Reset all filters.
  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setCertificateType("");
    setRecipientType("");
    setPage(1);
  };

  const closeDetails = () => {
    if (actionLoading) return;

    setSelectedCertificate(null);
    setDetailsLoading(false);
  };

  const totalPages = Math.max(
    1,
    Number(pagination.totalPages || 1)
  );

  const totalRecords = Number(pagination.total || 0);

  const issuedCount = certificates.filter(
    (item) => item.status === "issued"
  ).length;

  const revokedCount = certificates.filter(
    (item) => item.status === "revoked"
  ).length;

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Issued Certificates
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Search, view, print aur revoke certificates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fetchCertificates()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <HiOutlineArrowPath
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <Link
            href="/admin/certificates/create"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <HiOutlinePlus className="h-5 w-5" />
            Create Certificate
          </Link>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            className="font-bold"
            aria-label="Close error"
          >
            ×
          </button>
        </div>
      )}

      {/* Success notice */}
      {notice && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <p>{notice}</p>

          <button
            type="button"
            onClick={() => setNotice("")}
            className="font-bold"
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">
            Total Matching Records
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {totalRecords}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">
            Issued on This Page
          </p>

          <p className="mt-1 text-2xl font-bold text-green-600">
            {issuedCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-500">
            Revoked on This Page
          </p>

          <p className="mt-1 text-2xl font-bold text-red-600">
            {revokedCount}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 font-semibold text-gray-900">
          Search & Filters
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            className={inputClass}
            placeholder="Search name or certificate no."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />

          <select
            className={inputClass}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Status</option>
            <option value="issued">Issued</option>
            <option value="revoked">Revoked</option>
          </select>

          <select
            className={inputClass}
            value={certificateType}
            onChange={(e) => {
              setCertificateType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Certificate Types</option>

            {CERTIFICATE_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            className={inputClass}
            value={recipientType}
            onChange={(e) => {
              setRecipientType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Recipients</option>
            <option value="student">Student</option>
            <option value="staff">Staff</option>
          </select>
        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="mt-3 text-sm font-medium text-blue-600 hover:underline"
        >
          Clear Filters
        </button>
      </div>

      {/* Certificate table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="font-semibold text-gray-900">
            Certificate Records
          </h2>

          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Certificates load ho rahe hain...
          </div>
        ) : certificates.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Koi certificate nahi mila.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-3">
                      Certificate No.
                    </th>
                    <th className="px-4 py-3">
                      Recipient
                    </th>
                    <th className="px-4 py-3">
                      Type
                    </th>
                    <th className="px-4 py-3">
                      Recipient Type
                    </th>
                    <th className="px-4 py-3">
                      Issue Date
                    </th>
                    <th className="px-4 py-3">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {certificates.map((certificate) => (
                    <tr
                      key={certificate._id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        {certificate.certificateNumber || "-"}
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">
                          {certificate.recipientName || "-"}
                        </p>

                        {certificate.admissionNumber && (
                          <p className="text-xs text-gray-500">
                            {certificate.admissionNumber}
                          </p>
                        )}

                        {certificate.staffId && (
                          <p className="text-xs text-gray-500">
                            {certificate.staffId}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {certificateTypeLabel(
                          certificate.certificateType
                        )}
                      </td>

                      <td className="px-4 py-3 capitalize">
                        {certificate.recipientType || "student"}
                      </td>

                      <td className="px-4 py-3">
                        {formatDate(certificate.issueDate)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            certificate.status === "revoked"
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {certificate.status === "revoked"
                            ? "Revoked"
                            : "Issued"}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            title="View Details"
                            onClick={() =>
                              openDetails(certificate._id)
                            }
                            className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <HiOutlineEye className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            title="Print Certificate"
                            onClick={() =>
                              printCertificate(certificate)
                            }
                            className="rounded-lg border border-gray-200 p-2 text-gray-700 hover:bg-gray-100"
                          >
                            <HiOutlinePrinter className="h-4 w-4" />
                          </button>

                          {certificate.status === "issued" && (
                            <button
                              type="button"
                              title="Revoke Certificate"
                              disabled={actionLoading}
                              onClick={() =>
                                revokeCertificate(certificate)
                              }
                              className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <HiOutlineXMark className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <p className="text-sm text-gray-500">
                Total records: {totalRecords}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() =>
                    setPage((previous) => Math.max(1, previous - 1))
                  }
                  className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-600">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() =>
                    setPage((previous) =>
                      Math.min(totalPages, previous + 1)
                    )
                  }
                  className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Certificate details modal */}
      {(detailsLoading || selectedCertificate) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
              <h2 className="font-semibold text-gray-900">
                Certificate Details
              </h2>

              <button
                type="button"
                onClick={closeDetails}
                disabled={actionLoading}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                aria-label="Close details"
              >
                <HiOutlineXMark className="h-5 w-5" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="p-10 text-center text-sm text-gray-500">
                Details load ho rahi hain...
              </div>
            ) : (
              <div className="space-y-5 p-5">
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">
                    Certificate Number
                  </p>

                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {selectedCertificate?.certificateNumber || "-"}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Detail
                    label="Recipient Name"
                    value={selectedCertificate?.recipientName}
                  />

                  <Detail
                    label="Recipient Type"
                    value={selectedCertificate?.recipientType}
                  />

                  <Detail
                    label="Certificate Type"
                    value={certificateTypeLabel(
                      selectedCertificate?.certificateType
                    )}
                  />

                  <Detail
                    label="Admission Number"
                    value={selectedCertificate?.admissionNumber}
                  />

                  <Detail
                    label="Staff ID"
                    value={selectedCertificate?.staffId}
                  />

                  <Detail
                    label="Designation"
                    value={selectedCertificate?.designation}
                  />

                  <Detail
                    label="Class"
                    value={selectedCertificate?.className}
                  />

                  <Detail
                    label="Session"
                    value={selectedCertificate?.session}
                  />

                  <Detail
                    label="Issue Date"
                    value={formatDate(
                      selectedCertificate?.issueDate
                    )}
                  />

                  <Detail
                    label="Template"
                    value={selectedCertificate?.templateName}
                  />

                  <Detail
                    label="Status"
                    value={selectedCertificate?.status}
                  />

                  <Detail
                    label="Revoked At"
                    value={
                      selectedCertificate?.revokedAt
                        ? formatDate(
                            selectedCertificate.revokedAt
                          )
                        : "-"
                    }
                  />
                </div>

                <Detail
                  label="Purpose"
                  value={selectedCertificate?.purpose}
                />

                <Detail
                  label="Remarks"
                  value={selectedCertificate?.remarks}
                />

                {selectedCertificate?.status === "revoked" && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-sm font-semibold text-red-800">
                      Revocation Reason
                    </p>

                    <p className="mt-1 whitespace-pre-wrap text-sm text-red-700">
                      {selectedCertificate.revokedReason || "-"}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      printCertificate(selectedCertificate)
                    }
                    className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                  >
                    <HiOutlinePrinter className="h-4 w-4" />
                    Print
                  </button>

                  {selectedCertificate?.status === "issued" && (
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={() =>
                        revokeCertificate(selectedCertificate)
                      }
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionLoading
                        ? "Please wait..."
                        : "Revoke Certificate"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable detail field.
function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium text-gray-900">
        {value || "-"}
      </p>
    </div>
  );
}
