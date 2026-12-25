"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  HiOutlineArrowLeft, HiOutlineDocumentPlus, HiOutlineCheckCircle,
  HiOutlineExclamationCircle, HiOutlineArrowPath,
} from "react-icons/hi2";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com/api").replace(/\/+$/, "");
const API_BASE = API_URL.endsWith("/api") ? API_URL : `${API_URL}/api`;

const CERTIFICATE_TYPES = [
  ["bonafide", "Bonafide Certificate"],
  ["transfer", "Transfer Certificate"],
  ["character", "Character Certificate"],
  ["study", "Study Certificate"],
  ["birth", "Birth Certificate"],
  ["achievement", "Achievement Certificate"],
  ["other", "Other Certificate"],
];

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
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

const getId = (item) => item?._id || item?.id || "";

const getName = (item) =>
  item?.name ||
  `${item?.firstName || ""} ${item?.lastName || ""}`.trim() ||
  item?.fullName ||
  "Unnamed";

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success === false || data?._status === false) {
    throw new Error(data?.message || data?._message || data?.error || `Request failed (${response.status})`);
  }
  return data;
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";

function Field({ label, wide, hint, children }) {
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
        {children}
      </label>
      {hint}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <section className="rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-5">
      <h2 className="mb-3 font-serif text-base font-bold text-teal-950">{title}</h2>
      {children}
    </section>
  );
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

  const updateForm = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Admin login session nahi mila. Dobara login karein.");

      const headers = { Authorization: `Bearer ${token}` };
      const responses = await Promise.all(
        ["students", "staff", "certificate-templates"].map((path) =>
          fetch(`${API_BASE}/${path}`, { method: "GET", headers, cache: "no-store" })
        )
      );
      const results = await Promise.all(responses.map(readResponse));

      setStudents(getArray(results[0], ["students"]).filter((item) => item?.status === "Active"));
      setStaff(getArray(results[1], ["staff"]).filter((item) => item?.status === "Active"));
      setTemplates(
        getArray(results[2], ["templates", "certificateTemplates"]).filter((item) => item?.isActive !== false)
      );
    } catch (err) {
      setError(err.message || "Data load nahi ho saka.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const isStudent = form.recipientType === "student";
  const recipients = isStudent ? students : staff;
  const selectedRecipient = recipients.find((item) => getId(item) === form.recipientId);

  const availableTemplates = useMemo(
    () =>
      templates.filter(
        (t) =>
          t.certificateType === form.certificateType &&
          (t.recipientType === "both" || t.recipientType === form.recipientType)
      ),
    [templates, form.certificateType, form.recipientType]
  );

  const selectedTemplate = availableTemplates.find((t) => getId(t) === form.templateId);

  useEffect(() => {
    if (form.templateId && !availableTemplates.some((item) => getId(item) === form.templateId)) {
      setForm((previous) => ({ ...previous, templateId: "" }));
    }
  }, [availableTemplates, form.templateId]);

  const clearMessages = () => {
    setError("");
    setSuccess("");
    setIssuedCertificate(null);
  };

  const handleRecipientTypeChange = (value) => {
    setForm((previous) => ({ ...previous, recipientType: value, recipientId: "", templateId: "" }));
    clearMessages();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    clearMessages();

    if (!form.recipientId) return setError("Student ya Staff select karein.");
    if (!form.issueDate) return setError("Issue date select karein.");

    try {
      setSubmitting(true);

      const token = localStorage.getItem("token");
      if (!token) throw new Error("Admin login session nahi mila. Dobara login karein.");

      const payload = {
        recipientType: form.recipientType,
        certificateType: form.certificateType,
        issueDate: form.issueDate,
        purpose: form.purpose.trim(),
        remarks: form.remarks.trim(),
      };
      payload[isStudent ? "student" : "staff"] = form.recipientId;
      if (form.templateId) payload.templateId = form.templateId;

      const response = await fetch(`${API_BASE}/certificates/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await readResponse(response);

      setIssuedCertificate(
        data?.certificate || data?._data?.certificate || data?._data ||
        data?.data?.certificate || data?.data || data
      );
      setSuccess(data?.message || data?._message || "Certificate successfully issue ho gaya.");
      setForm(createInitialForm());
    } catch (err) {
      setError(err.message || "Certificate issue nahi ho saka.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(createInitialForm());
    clearMessages();
  };

  const details = selectedRecipient
    ? [
        ["Name", getName(selectedRecipient)],
        ...(isStudent
          ? [
              ["Admission No.", selectedRecipient.admissionNo || "-"],
              ["Class", `${selectedRecipient.className || "-"}${selectedRecipient.section ? ` - ${selectedRecipient.section}` : ""}`],
              ["Session", selectedRecipient.session || "-"],
            ]
          : [
              ["Staff ID", selectedRecipient.staffId || "-"],
              ["Designation", selectedRecipient.designation || "-"],
            ]),
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 text-[13px] text-slate-700 sm:p-6">
      <div className="flex flex-col justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Create Certificate</h1>
          <p className="text-xs text-teal-100">Student ya staff ke liye naya certificate issue karein.</p>
        </div>
        <Link href="/admin/certificates/issued"
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-white px-3.5 py-2 font-semibold text-teal-950 hover:bg-teal-50">
          <HiOutlineArrowLeft className="h-4 w-4" /> Issued Certificates
        </Link>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
          <HiOutlineExclamationCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">
          <p className="flex items-center gap-2 font-semibold">
            <HiOutlineCheckCircle className="h-4 w-4 shrink-0" /> {success}
          </p>
          {issuedCertificate?.certificateNumber && (
            <p>Certificate Number: <strong>{issuedCertificate.certificateNumber}</strong></p>
          )}
          {issuedCertificate?._id && (
            <Link href="/admin/certificates/issued" className="font-semibold underline">
              Issued Certificates dekhein
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {loading ? (
          <div className="rounded-xl bg-white py-10 text-center ring-1 ring-slate-200">
            <HiOutlineArrowPath className="mx-auto mb-2 h-6 w-6 animate-spin text-teal-700" />
            <p className="text-slate-500">Students, staff aur templates load ho rahe hain...</p>
          </div>
        ) : (
          <>
            <Card title="Recipient Details">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Recipient Type *">
                  <select className={inputClass} value={form.recipientType}
                    onChange={(e) => handleRecipientTypeChange(e.target.value)}>
                    <option value="student">Student</option>
                    <option value="staff">Staff</option>
                  </select>
                </Field>

                <Field label={`Select ${isStudent ? "Student" : "Staff"} *`}
                  hint={recipients.length === 0 && (
                    <p className="mt-1 text-xs text-amber-700">Koi Active {form.recipientType} record nahi mila.</p>
                  )}>
                  <select className={inputClass} value={form.recipientId} required
                    onChange={(e) => updateForm("recipientId", e.target.value)}>
                    <option value="">-- Select Recipient --</option>
                    {recipients.map((item) => (
                      <option key={getId(item)} value={getId(item)}>
                        {getName(item)}
                        {isStudent && item.admissionNo ? ` (${item.admissionNo})`
                          : item.staffId ? ` (${item.staffId})` : ""}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              {selectedRecipient && (
                <dl className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-teal-50 p-3 md:grid-cols-4">
                  {details.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-[11px] text-slate-500">{label}</dt>
                      <dd className="font-semibold text-slate-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Card>

            <Card title="Certificate Details">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Certificate Type *">
                  <select className={inputClass} value={form.certificateType} required
                    onChange={(e) => updateForm("certificateType", e.target.value)}>
                    {CERTIFICATE_TYPES.map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </Field>

                <Field label="Certificate Template"
                  hint={availableTemplates.length === 0 && (
                    <p className="mt-1 text-xs text-slate-500">
                      Is type aur recipient ke liye koi active template nahi mila. Backend default template use kar sakta hai.
                    </p>
                  )}>
                  <select className={inputClass} value={form.templateId}
                    onChange={(e) => updateForm("templateId", e.target.value)}>
                    <option value="">Use Backend Default Template</option>
                    {availableTemplates.map((t) => (
                      <option key={getId(t)} value={getId(t)}>
                        {t.name || t.title || "Untitled Template"}{t.isDefault ? " (Default)" : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Issue Date *">
                  <input type="date" className={inputClass} value={form.issueDate} required
                    onChange={(e) => updateForm("issueDate", e.target.value)} />
                </Field>

                <Field label="Purpose">
                  <input type="text" className={inputClass} placeholder="Enter certificate purpose" maxLength={500}
                    value={form.purpose} onChange={(e) => updateForm("purpose", e.target.value)} />
                </Field>

                <Field label="Remarks" wide>
                  <textarea className={inputClass} rows={3} placeholder="Additional remarks (optional)" maxLength={1000}
                    value={form.remarks} onChange={(e) => updateForm("remarks", e.target.value)} />
                </Field>
              </div>
            </Card>

            {selectedTemplate && (
              <Card title="Template Preview">
                <div className="space-y-2 border-4 border-double border-amber-400 p-4 text-center font-serif">
                  <p className="font-bold text-teal-950">{selectedTemplate.title || selectedTemplate.name}</p>
                  {selectedTemplate.headerText && <p className="text-slate-600">{selectedTemplate.headerText}</p>}
                  <p className="whitespace-pre-wrap">{selectedTemplate.body || ""}</p>
                  {selectedTemplate.footerText && <p className="text-slate-600">{selectedTemplate.footerText}</p>}
                </div>
              </Card>
            )}

            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={handleReset} disabled={submitting}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold hover:bg-slate-100 disabled:opacity-50">
                Reset
              </button>
              <button type="submit" disabled={submitting || !form.recipientId || !form.issueDate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60">
                <HiOutlineDocumentPlus className="h-4 w-4" />
                {submitting ? "Issuing..." : "Issue Certificate"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}