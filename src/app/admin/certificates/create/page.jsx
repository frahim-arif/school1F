
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  HiOutlineArrowLeft,
  HiOutlineDocumentPlus,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineArrowPath,
} from "react-icons/hi2";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com/api"
).replace(/\/+$/, "");

const API_BASE = API_URL.endsWith("/api") ? API_URL : `${API_URL}/api`;

const CERTIFICATE_TYPES = [
  { value: "bonafide", label: "Bonafide Certificate" },
  { value: "transfer", label: "Transfer Certificate" },
  { value: "character", label: "Character Certificate" },
  { value: "study", label: "Study Certificate" },
  { value: "birth", label: "Birth Certificate" },
  { value: "achievement", label: "Achievement Certificate" },
  { value: "other", label: "Other Certificate" },
];

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function createInitialForm() {
  return {
    recipientType: "student",
    recipientId: "",
    certificateType: "bonafide",
    templateId: "",
    issueDate: getLocalDate(),
    purpose: "",
    remarks: "",
  };
}

function getArray(data, keys = []) {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?._data?.[key])) return data._data[key];
    if (Array.isArray(data?.data?.[key])) return data.data[key];
  }

  if (Array.isArray(data?._data)) return data._data;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function getId(item) {
  return item?._id || item?.id || "";
}

function getName(item) {
  return (
    item?.name ||
    `${item?.firstName || ""} ${item?.lastName || ""}`.trim() ||
    item?.fullName ||
    "Unnamed"
  );
}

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

