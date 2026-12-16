
"use client";

import { useEffect, useState } from "react";
import { Save, Printer, RotateCcw } from "lucide-react";

const FIELD_OPTIONS = {
  marksheet: [
    ["admissionNo", "Admission Number"],
    ["rollNo", "Roll Number"],
    ["studentName", "Student Name"],
    ["fatherName", "Father Name"],
    ["className", "Class"],
    ["section", "Section"],
    ["session", "Session"],
    ["subjects", "Subject-wise Marks"],
    ["total", "Total Marks"],
    ["percentage", "Percentage"],
    ["grade", "Grade"],
    ["result", "Pass / Fail"],
    ["teacherSignature", "Class Teacher Signature"],
    ["principalSignature", "Principal Signature"],
  ],
  admit: [
    ["admissionNo", "Admission Number"],
    ["rollNo", "Roll Number"],
    ["studentName", "Student Name"],
    ["fatherName", "Father Name"],
    ["className", "Class"],
    ["section", "Section"],
    ["session", "Session"],
    ["photo", "Student Photo"],
    ["examName", "Examination Name"],
    ["examSchedule", "Exam Schedule"],
    ["instructions", "Exam Instructions"],
    ["principalSignature", "Principal Signature"],
  ],
};

const DEFAULT_TEMPLATE = {
  schoolName: "Adarsha Markaz Academy",
  schoolAddress: "Laharighat, Morigaon, Assam",
  title: "",
  subtitle: "Academic Session",
  primaryColor: "#1e3a8a",
  showBorder: true,
  showLogo: false,
  layout: "classic",
  fields: [],
};

