"use client";

import { useState } from "react";
import StudentFormStepper from "../../../components/students/StudentFormStepper";
import {
  Upload, Save, ArrowLeft, LoaderCircle, AlertCircle, Eye, EyeOff, Copy, CheckCircle,
} from "lucide-react";
import Link from "next/link";

const API_ROOT = (
  process.env.NEXT_PUBLIC_API_URL || "https://schoolnb.onrender.com"
).replace(/\/+$/, "").replace(/\/api$/, "");

const initialForm = {
  admissionNo: "",
  admissionDate: new Date().toISOString().slice(0, 10),
  rollNo: "",
  fullName: "",
  dob: "",
  gender: "Male",
  bloodGroup: "",
  phone: "",
  email: "",
  fatherName: "",
  motherName: "",
  className: "",
  section: "",
  session: "",
  address: "",
  username: "",
  password: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15";
const labelClass = "mb-1 block text-xs font-semibold text-slate-600";
const hintClass = "mt-1 text-[11px] text-slate-400";

function Section({ title, description, cols = "md:grid-cols-2 xl:grid-cols-3", children }) {
  return (
    <section className="rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-5">
      <h2 className="font-serif text-base font-bold text-teal-950">{title}</h2>
      {description && <p className="text-xs text-slate-500">{description}</p>}
      <div className={`mt-3 grid gap-3 ${cols}`}>{children}</div>
    </section>
  );
}

export default function CreateStudentPage() {
  const [form, setForm] = useState(initialForm);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Photo size must be 5 MB or less.");
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setError("");
  };

  const handleCopyCredentials = async () => {
    if (!createdCredentials) return;

    const text = [
      "Adarsha Markaz Academy Laharighat",
      `Student Name: ${createdCredentials.name}`,
      `Admission No: ${createdCredentials.admissionNo}`,
      `Username: ${createdCredentials.username}`,
      `Password: ${createdCredentials.password}`,
      "Student Login: https://www.amalaharighat.com/student/login",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy credentials. Please copy them manually.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreatedCredentials(null);

    const nameParts = form.fullName.trim().split(/\s+/);
    const firstName = nameParts.shift() || "";
    const lastName = nameParts.join(" ");

    if (
      !form.admissionNo.trim() || !form.rollNo || !firstName || !form.dob ||
      !form.gender || !form.phone.trim() || !form.fatherName.trim() ||
      !form.className.trim() || !form.section.trim() || !form.session.trim()
    ) {
      setError(
        "Please fill Admission No, Roll Number, Full Name, Date of Birth, Gender, Mobile Number, Father Name, Class, Section and Session."
      );
      return;
    }

    if (!Number.isFinite(Number(form.rollNo)) || Number(form.rollNo) < 0) {
      setError("Roll Number must be a valid number.");
      return;
    }

    const username = form.username.trim().toLowerCase();

    if (!username) {
      setError("Please enter a student username.");
      return;
    }
    if (username.length < 4) {
      setError("Username must be at least 4 characters.");
      return;
    }
    if (!/^[a-z0-9._-]+$/.test(username)) {
      setError(
        "Username can contain only lowercase letters, numbers, dots, underscores and hyphens."
      );
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        admissionNo: form.admissionNo.trim(),
        rollNo: Number(form.rollNo),
        firstName,
        lastName,
        gender: form.gender,
        dob: form.dob,
        fatherName: form.fatherName.trim(),
        motherName: form.motherName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        className: form.className.trim(),
        section: form.section.trim(),
        session: form.session.trim(),
        bloodGroup: form.bloodGroup,
        photo: "",
        status: "Active",
        username,
        password: form.password,
      };

      const response = await fetch(`${API_ROOT}/api/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || data.error ||
            `Unable to save student (HTTP ${response.status}).`
        );
      }

      setCreatedCredentials({
        name: form.fullName.trim(),
        admissionNo: form.admissionNo.trim(),
        username,
        password: form.password,
      });
      setSuccess("Student and login credentials created successfully!");
      setForm(initialForm);
      setPhoto(null);
      setPreview(null);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the backend. Check that your backend server is running."
      );
    } finally {
      setSaving(false);
    }
  };

  // Ek input field (function hai, component nahi, taaki typing mein focus na jaye)
  const field = (label, name, props = {}) => (
    <label className="block">
      <span className={labelClass}>
        {label}
        {props.required && <span className="text-rose-600"> *</span>}
      </span>
      <input
        name={name}
        value={form[name]}
        onChange={handleChange}
        className={inputClass}
        {...props}
      />
    </label>
  );

  const select = (label, name, options, props = {}) => (
    <label className="block">
      <span className={labelClass}>
        {label}
        {props.required && <span className="text-rose-600"> *</span>}
      </span>
      <select name={name} value={form[name]} onChange={handleChange} className={inputClass} {...props}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <StudentFormStepper currentStep={1} />

      <div className="flex items-center justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">New Student Admission</h1>
          <p className="text-xs text-teal-100">Register a new student into school</p>
        </div>
        <Link href="/admin/students" className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 font-semibold text-teal-950 hover:bg-teal-50">
          <ArrowLeft size={14} />
          Back
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">
            <CheckCircle size={16} />
            <span>{success}</span>
          </div>
        )}

        {createdCredentials && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <h3 className="font-bold text-emerald-900">Student Login Created Successfully</h3>
            <p className="text-xs text-emerald-700">Save these credentials and share them with the student.</p>

            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {[
                ["Student Name", createdCredentials.name],
                ["Admission Number", createdCredentials.admissionNo],
                ["Username", createdCredentials.username],
                ["Password", createdCredentials.password],
                ["Student Login URL", "https://www.amalaharighat.com/student/login"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-white px-3 py-2">
                  <dt className="text-[11px] text-slate-500">{label}</dt>
                  <dd className="break-all font-semibold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={handleCopyCredentials} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-3.5 py-2 font-semibold text-white hover:bg-teal-900">
                {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                {copied ? "Copied!" : "Copy Credentials"}
              </button>
              <Link href="/admin/students" className="rounded-lg border border-teal-800 px-3.5 py-2 font-semibold text-teal-900 hover:bg-white">
                Go to Students List
              </Link>
            </div>
          </div>
        )}

        <Section title="Personal Information" cols="grid-cols-1">
          <label className="flex cursor-pointer items-center gap-3">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-teal-500 bg-teal-50">
              {preview ? (
                <img src={preview} alt="Student photo preview" className="h-full w-full object-cover" />
              ) : (
                <Upload size={22} className="text-teal-700" />
              )}
            </span>
            <span>
              <span className="block font-semibold">Upload Student Photo (optional)</span>
              <span className="text-[11px] text-slate-400">Maximum 5 MB</span>
            </span>
            <input hidden type="file" accept="image/*" onChange={handleImage} />
          </label>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {field("Admission No", "admissionNo", { placeholder: "e.g. SCH2026001", required: true })}
            {field("Admission Date", "admissionDate", { type: "date" })}
            {field("Roll Number", "rollNo", { type: "number", min: "0", placeholder: "Enter roll number", required: true })}
            {field("Full Name", "fullName", { placeholder: "Enter student name", required: true })}
            {field("Date of Birth", "dob", { type: "date", required: true })}
            {select("Gender", "gender", [["Male", "Male"], ["Female", "Female"], ["Other", "Other"]], { required: true })}
            {select("Blood Group", "bloodGroup", [["", "Select blood group"], ...["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => [g, g])])}
            {field("Mobile Number", "phone", { type: "tel", placeholder: "Enter mobile number", required: true })}
            {field("Email", "email", { type: "email", placeholder: "student@example.com" })}
          </div>
        </Section>

        <Section title="Parents Information" cols="md:grid-cols-2">
          {field("Father Name", "fatherName", { placeholder: "Enter father name", required: true })}
          {field("Mother Name", "motherName", { placeholder: "Enter mother name" })}
        </Section>

        <Section title="Student Login Credentials" description="Create a unique username and password, then share them with the student." cols="md:grid-cols-2">
          <div>
            {field("Student Username", "username", { placeholder: "e.g. ama2026001", autoComplete: "off", required: true, minLength: 4 })}
            <p className={hintClass}>Minimum 4 characters. Must be unique.</p>
          </div>
          <div>
            <div className="relative">
              {field("Student Password", "password", { type: showPassword ? "text" : "password", placeholder: "Create student password", autoComplete: "new-password", required: true, minLength: 6 })}
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute bottom-2 right-3 text-slate-500"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className={hintClass}>Minimum 6 characters.</p>
          </div>
        </Section>

        <Section title="Academic Information" cols="md:grid-cols-3">
          {field("Class", "className", { placeholder: "e.g. Class 10", required: true })}
          {field("Section", "section", { placeholder: "e.g. A", required: true })}
          {field("Session", "session", { placeholder: "e.g. 2026-2027", required: true })}
        </Section>

        <Section title="Address Information" cols="grid-cols-1">
          <label className="block">
            <span className={labelClass}>Full Address</span>
            <textarea name="address" value={form.address} onChange={handleChange} rows={3} placeholder="Enter complete address" className={inputClass} />
          </label>
        </Section>

        <div className="flex flex-wrap justify-end gap-2">
          <Link href="/admin/students" className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold hover:bg-slate-100">
            Cancel
          </Link>
          <button type="submit" disabled={saving || !!createdCredentials} className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? "Saving..." : "Save Student"}
          </button>
        </div>
      </form>
    </div>
  );
}