export default function CreateCertificatePage() {
  const [form, setForm] = useState(createInitialForm);
  const [students, setStudents] = useState([]);
  const [staff, setStaff] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [issuedCertificate, setIssuedCertificate] = useState(null);

  const updateForm = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Login page stores token with this exact key.
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Admin login session nahi mila. Dobara login karein."
        );
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const endpoints = [
        { name: "Students", url: `${API_BASE}/students` },
        { name: "Staff", url: `${API_BASE}/staff` },
        {
          name: "Certificate Templates",
          url: `${API_BASE}/certificate-templates`,
        },
      ];

      const responses = await Promise.all(
        endpoints.map(({ url }) =>
          fetch(url, {
            method: "GET",
            headers,
            cache: "no-store",
          })
        )
      );

      const results = await Promise.all(
        responses.map(readResponse)
      );

      const studentList = getArray(results[0], ["students"]).filter(
        (item) => item?.status === "Active"
      );

      const staffList = getArray(results[1], ["staff"]).filter(
        (item) => item?.status === "Active"
      );

      const templateList = getArray(results[2], [
        "templates",
        "certificateTemplates",
      ]).filter((item) => item?.isActive !== false);

      setStudents(studentList);
      setStaff(staffList);
      setTemplates(templateList);
    } catch (err) {
      setError(err.message || "Data load nahi ho saka.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const recipients = useMemo(
    () =>
      form.recipientType === "student" ? students : staff,
    [form.recipientType, students, staff]
  );

  const selectedRecipient = useMemo(
    () =>
      recipients.find(
        (item) => getId(item) === form.recipientId
      ),
    [recipients, form.recipientId]
  );

  const availableTemplates = useMemo(
    () =>
      templates.filter(
        (template) =>
          template.certificateType === form.certificateType &&
          (
            template.recipientType === "both" ||
            template.recipientType === form.recipientType
          )
      ),
    [templates, form.certificateType, form.recipientType]
  );

  const selectedTemplate = useMemo(
    () =>
      availableTemplates.find(
        (template) => getId(template) === form.templateId
      ),
    [availableTemplates, form.templateId]
  );

  useEffect(() => {
    if (
      form.templateId &&
      !availableTemplates.some(
        (item) => getId(item) === form.templateId
      )
    ) {
      setForm((previous) => ({
        ...previous,
        templateId: "",
      }));
    }
  }, [availableTemplates, form.templateId]);

  const handleRecipientTypeChange = (value) => {
    setForm((previous) => ({
      ...previous,
      recipientType: value,
      recipientId: "",
      templateId: "",
    }));

    setError("");
    setSuccess("");
    setIssuedCertificate(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setSuccess("");
    setIssuedCertificate(null);

    if (!form.recipientId) {
      setError("Student ya Staff select karein.");
      return;
    }

    if (!form.issueDate) {
      setError("Issue date select karein.");
      return;
    }

    try {
      setSubmitting(true);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Admin login session nahi mila. Dobara login karein."
        );
      }

      const payload = {
        recipientType: form.recipientType,
        certificateType: form.certificateType,
        issueDate: form.issueDate,
        purpose: form.purpose.trim(),
        remarks: form.remarks.trim(),
      };

      if (form.recipientType === "student") {
        payload.student = form.recipientId;
      } else {
        payload.staff = form.recipientId;
      }

      if (form.templateId) {
        payload.templateId = form.templateId;
      }

      const response = await fetch(
        `${API_BASE}/certificates/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await readResponse(response);

      const certificate =
        data?.certificate ||
        data?._data?.certificate ||
        data?._data ||
        data?.data?.certificate ||
        data?.data ||
        data;

      setIssuedCertificate(certificate);

      setSuccess(
        data?.message ||
          data?._message ||
          "Certificate successfully issue ho gaya."
      );

      setForm(createInitialForm());
    } catch (err) {
      setError(
        err.message || "Certificate issue nahi ho saka."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(createInitialForm());
    setError("");
    setSuccess("");
    setIssuedCertificate(null);
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700";

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/certificates/issued"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
          >
            <HiOutlineArrowLeft />
            Back to Issued Certificates
          </Link>

          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <HiOutlineDocumentPlus className="text-blue-600" />
            Create Certificate
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Student ya staff ke liye naya certificate issue karein.
          </p>
        </div>

        <Link
          href="/admin/certificates/issued"
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          View Issued Certificates
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <HiOutlineExclamationCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <div className="flex items-center gap-2 font-semibold">
            <HiOutlineCheckCircle className="h-5 w-5 shrink-0" />
            {success}
          </div>

          {issuedCertificate?.certificateNumber && (
            <p className="mt-2">
              Certificate Number:{" "}
              <strong>
                {issuedCertificate.certificateNumber}
              </strong>
            </p>
          )}

          {issuedCertificate?._id && (
            <Link
              href="/admin/certificates/issued"
              className="mt-2 inline-block font-medium underline"
            >
              Issued Certificates dekhein
            </Link>
          )}
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6"
      >
        {loading ? (
          <div className="py-12 text-center">
            <HiOutlineArrowPath className="mx-auto mb-3 h-7 w-7 animate-spin text-blue-600" />
            <p className="text-sm text-gray-500">
              Students, staff aur templates load ho rahe hain...
            </p>
          </div>
        ) : (
          <>
            {/* Recipient Details */}
            <section>
              <h2 className="mb-4 border-b pb-3 text-base font-semibold text-gray-900">
                Recipient Details
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Recipient Type *
                  </label>

                  <select
                    className={inputClass}
                    value={form.recipientType}
                    onChange={(e) =>
                      handleRecipientTypeChange(e.target.value)
                    }
                  >
                    <option value="student">Student</option>
                    <option value="staff">Staff</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Select{" "}
                    {form.recipientType === "student"
                      ? "Student"
                      : "Staff"}{" "}
                    *
                  </label>

                  <select
                    className={inputClass}
                    value={form.recipientId}
                    onChange={(e) =>
                      updateForm("recipientId", e.target.value)
                    }
                    required
                  >
                    <option value="">
                      -- Select Recipient --
                    </option>

                    {recipients.map((item) => (
                      <option
                        key={getId(item)}
                        value={getId(item)}
                      >
                        {getName(item)}
                        {form.recipientType === "student" &&
                        item.admissionNo
                          ? ` (${item.admissionNo})`
                          : item.staffId
                            ? ` (${item.staffId})`
                            : ""}
                      </option>
                    ))}
                  </select>

                  {recipients.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      Koi Active {form.recipientType} record nahi mila.
                    </p>
                  )}
                </div>
              </div>

              {/* Selected Recipient Information */}
              {selectedRecipient && (
                <div className="mt-4 grid gap-3 rounded-lg bg-gray-50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <span className="text-gray-500">
                      Name
                    </span>
                    <p className="font-semibold text-gray-900">
                      {getName(selectedRecipient)}
                    </p>
                  </div>

                  {form.recipientType === "student" ? (
                    <>
                      <div>
                        <span className="text-gray-500">
                          Admission No.
                        </span>
                        <p className="font-medium text-gray-900">
                          {selectedRecipient.admissionNo || "-"}
                        </p>
                      </div>

                      <div>
                        <span className="text-gray-500">
                          Class
                        </span>
                        <p className="font-medium text-gray-900">
                          {selectedRecipient.className || "-"}
                          {selectedRecipient.section
                            ? ` - ${selectedRecipient.section}`
                            : ""}
                        </p>
                      </div>

                      <div>
                        <span className="text-gray-500">
                          Session
                        </span>
                        <p className="font-medium text-gray-900">
                          {selectedRecipient.session || "-"}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <span className="text-gray-500">
                          Staff ID
                        </span>
                        <p className="font-medium text-gray-900">
                          {selectedRecipient.staffId || "-"}
                        </p>
                      </div>

                      <div>
                        <span className="text-gray-500">
                          Designation
                        </span>
                        <p className="font-medium text-gray-900">
                          {selectedRecipient.designation || "-"}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </section>

            {/* Certificate Details */}
            <section>
              <h2 className="mb-4 border-b pb-3 text-base font-semibold text-gray-900">
                Certificate Details
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Certificate Type *
                  </label>

                  <select
                    className={inputClass}
                    value={form.certificateType}
                    onChange={(e) =>
                      updateForm("certificateType", e.target.value)
                    }
                    required
                  >
                    {CERTIFICATE_TYPES.map((item) => (
                      <option
                        key={item.value}
                        value={item.value}
                      >
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Certificate Template
                  </label>

                  <select
                    className={inputClass}
                    value={form.templateId}
                    onChange={(e) =>
                      updateForm("templateId", e.target.value)
                    }
                  >
                    <option value="">
                      Use Backend Default Template
                    </option>

                    {availableTemplates.map((template) => (
                      <option
                        key={getId(template)}
                        value={getId(template)}
                      >
                        {template.name || template.title || "Untitled Template"}
                        {template.isDefault ? " (Default)" : ""}
                      </option>
                    ))}
                  </select>

                  {availableTemplates.length === 0 && (
                    <p className="mt-1 text-xs text-gray-500">
                      Is type aur recipient ke liye koi active template
                      nahi mila. Backend default template use kar sakta hai.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    Issue Date *
                  </label>

                  <input
                    type="date"
                    className={inputClass}
                    value={form.issueDate}
                    onChange={(e) =>
                      updateForm("issueDate", e.target.value)
                    }
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Purpose
                  </label>

                  <input
                    type="text"
                    className={inputClass}
                    placeholder="Enter certificate purpose"
                    value={form.purpose}
                    onChange={(e) =>
                      updateForm("purpose", e.target.value)
                    }
                    maxLength={500}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Remarks
                  </label>

                  <textarea
                    className={inputClass}
                    rows={3}
                    placeholder="Additional remarks (optional)"
                    value={form.remarks}
                    onChange={(e) =>
                      updateForm("remarks", e.target.value)
                    }
                    maxLength={1000}
                  />
                </div>
              </div>
            </section>

            {/* Template Preview */}
            {selectedTemplate && (
              <section className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <h3 className="font-semibold text-blue-900">
                  Template Preview
                </h3>

                <p className="mt-2 text-sm font-semibold text-gray-900">
                  {selectedTemplate.title || selectedTemplate.name}
                </p>

                {selectedTemplate.headerText && (
                  <p className="mt-2 text-sm text-gray-600">
                    {selectedTemplate.headerText}
                  </p>
                )}

                <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                  {selectedTemplate.body || ""}
                </p>

                {selectedTemplate.footerText && (
                  <p className="mt-2 text-sm text-gray-600">
                    {selectedTemplate.footerText}
                  </p>
                )}
              </section>
            )}

            {/* Buttons */}
            <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
              <button
                type="button"
                onClick={handleReset}
                disabled={submitting}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  !form.recipientId ||
                  !form.issueDate
                }
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <HiOutlineDocumentPlus className="h-5 w-5" />
                {submitting
                  ? "Issuing..."
                  : "Issue Certificate"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
