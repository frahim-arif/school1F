
"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "school_transport_settings";

const defaultSettings = {
  schoolName: "Adarsha Markaz Academy",
  transportPhone: "",
  emergencyPhone: "",
  transportEmail: "",
  session: "2026-2027",
  currency: "INR",
  feeDueDay: "10",
  lateFee: "0",
  gracePeriod: "5",
  attendanceRequired: true,
  allowAbsentMarking: true,
  notifyAbsent: true,
  notifyFeeDue: true,
  notifyRouteChange: true,
  pickupTime: "07:00",
  dropTime: "14:00",
  transportActive: true,
  terms: "",
};

export default function TransportationSettingsPage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(stored),
        });
      }
    } catch {
      setSettings(defaultSettings);
    }
  }, []);

  const update = (name, value) => {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));
    setSaved(false);
  };

  const saveSettings = (event) => {
    event.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
  };

  const resetSettings = () => {
    if (!window.confirm("Reset all transportation settings to default?")) {
      return;
    }

    setSettings(defaultSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
    setSaved(true);
  };

  const Input = ({ label, name, type = "text", placeholder = "" }) => (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        type={type}
        value={settings[name]}
        onChange={(e) => update(name, e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );

  const Toggle = ({ label, description, name }) => (
    <label className="flex cursor-pointer items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0">
      <span>
        <span className="block text-sm font-semibold text-slate-800">
          {label}
        </span>
        <span className="mt-1 block text-xs text-slate-500">
          {description}
        </span>
      </span>
      <input
        type="checkbox"
        checked={settings[name]}
        onChange={(e) => update(name, e.target.checked)}
        className="h-5 w-5 accent-blue-600"
      />
    </label>
  );

  const Section = ({ title, description, children }) => (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="font-bold text-slate-800">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Transportation Settings
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Configure school transport, fees, attendance and notifications.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetSettings}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Reset
            </button>
            <button
              type="submit"
              form="transport-settings-form"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Settings
            </button>
          </div>
        </div>

        {saved && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-700">
            Settings saved successfully in this browser.
          </div>
        )}

        <form id="transport-settings-form" onSubmit={saveSettings} className="space-y-5">
          <Section
            title="General Settings"
            description="Basic school transportation information."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="School Name" name="schoolName" />
              <Input label="Academic Session" name="session" placeholder="2026-2027" />
              <Input label="Transport Contact Number" name="transportPhone" type="tel" />
              <Input label="Emergency Contact Number" name="emergencyPhone" type="tel" />
              <Input label="Transport Email" name="transportEmail" type="email" />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => update("currency", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="INR">Indian Rupee (₹)</option>
                </select>
              </div>
            </div>
          </Section>

          <Section
            title="Transport Timing"
            description="Default pickup and drop timings."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Morning Pickup Time" name="pickupTime" type="time" />
              <Input label="Afternoon Drop Time" name="dropTime" type="time" />
            </div>
          </Section>

          <Section
            title="Transport Fee Settings"
            description="Configure monthly fee due date and late fee."
          >
            <div className="grid gap-4 md:grid-cols-3">
              <Input label="Fee Due Day (1-28)" name="feeDueDay" type="number" />
              <Input label="Late Fee (₹)" name="lateFee" type="number" />
              <Input label="Grace Period (Days)" name="gracePeriod" type="number" />
            </div>
          </Section>

          <Section
            title="Attendance Settings"
            description="Manage daily transport attendance rules."
          >
            <Toggle
              label="Enable Transport Attendance"
              description="Allow staff to record daily bus attendance."
              name="attendanceRequired"
            />
            <Toggle
              label="Allow Absent Marking"
              description="Allow students to be marked absent from transport."
              name="allowAbsentMarking"
            />
          </Section>

          <Section
            title="Notification Settings"
            description="Choose which transport notifications should be enabled."
          >
            <Toggle
              label="Absent Student Notification"
              description="Enable notification when a student is marked absent."
              name="notifyAbsent"
            />
            <Toggle
              label="Fee Due Reminder"
              description="Enable reminders for pending transport fees."
              name="notifyFeeDue"
            />
            <Toggle
              label="Route Change Notification"
              description="Enable notification when a student's route changes."
              name="notifyRouteChange"
            />
          </Section>

          <Section
            title="Transport Service"
            description="Control the overall transportation service."
          >
            <Toggle
              label="Transportation Service Active"
              description="Indicates whether the school transport service is active."
              name="transportActive"
            />
          </Section>

          <Section
            title="Terms & Conditions"
            description="Transport rules displayed to parents and students."
          >
            <textarea
              rows={5}
              value={settings.terms}
              onChange={(e) => update("terms", e.target.value)}
              placeholder="Enter school transportation rules and conditions..."
              className="w-full rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500"
            />
          </Section>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Transportation Settings
            </button>
          </div>
        </form>

        <p className="text-xs text-slate-500">
          Note: These settings currently save in browser localStorage. They will be connected to the school database during backend integration.
        </p>
      </div>
    </div>
  );
}
