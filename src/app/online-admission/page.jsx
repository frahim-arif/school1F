
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  User,
  Users,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  FileText,
  ArrowRight,
  ShieldCheck,
  Home,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

const API_BASE = (() => {
  const base = (
    process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
  ).replace(/\/+$/, "");

  return base.endsWith("/api") ? base : `${base}/api`;
})();

const initialForm = {
  student: {
    fullName: "",
    dateOfBirth: "",
    gender: "",
    nationality: "Indian",
  },
  admission: {
    className: "",
    academicSession: "",
  },
  parents: {
    fatherName: "",
    motherName: "",
    mobile: "",
    email: "",
    guardianName: "",
  },
  address: {
    fullAddress: "",
    city: "",
    state: "Assam",
    pinCode: "",
  },
};

const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100";

function getTodayLocal() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function FormField({ label, required, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function Section({ title, description, icon: Icon, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6">
        <div className="shrink-0 rounded-xl bg-blue-100 p-3 text-blue-700">
          <Icon size={21} />
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
            {description}
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:p-6">
        {children}
      </div>
    </section>
  );
}

async function readResponse(response) {
  const data = await response.json().catch(() => null);

  if (!data || typeof data !== "object") {
    throw new Error(
      "Server se valid response nahi mila. Please kuch der baad try karein."
    );
  }

  if (
    !response.ok ||
    data.success === false ||
    data._status === false
  ) {
    throw new Error(
      data.message ||
        data._message ||
        "Request complete nahi ho saki. Please try again."
    );
  }

  return data._data ?? data.data ?? data;
}

function splitFullName(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  return {
    firstName: parts[0] || "",
    middleName: parts.length > 2 ? parts.slice(1, -1).join(" ") : "",
    lastName: parts.length > 1 ? parts[parts.length - 1] : "",
  };
}

function formatDate(date) {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function OnlineAdmissionPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);

  const [settings, setSettings] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [countdown, setCountdown] = useState(5);

  // Load admission settings from backend.
  useEffect(() => {
    let active = true;

    async function loadSettings() {
      setSettingsLoading(true);
      setSettingsError("");

      try {
        const response = await fetch(
          `${API_BASE}/online-admission/public/settings`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data = await readResponse(response);

        // Supports both { settings: {...} } and direct settings responses.
        const value = data.settings ?? data;

        if (!active) return;

        const allowedClasses = Array.isArray(value.allowedClasses)
          ? value.allowedClasses
          : [];

        const admissionOpen =
          data.admissionOpen === true &&
          Boolean(value);

        const updatedSettings = {
          admissionOpen,
          academicSession: value.academicSession || "",
          allowedClasses,
          instructions: value.instructions || "",
          startDate: value.startDate || null,
          endDate: value.endDate || null,
        };

        setSettings(updatedSettings);

        setForm((current) => ({
          ...current,
          admission: {
            ...current.admission,
            academicSession: updatedSettings.academicSession,
            className: allowedClasses.includes(
              current.admission.className
            )
              ? current.admission.className
              : "",
          },
        }));
      } catch (err) {
        if (!active) return;

        setSettingsError(
          err.message || "Admission details load nahi ho sakin."
        );

        setSettings(null);
      } finally {
        if (active) {
          setSettingsLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  // Redirect after successful application submission.
  useEffect(() => {
    if (!result) return;

    setCountdown(5);

    const redirectTimer = setTimeout(() => {
      router.replace("/");
    }, 5000);

    const countdownTimer = setInterval(() => {
      setCountdown((current) => Math.max(0, current - 1));
    }, 1000);

    return () => {
      clearTimeout(redirectTimer);
      clearInterval(countdownTimer);
    };
  }, [result, router]);

  function updateField(section, field, value) {
    setForm((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: value,
      },
    }));
  }

  function goHome() {
    router.replace("/");
  }

  function validateForm() {
    const fullName = form.student.fullName.trim();
    const nameParts = splitFullName(fullName);

    if (!nameParts.firstName) {
      return "Please enter the student's full name.";
    }

    if (fullName.length < 2) {
      return "Please enter a valid student name.";
    }

    if (!form.student.dateOfBirth || !form.student.gender) {
      return "Please complete all required student details.";
    }

    if (form.student.dateOfBirth > getTodayLocal()) {
      return "Date of birth cannot be in the future.";
    }

    if (!form.admission.className) {
      return "Please select the class for admission.";
    }

    if (!form.parents.fatherName.trim()) {
      return "Please enter the father's name.";
    }

    if (!form.parents.motherName.trim()) {
      return "Please enter the mother's name.";
    }

    if (!/^[6-9]\d{9}$/.test(form.parents.mobile)) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }

    const email = form.parents.email.trim();

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return "Please enter a valid email address.";
    }

    if (!form.address.fullAddress.trim()) {
      return "Please enter the full residential address.";
    }

    if (!form.address.city.trim()) {
      return "Please enter the city or town.";
    }

    if (!form.address.state.trim()) {
      return "Please enter the state.";
    }

    if (!/^\d{6}$/.test(form.address.pinCode)) {
      return "Please enter a valid 6-digit PIN code.";
    }

    if (
      !settings?.admissionOpen ||
      !settings.allowedClasses?.includes(form.admission.className)
    ) {
      return "Admission is closed or the selected class is unavailable. Please refresh the page.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setResult(null);

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const nameParts = splitFullName(form.student.fullName);

    const payload = {
      student: {
        ...nameParts,
        dateOfBirth: form.student.dateOfBirth,
        gender: form.student.gender,
        nationality: form.student.nationality.trim() || "Indian",
      },

      admission: {
        classApplyingFor: form.admission.className,
        // Backend calculates and saves the authoritative session.
        academicSession: form.admission.academicSession,
      },

      parents: {
        fatherName: form.parents.fatherName.trim(),
        motherName: form.parents.motherName.trim(),
        phone: form.parents.mobile.trim(),
        email: form.parents.email.trim(),
        guardianName: form.parents.guardianName.trim(),
      },

      address: {
        addressLine: form.address.fullAddress.trim(),
        city: form.address.city.trim(),
        state: form.address.state.trim(),
        postalCode: form.address.pinCode.trim(),
      },
    };

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE}/online-admission/public/apply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await readResponse(response);
      const application = data.application ?? data;

      if (!application.applicationNumber) {
        throw new Error(
          "Application number response mein nahi mila. Please school administration se contact karein."
        );
      }

      setResult(application);
    } catch (err) {
      setError(
        err.message ||
          "Application submit nahi ho saki. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const allowedClasses = settings?.allowedClasses || [];
  const isOpen = settings?.admissionOpen === true;

  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-50">
      {/* Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 text-white">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative mx-auto w-full max-w-5xl px-4 py-9 sm:px-6 sm:py-14">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="shrink-0 rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4">
              <GraduationCap size={34} className="sm:h-10 sm:w-10" />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200 sm:text-xs">
                Adarsha Markaz Academy
              </p>

              <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
                Online Admission Form
              </h1>

              <p className="mt-2 text-xs leading-6 text-slate-300 sm:text-sm">
                Apply for admission by completing the form below.
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-blue-100">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2">
              <ShieldCheck size={15} />
              Secure Application
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-2">
              <FileText size={15} />
              Online Registration
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl px-3 py-6 sm:px-6 sm:py-10">
        {/* Loading */}
        {settingsLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <LoaderCircle
              className="animate-spin text-blue-700"
              size={36}
            />

            <div>
              <h2 className="font-bold text-slate-800">
                Loading Admission Details
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Please wait while we prepare the application form.
              </p>
            </div>
          </div>
        ) : result ? (
          /* Success Screen */
          <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-xl shadow-emerald-900/5">
            <div className="bg-gradient-to-br from-emerald-600 to-green-700 px-5 py-10 text-center text-white sm:px-10 sm:py-14">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">
                <CheckCircle2 size={46} />
              </div>

              <h2 className="mt-6 text-2xl font-extrabold sm:text-3xl">
                Application Submitted Successfully!
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-emerald-50">
                Thank you for applying. Your admission application has
                been successfully received by the school administration.
              </p>
            </div>

            <div className="p-5 sm:p-9">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center sm:p-7">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Your Application Number
                </p>

                <p className="mt-3 break-all text-xl font-extrabold text-emerald-950 sm:text-2xl">
                  {result.applicationNumber}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  {result.status && (
                    <span className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-emerald-800">
                      Status: {result.status}
                    </span>
                  )}

                  {(result.admission?.classApplyingFor ||
                    result.admission?.className) && (
                    <span className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-emerald-800">
                      Class:{" "}
                      {result.admission.classApplyingFor ||
                        result.admission.className}
                    </span>
                  )}

                  {(result.academicSession ||
                    result.admission?.academicSession) && (
                    <span className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-emerald-800">
                      Session:{" "}
                      {result.academicSession ||
                        result.admission.academicSession}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-xs leading-5 text-emerald-800">
                  Please save your application number. You may need it
                  for future communication with the school.
                </p>
              </div>

              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <FileText
                    className="mt-0.5 shrink-0 text-blue-700"
                    size={20}
                  />

                  <div>
                    <h3 className="text-sm font-bold text-blue-950">
                      What happens next?
                    </h3>

                    <p className="mt-1 text-xs leading-6 text-blue-800 sm:text-sm">
                      Your application will be reviewed by the school
                      administration. Please keep your application number
                      safe for future reference.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={goHome}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 active:scale-[0.99]"
              >
                <Home size={18} />
                Go to Home Page
                <ArrowRight size={18} />
              </button>

              <p className="mt-4 text-center text-xs text-slate-500">
                Automatically redirecting to homepage in{" "}
                <span className="font-bold text-blue-700">
                  {countdown}
                </span>{" "}
                seconds...
              </p>
            </div>
          </div>
        ) : settingsError ? (
          /* Settings Error */
          <div className="rounded-2xl border border-red-200 bg-white p-7 text-center shadow-sm sm:p-10">
            <AlertCircle
              className="mx-auto mb-4 text-red-600"
              size={44}
            />

            <h2 className="text-xl font-bold text-slate-900">
              Unable to Load Admission Details
            </h2>

            <p className="mt-3 text-sm leading-6 text-red-700">
              {settingsError}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : !isOpen ? (
          /* Admission Closed */
          <div className="rounded-2xl border border-amber-200 bg-white p-7 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <FileText size={34} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900 sm:text-2xl">
              Online Admissions Are Currently Closed
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">
              Online admission is not currently available. Please contact
              the school administration for further information.
            </p>

            {settings?.academicSession && (
              <p className="mt-4 text-sm font-semibold text-slate-700">
                Academic Session: {settings.academicSession}
              </p>
            )}

            {(settings?.startDate || settings?.endDate) && (
              <div className="mx-auto mt-4 max-w-md rounded-xl border border-amber-100 bg-amber-50 p-4 text-left text-sm text-amber-900">
                {settings.startDate && (
                  <p>
                    <strong>Admission Start:</strong>{" "}
                    {formatDate(settings.startDate)}
                  </p>
                )}

                {settings.endDate && (
                  <p className="mt-1">
                    <strong>Admission End:</strong>{" "}
                    {formatDate(settings.endDate)}
                  </p>
                )}
              </div>
            )}

            {settings?.instructions && (
              <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                {settings.instructions}
              </p>
            )}
          </div>
        ) : (
          /* Admission Form */
          <>
            {/* Information Notice */}
            <div className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="shrink-0 rounded-xl bg-blue-100 p-2 text-blue-700">
                  <FileText size={21} />
                </div>

                <div className="min-w-0">
                  {/* <h2 className="font-bold text-blue-950">
                    Before You Begin
                  </h2>

                  <p className="mt-1 text-xs leading-6 text-blue-900 sm:text-sm">
                    Fields marked with * are required. Please provide
                    accurate student and parent information before
                    submitting your application.
                  </p> */}

                  {settings?.instructions && (
                    <p className="mt-2 text-xs leading-6 text-blue-900 sm:text-sm">
                      {settings.instructions}
                    </p>
                  )}

                  <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-bold text-blue-900">
                    <CalendarDays size={15} />
                    Academic Session:{" "}
                    {settings?.academicSession || "Not specified"}
                  </div>
                </div>
              </div>
            </div>

            {/* Form Error */}
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle
                  className="mt-0.5 shrink-0"
                  size={19}
                />
                <span className="leading-6">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Student Information */}
              <Section
                title="Student Information"
                description="Enter the student's personal details."
                icon={User}
              >
                <FormField label="Full Name" required>
                  <input
                    required
                    autoComplete="name"
                    maxLength={100}
                    value={form.student.fullName}
                    onChange={(e) =>
                      updateField(
                        "student",
                        "fullName",
                        e.target.value
                      )
                    }
                    placeholder="Student's full name"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Date of Birth" required>
                  <input
                    required
                    type="date"
                    max={getTodayLocal()}
                    value={form.student.dateOfBirth}
                    onChange={(e) =>
                      updateField(
                        "student",
                        "dateOfBirth",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Gender" required>
                  <select
                    required
                    value={form.student.gender}
                    onChange={(e) =>
                      updateField(
                        "student",
                        "gender",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </FormField>

                <FormField label="Nationality" required>
                  <input
                    required
                    maxLength={60}
                    value={form.student.nationality}
                    onChange={(e) =>
                      updateField(
                        "student",
                        "nationality",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  />
                </FormField>
              </Section>

              {/* Admission Details */}
              <Section
                title="Admission Details"
                description="Select the class for which admission is requested."
                icon={GraduationCap}
              >
                <FormField label="Academic Session">
                  <input
                    readOnly
                    value={form.admission.academicSession}
                    placeholder="Loading session..."
                    className={`${inputClass} bg-slate-50 font-semibold`}
                  />
                </FormField>

                <FormField label="Applying for Class" required>
                  <select
                    required
                    value={form.admission.className}
                    onChange={(e) =>
                      updateField(
                        "admission",
                        "className",
                        e.target.value
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">Select class</option>

                    {allowedClasses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </FormField>
              </Section>

              {/* Parents */}
              <Section
                title="Parent / Guardian Details"
                description="Provide a contact person for admission communication."
                icon={Users}
              >
                <FormField label="Father's Name" required>
                  <input
                    required
                    maxLength={100}
                    value={form.parents.fatherName}
                    onChange={(e) =>
                      updateField(
                        "parents",
                        "fatherName",
                        e.target.value
                      )
                    }
                    placeholder="Father's full name"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Mother's Name" required>
                  <input
                    required
                    maxLength={100}
                    value={form.parents.motherName}
                    onChange={(e) =>
                      updateField(
                        "parents",
                        "motherName",
                        e.target.value
                      )
                    }
                    placeholder="Mother's full name"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Mobile Number" required>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    value={form.parents.mobile}
                    onChange={(e) =>
                      updateField(
                        "parents",
                        "mobile",
                        e.target.value.replace(/\D/g, "").slice(0, 10)
                      )
                    }
                    placeholder="10-digit mobile number"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Email Address">
                  <input
                    type="email"
                    autoComplete="email"
                    maxLength={150}
                    value={form.parents.email}
                    onChange={(e) =>
                      updateField(
                        "parents",
                        "email",
                        e.target.value
                      )
                    }
                    placeholder="parent@example.com"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Guardian Name (if applicable)">
                  <input
                    maxLength={100}
                    value={form.parents.guardianName}
                    onChange={(e) =>
                      updateField(
                        "parents",
                        "guardianName",
                        e.target.value
                      )
                    }
                    placeholder="Guardian's name"
                    className={inputClass}
                  />
                </FormField>
              </Section>

              {/* Address */}
              <Section
                title="Residential Address"
                description="Enter the student's current residential address."
                icon={MapPin}
              >
                <div className="sm:col-span-2">
                  <FormField label="Full Address" required>
                    <textarea
                      required
                      rows={3}
                      maxLength={500}
                      value={form.address.fullAddress}
                      onChange={(e) =>
                        updateField(
                          "address",
                          "fullAddress",
                          e.target.value
                        )
                      }
                      placeholder="House number, street, locality..."
                      className={inputClass}
                    />
                  </FormField>
                </div>

                <FormField label="City / Town" required>
                  <input
                    required
                    maxLength={100}
                    value={form.address.city}
                    onChange={(e) =>
                      updateField(
                        "address",
                        "city",
                        e.target.value
                      )
                    }
                    placeholder="Enter city or town"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="State" required>
                  <input
                    required
                    maxLength={100}
                    value={form.address.state}
                    onChange={(e) =>
                      updateField(
                        "address",
                        "state",
                        e.target.value
                      )
                    }
                    placeholder="Enter state"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="PIN Code" required>
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={form.address.pinCode}
                    onChange={(e) =>
                      updateField(
                        "address",
                        "pinCode",
                        e.target.value.replace(/\D/g, "").slice(0, 6)
                      )
                    }
                    placeholder="6-digit PIN code"
                    className={inputClass}
                  />
                </FormField>
              </Section>

              {/* Submit Section */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      className="mt-0.5 shrink-0 text-emerald-600"
                      size={21}
                    />

                    <p className="max-w-xl text-xs leading-6 text-slate-500">
                      Please check all information before submitting.
                      Your application will be sent to the school
                      administration for review.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !isOpen}
                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? (
                      <LoaderCircle
                        className="animate-spin"
                        size={19}
                      />
                    ) : (
                      <Send size={18} />
                    )}

                    {submitting
                      ? "Submitting Application..."
                      : "Submit Application"}
                  </button>
                </div>

                <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
                  By submitting this form, you confirm that the
                  information provided is correct to the best of your
                  knowledge.
                </p>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center">
        <p className="text-xs font-semibold text-slate-600">
          Adarsha Markaz Academy
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Online Admission Portal
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Please contact the school administration for assistance.
        </p>
      </footer>
    </main>
  );
}
