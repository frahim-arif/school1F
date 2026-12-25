"use client";

import Link from "next/link";
import { ArrowLeft, Save, Upload, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://schoolnb.onrender.com"
).replace(/\/+$/, "");

const API_ROOT = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;
const API_URL = `${API_ROOT}/teachers`;
const DEPARTMENT_API_URL = `${API_ROOT}/departments`;

const initialForm = {
  employeeId: "",
  name: "",
  email: "",
  phone: "",
  qualification: "",
  experience: "0",
  gender: "Male",
  joiningDate: "",
  salary: "0",
  status: "Active",
  departmentId: "",
};

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-800 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 disabled:cursor-not-allowed disabled:bg-slate-100";

export default function CreateTeacherPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [departmentError, setDepartmentError] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadDepartments = async () => {
      setDepartmentsLoading(true);
      setDepartmentError("");
      try {
        const response = await fetch(DEPARTMENT_API_URL);
        const data = await response.json().catch(() => ({}));
        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Unable to load departments.");
        }
        const list = Array.isArray(data) ? data : data.departments || data.data || [];
        if (!cancelled) setDepartments(list.filter((d) => d.status === "Active"));
      } catch (err) {
        if (!cancelled) setDepartmentError(err.message || "Failed to load departments.");
      } finally {
        if (!cancelled) setDepartmentsLoading(false);
      }
    };

    loadDepartments();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (image.startsWith("blob:")) URL.revokeObjectURL(image);
    };
  }, [image]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setMessage("");

    const problem = !file.type.startsWith("image/")
      ? "Please select a valid image file."
      : file.size > 5 * 1024 * 1024
      ? "Photo size must be less than 5 MB."
      : "";

    if (problem) {
      setError(problem);
      e.target.value = "";
      return;
    }

    setImage(URL.createObjectURL(file));
  };

  const validate = () => {
    const isNumber = (v) => v !== "" && Number.isFinite(Number(v)) && Number(v) >= 0;

    if (!form.employeeId.trim()) return "Teacher ID is required.";
    if (!form.name.trim()) return "Full name is required.";
    if (!form.email.trim()) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "Please enter a valid email address.";
    if (!form.phone.trim()) return "Mobile number is required.";
    if (!/^\d{10}$/.test(form.phone.trim())) return "Enter a valid 10-digit Indian mobile number.";
    if (!form.joiningDate) return "Joining date is required.";
    if (!isNumber(form.experience)) return "Enter a valid experience in years.";
    if (!isNumber(form.salary)) return "Enter a valid salary.";
    if (form.departmentId && !departments.some((d) => d._id === form.departmentId)) {
      return "Selected department is no longer available. Please select again.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const problem = validate();
    if (problem) return setError(problem);

    setLoading(true);

    try {
      const payload = {
        employeeId: form.employeeId.trim(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        gender: form.gender,
        qualification: form.qualification.trim(),
        experience: Number(form.experience),
        joiningDate: form.joiningDate,
        salary: Number(form.salary),
        status: form.status,
        departmentId: form.departmentId || null,
      };

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to create teacher. Please try again.");
      }

      setMessage("Teacher created successfully!");
      setTimeout(() => {
        router.push("/admin/teachers");
        router.refresh();
      }, 900);
    } catch (err) {
      setError(err.message || "Backend se connect nahi ho saka. Please check your server.");
    } finally {
      setLoading(false);
    }
  };

  // function hai, component nahi, taaki typing mein focus na jaye
  const field = (label, name, props = {}) => (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">
        {label}
        {props.required && <span className="text-rose-600"> *</span>}
      </span>
      <input name={name} value={form[name]} onChange={handleChange} className={fieldClass} {...props} />
    </label>
  );

  const select = (label, name, options) => (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      <select name={name} value={form[name]} onChange={handleChange} className={fieldClass}>
        {options.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
    </label>
  );

  return (
    <div className="space-y-4 text-[13px] text-slate-700">
      <div className="flex items-center justify-between gap-3 rounded-xl border-b-4 border-amber-400 bg-teal-950 px-5 py-4">
        <div>
          <h1 className="font-serif text-xl font-bold text-white">Add New Teacher</h1>
          <p className="text-xs text-teal-100">Create a new teacher profile</p>
        </div>
        <Link href="/admin/teachers"
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 font-semibold text-teal-950 hover:bg-teal-50">
          <ArrowLeft size={14} /> Back
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {message && (
          <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">
            <CheckCircle size={16} />
            <p>{message}</p>
          </div>
        )}

        <section className="rounded-xl bg-white p-4 ring-1 ring-slate-200 sm:p-5">
          <label className="mb-4 flex cursor-pointer items-center gap-3">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-teal-500 bg-teal-50">
              {image
                ? <img src={image} alt="Teacher preview" className="h-full w-full object-cover" />
                : <Upload size={22} className="text-teal-700" />}
            </span>
            <span>
              <span className="block font-semibold">Upload Teacher Photo</span>
              <span className="text-[11px] text-slate-400">Optional, max 5 MB</span>
            </span>
            <input hidden type="file" accept="image/*" onChange={handleImage} />
          </label>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {field("Teacher ID", "employeeId", { placeholder: "e.g. TCH-0001", required: true })}
            {field("Full Name", "name", { placeholder: "Enter full name", required: true })}
            {field("Email", "email", { type: "email", placeholder: "teacher@example.com", required: true })}
            {field("Mobile Number", "phone", { type: "tel", placeholder: "10-digit mobile number", maxLength: 10, required: true })}
            {field("Qualification", "qualification", { placeholder: "e.g. M.Sc, B.Ed" })}
            {field("Experience (Years)", "experience", { type: "number", min: "0", step: "0.5", required: true })}

            <div>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Department</span>
                <select name="departmentId" value={form.departmentId} onChange={handleChange}
                  disabled={departmentsLoading || !!departmentError} className={fieldClass}>
                  <option value="">
                    {departmentsLoading ? "Loading departments..."
                      : departmentError ? "Departments unavailable"
                      : departments.length === 0 ? "No active departments"
                      : "Select Department (Optional)"}
                  </option>
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </label>
              {departmentError ? (
                <p className="mt-1 text-[11px] text-rose-600">{departmentError}</p>
              ) : departments.length === 0 && !departmentsLoading ? (
                <p className="mt-1 text-[11px] text-slate-500">Pehle Departments page par active department add karein.</p>
              ) : null}
            </div>

            {select("Gender", "gender", ["Male", "Female", "Other"])}
            {field("Joining Date", "joiningDate", { type: "date", required: true })}
            {field("Monthly Salary (₹)", "salary", { type: "number", min: "0", required: true })}
            {select("Status", "status", ["Active", "Inactive"])}
          </div>
        </section>

        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => router.push("/admin/teachers")} disabled={loading}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold hover:bg-slate-100">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {loading ? "Saving..." : "Save Teacher"}
          </button>
        </div>
      </form>
    </div>
  );
}