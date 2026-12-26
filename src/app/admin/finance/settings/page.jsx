
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Settings,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const API_ROOT = (
  process.env.NEXT_PUBLIC_API_URL || "https://school1b.onrender.com"
).replace(/\/+$/, "");

const API_BASE = API_ROOT.endsWith("/api")
  ? API_ROOT
  : `${API_ROOT}/api`;

const PAYMENT_METHODS = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Card",
  "Cheque",
  "Other",
];

const DEFAULT_FORM = {
  schoolName: "Adarsha Markaz Academy",
  currency: "INR",
  receiptPrefix: "FIN",
  paymentMethods: ["Cash", "UPI", "Bank Transfer", "Card"],
};

async function apiRequest(path, options = {}) {
  const token =
    localStorage.getItem("adminToken") ||
    localStorage.getItem("token");

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export default function FinanceSettingsPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const data = await apiRequest("/finance/settings");

      const settings = data.settings || data.data || data;

      setForm({
        schoolName: settings.schoolName ?? DEFAULT_FORM.schoolName,
        currency: settings.currency ?? DEFAULT_FORM.currency,
        receiptPrefix: settings.receiptPrefix ?? DEFAULT_FORM.receiptPrefix,
        paymentMethods: Array.isArray(settings.paymentMethods)
          ? settings.paymentMethods
          : Array.isArray(settings.methods)
            ? settings.methods
            : DEFAULT_FORM.paymentMethods,
      });
    } catch (err) {
      setError(err.message || "Unable to load finance settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function toggleMethod(method) {
    setForm((current) => ({
      ...current,
      paymentMethods: current.paymentMethods.includes(method)
        ? current.paymentMethods.filter((item) => item !== method)
        : [...current.paymentMethods, method],
    }));
  }

  async function saveSettings(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (!form.receiptPrefix.trim()) {
        throw new Error("Receipt prefix is required.");
      }

      if (form.paymentMethods.length === 0) {
        throw new Error("Please enable at least one payment method.");
      }

      const data = await apiRequest("/finance/settings", {
        method: "PUT",
        body: JSON.stringify({
          schoolName: form.schoolName.trim(),
          currency: form.currency,
          receiptPrefix: form.receiptPrefix.trim().toUpperCase(),
          paymentMethods: form.paymentMethods,
        }),
      });

      const saved = data.settings || data.data;

      if (saved) {
        setForm({
          schoolName: saved.schoolName ?? form.schoolName,
          currency: saved.currency ?? form.currency,
          receiptPrefix: saved.receiptPrefix ?? form.receiptPrefix,
          paymentMethods: saved.paymentMethods ?? form.paymentMethods,
        });
      }

      setMessage(data.message || "Finance settings saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save finance settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen space-y-6 bg-slate-50/50 p-4 sm:p-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Finance Management
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Finance Settings
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Configure school receipt and payment preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSettings}
          disabled={loading || saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <form
        onSubmit={saveSettings}
        className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <Settings size={24} />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900">
              General Settings
            </h2>
            <p className="text-sm text-slate-500">
              School finance preferences
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <RefreshCw size={20} className="mr-3 animate-spin" />
            Loading settings...
          </div>
        ) : (
          <>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">
                School Name
              </span>
              <input
                value={form.schoolName}
                onChange={(e) =>
                  updateField("schoolName", e.target.value)
                }
                placeholder="Enter school name"
                className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-600"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Currency
                </span>
                <select
                  value={form.currency}
                  onChange={(e) =>
                    updateField("currency", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-emerald-600"
                >
                  <option value="INR">INR - Indian Rupee (₹)</option>
                </select>
              </label>

              <label>
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Receipt Prefix
                </span>
                <input
                  required
                  maxLength={12}
                  value={form.receiptPrefix}
                  onChange={(e) =>
                    updateField(
                      "receiptPrefix",
                      e.target.value.toUpperCase()
                    )
                  }
                  placeholder="FIN"
                  className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-emerald-600"
                />
              </label>
            </div>

            <fieldset>
              <legend className="mb-3 text-sm font-bold text-slate-700">
                Enabled Payment Methods
              </legend>

              <div className="grid gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-emerald-300 hover:bg-emerald-50/30"
                  >
                    <input
                      type="checkbox"
                      checked={form.paymentMethods.includes(method)}
                      onChange={() => toggleMethod(method)}
                      className="h-4 w-4 accent-emerald-700"
                    />
                    <span className="text-sm font-semibold text-slate-700">
                      {method}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Receipt Preview
              </p>
              <p className="mt-2 text-lg font-black text-slate-900">
                {form.receiptPrefix || "FIN"}-2026-0001
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Example receipt number format
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </>
        )}
      </form>
    </main>
  );
}