export default function TemplateDesigner({ type = "marksheet" }) {
  const isAdmit = type === "admit";
  const storageKey = `school-exam-${type}-template-v1`;
  const options = FIELD_OPTIONS[type] || FIELD_OPTIONS.marksheet;

  const [template, setTemplate] = useState({
    ...DEFAULT_TEMPLATE,
    title: isAdmit ? "ADMIT CARD" : "MARKSHEET",
    fields: options.map(([key]) => key),
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setTemplate({
          ...DEFAULT_TEMPLATE,
          title: isAdmit ? "ADMIT CARD" : "MARKSHEET",
          fields: options.map(([key]) => key),
          ...parsed,
        });
      }
    } catch {
      // Invalid saved template will be replaced when user saves again.
    }
  }, [storageKey, isAdmit]);

  function update(field, value) {
    setTemplate((previous) => ({ ...previous, [field]: value }));
    setSaved(false);
  }

  function toggleField(key) {
    setTemplate((previous) => ({
      ...previous,
      fields: previous.fields.includes(key)
        ? previous.fields.filter((item) => item !== key)
        : [...previous.fields, key],
    }));
    setSaved(false);
  }

  function saveTemplate() {
    localStorage.setItem(storageKey, JSON.stringify(template));
    setSaved(true);
  }

  function resetTemplate() {
    const fresh = {
      ...DEFAULT_TEMPLATE,
      title: isAdmit ? "ADMIT CARD" : "MARKSHEET",
      fields: options.map(([key]) => key),
    };
    setTemplate(fresh);
    localStorage.removeItem(storageKey);
    setSaved(false);
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          .template-preview, .template-preview * { visibility: visible; }
          .template-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {isAdmit ? "Admit Card Template" : "Marksheet Template"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Customize the design and print layout.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={resetTemplate}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm"
          >
            <RotateCcw size={16} /> Reset
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm text-white"
          >
            <Printer size={16} /> Print Preview
          </button>
          <button
            onClick={saveTemplate}
            className="flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm text-white"
          >
            <Save size={16} /> Save Template
          </button>
        </div>
      </div>

      {saved && (
        <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 no-print">
          Template saved in this browser.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4 rounded-xl border bg-white p-5 no-print">
          <h2 className="font-semibold text-gray-800">Template Settings</h2>

          <label className="block text-sm font-medium">
            School Name
            <input
              value={template.schoolName}
              onChange={(e) => update("schoolName", e.target.value)}
              className="mt-1 w-full rounded-lg border p-2.5"
            />
          </label>

          <label className="block text-sm font-medium">
            School Address
            <input
              value={template.schoolAddress}
              onChange={(e) => update("schoolAddress", e.target.value)}
              className="mt-1 w-full rounded-lg border p-2.5"
            />
          </label>

          <label className="block text-sm font-medium">
            Document Title
            <input
              value={template.title}
              onChange={(e) => update("title", e.target.value)}
              className="mt-1 w-full rounded-lg border p-2.5"
            />
          </label>

          <label className="block text-sm font-medium">
            Subtitle
            <input
              value={template.subtitle}
              onChange={(e) => update("subtitle", e.target.value)}
              className="mt-1 w-full rounded-lg border p-2.5"
            />
          </label>

          <label className="block text-sm font-medium">
            Theme Color
            <input
              type="color"
              value={template.primaryColor}
              onChange={(e) => update("primaryColor", e.target.value)}
              className="mt-2 h-10 w-full cursor-pointer rounded border p-1"
            />
          </label>

          <label className="block text-sm font-medium">
            Layout
            <select
              value={template.layout}
              onChange={(e) => update("layout", e.target.value)}
              className="mt-1 w-full rounded-lg border p-2.5"
            >
              <option value="classic">Classic</option>
              <option value="modern">Modern</option>
              <option value="compact">Compact</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={template.showBorder}
              onChange={(e) => update("showBorder", e.target.checked)}
            />
            Show document border
          </label>

          <div className="border-t pt-4">
            <h3 className="mb-3 font-semibold">Visible Fields</h3>
            <div className="space-y-2">
              {options.map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={template.fields.includes(key)}
                    onChange={() => toggleField(key)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-gray-100 p-3 md:p-6">
          <div
            className={`template-preview mx-auto min-h-[750px] max-w-[800px] bg-white p-6 md:p-10 ${
              template.showBorder ? "border-2" : ""
            } ${template.layout === "compact" ? "text-sm" : ""}`}
            style={{
              borderColor: template.showBorder
                ? template.primaryColor
                : "transparent",
            }}
          >
            <div
              className="border-b-2 pb-5 text-center"
              style={{ borderColor: template.primaryColor }}
            >
              <h2
                className="text-2xl font-bold uppercase"
                style={{ color: template.primaryColor }}
              >
                {template.schoolName}
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                {template.schoolAddress}
              </p>
              <h3 className="mt-5 text-xl font-bold">
                {template.title}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {template.subtitle}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              {template.fields
                .filter((field) =>
                  [
                    "admissionNo",
                    "rollNo",
                    "studentName",
                    "fatherName",
                    "className",
                    "section",
                    "session",
                    "examName",
                    "photo",
                  ].includes(field)
                )
                .map((field) => {
                  const labels = Object.fromEntries(options);
                  const sample = {
                    admissionNo: "ADM-001",
                    rollNo: "01",
                    studentName: "Student Name",
                    fatherName: "Parent Name",
                    className: "Class VI",
                    section: "A",
                    session: "2026-27",
                    examName: "Annual Examination",
                    photo: "Student Photo",
                  };

                  return (
                    <div key={field} className="border-b border-gray-200 py-2">
                      <strong>{labels[field]}:</strong>{" "}
                      {sample[field] || ""}
                    </div>
                  );
                })}
            </div>

            {isAdmit ? (
              <>
                {template.fields.includes("examSchedule") && (
                  <div className="mt-8">
                    <h4
                      className="mb-3 font-bold"
                      style={{ color: template.primaryColor }}
                    >
                      Examination Schedule
                    </h4>
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr>
                          {["Date", "Subject", "Time", "Room"].map((item) => (
                            <th key={item} className="border p-2">{item}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          {["DD/MM/YYYY", "Subject Name", "10:00 AM", "Room"].map((item) => (
                            <td key={item} className="border p-2">{item}</td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
                {template.fields.includes("instructions") && (
                  <div className="mt-6 text-sm">
                    <strong>Instructions:</strong>
                    <ol className="mt-2 list-decimal space-y-1 pl-5">
                      <li>Bring this admit card to the examination hall.</li>
                      <li>Reach the examination centre on time.</li>
                      <li>Follow all examination rules.</li>
                    </ol>
                  </div>
                )}
              </>
            ) : (
              <>
                {template.fields.includes("subjects") && (
                  <div className="mt-8">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr style={{ backgroundColor: `${template.primaryColor}15` }}>
                          {["Subject", "Full Marks", "Obtained", "Grade"].map((item) => (
                            <th key={item} className="border p-3">{item}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          {["Subject Name", "100", "85", "A"].map((item) => (
                            <td key={item} className="border p-3 text-center">{item}</td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                  {["total", "percentage", "grade", "result"]
                    .filter((field) => template.fields.includes(field))
                    .map((field) => {
                      const labels = {
                        total: "Total Marks",
                        percentage: "Percentage",
                        grade: "Grade",
                        result: "Result",
                      };
                      const values = {
                        total: "85 / 100",
                        percentage: "85%",
                        grade: "A",
                        result: "Pass",
                      };
                      return (
                        <p key={field}>
                          <strong>{labels[field]}:</strong> {values[field]}
                        </p>
                      );
                    })}
                </div>
              </>
            )}

            <div className="mt-24 grid grid-cols-2 gap-8 text-center text-sm">
              {template.fields.includes("teacherSignature") && (
                <div className="border-t border-gray-700 pt-2">
                  Class Teacher
                </div>
              )}
              {template.fields.includes("principalSignature") && (
                <div className="border-t border-gray-700 pt-2">
                  Principal
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
