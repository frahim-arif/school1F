
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X, Download, Printer,
  Fuel, Wrench, IndianRupee, CalendarDays, RefreshCw
} from "lucide-react";

const MAINTENANCE_KEY = "school_transport_maintenance";
const VEHICLE_KEY = "school_transport_vehicles";

const emptyForm = {
  vehicleNumber: "",
  recordType: "Fuel",
  date: new Date().toISOString().slice(0, 10),
  amount: "",
  quantity: "",
  odometer: "",
  serviceType: "",
  serviceProvider: "",
  nextServiceDate: "",
  description: "",
  status: "Completed",
};

function readData(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function money(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

function csvCell(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export default function TransportMaintenancePage() {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setRecords(readData(MAINTENANCE_KEY));
    setVehicles(readData(VEHICLE_KEY));
  }, []);

  const saveRecords = (data) => {
    setRecords(data);
    localStorage.setItem(MAINTENANCE_KEY, JSON.stringify(data));
  };

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const searchText = [
        record.vehicleNumber,
        record.recordType,
        record.serviceType,
        record.serviceProvider,
        record.description,
      ].join(" ").toLowerCase();

      return (
        searchText.includes(search.toLowerCase()) &&
        (typeFilter === "All" || record.recordType === typeFilter) &&
        (statusFilter === "All" || record.status === statusFilter)
      );
    });
  }, [records, search, typeFilter, statusFilter]);

  const totalExpense = records.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const fuelExpense = records
    .filter((item) => item.recordType === "Fuel")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const maintenanceExpense = records
    .filter((item) => item.recordType === "Maintenance")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const pendingCount = records.filter(
    (item) => item.status === "Pending"
  ).length;

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (record) => {
    setEditingId(record.id);
    setForm({ ...emptyForm, ...record });
    setShowModal(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.vehicleNumber || !form.date || Number(form.amount) < 0) {
      alert("Vehicle, date aur valid amount zaroori hain.");
      return;
    }

    if (form.recordType === "Maintenance" && !form.serviceType.trim()) {
      alert("Maintenance ke liye service type likhna zaroori hai.");
      return;
    }

    const record = {
      ...form,
      id: editingId || Date.now().toString(),
      amount: Number(form.amount || 0),
      quantity: Number(form.quantity || 0),
      odometer: Number(form.odometer || 0),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      saveRecords(records.map((item) => item.id === editingId ? record : item));
    } else {
      saveRecords([{ ...record, createdAt: new Date().toISOString() }, ...records]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteRecord = (id) => {
    if (!confirm("Kya aap ye record delete karna chahte hain?")) return;
    saveRecords(records.filter((item) => item.id !== id));
  };

  const exportCSV = () => {
    const headers = [
      "Vehicle Number", "Record Type", "Date", "Amount",
      "Fuel Quantity (Litre)", "Odometer (KM)", "Service Type",
      "Service Provider", "Next Service Date", "Status", "Description",
    ];

    const rows = filteredRecords.map((item) => [
      item.vehicleNumber,
      item.recordType,
      item.date,
      item.amount,
      item.quantity,
      item.odometer,
      item.serviceType,
      item.serviceProvider,
      item.nextServiceDate,
      item.status,
      item.description,
    ]);

    const csv = [
      headers.map(csvCell).join(","),
      ...rows.map((row) => row.map(csvCell).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transport-fuel-maintenance.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-area { border: 0 !important; padding: 0 !important; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border: 1px solid #ccc !important; padding: 7px !important; }
        }
      `}</style>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Fuel & Maintenance</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track vehicle fuel purchases, service expenses and maintenance history.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button onClick={exportCSV} className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
            <Download size={16} /> Excel / CSV
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50">
            <Printer size={16} /> PDF / Print
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            <Plus size={17} /> Add Record
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat title="Total Expenses" value={money(totalExpense)} icon={<IndianRupee />} />
        <Stat title="Fuel Expenses" value={money(fuelExpense)} icon={<Fuel />} />
        <Stat title="Maintenance Expenses" value={money(maintenanceExpense)} icon={<Wrench />} />
        <Stat title="Pending Records" value={pendingCount} icon={<CalendarDays />} />
      </div>

      <div className="no-print flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vehicle, service provider or description..."
            className="w-full rounded-lg border py-2.5 pl-10 pr-3 outline-none focus:border-blue-500"
          />
        </div>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border px-3 py-2.5">
          <option value="All">All Types</option>
          <option value="Fuel">Fuel</option>
          <option value="Maintenance">Maintenance</option>
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border px-3 py-2.5">
          <option value="All">All Status</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
        </select>

        <button
          onClick={() => { setSearch(""); setTypeFilter("All"); setStatusFilter("All"); }}
          className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 hover:bg-gray-50"
        >
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="print-area overflow-hidden rounded-xl border bg-white">
        <div className="border-b p-4">
          <h2 className="font-semibold text-gray-800">Vehicle Expense Records</h2>
          <p className="text-sm text-gray-500">
            Showing {filteredRecords.length} of {records.length} records
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Odometer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Next Service</th>
                <th className="no-print px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="10" className="px-4 py-12 text-center text-gray-500">
                    No records found. Click Add Record to enter fuel or maintenance details.
                  </td>
                </tr>
              ) : filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold">{record.vehicleNumber}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      record.recordType === "Fuel"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-blue-100 text-blue-700"
                    }`}>{record.recordType}</span>
                  </td>
                  <td className="px-4 py-3">{record.date}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{record.recordType === "Fuel" ? "Fuel Purchase" : record.serviceType || "Service"}</p>
                    <p className="text-xs text-gray-500">{record.serviceProvider || record.description || "—"}</p>
                  </td>
                  <td className="px-4 py-3">{record.quantity ? `${record.quantity} L` : "—"}</td>
                  <td className="px-4 py-3">{record.odometer ? `${record.odometer} KM` : "—"}</td>
                  <td className="px-4 py-3 font-semibold">{money(record.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      record.status === "Completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>{record.status}</span>
                  </td>
                  <td className="px-4 py-3">{record.nextServiceDate || "—"}</td>
                  <td className="no-print px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(record)} title="Edit" className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"><Pencil size={16} /></button>
                      <button onClick={() => deleteRecord(record.id)} title="Delete" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            {filteredRecords.length > 0 && (
              <tfoot className="bg-gray-50 font-semibold">
                <tr>
                  <td colSpan="6" className="px-4 py-3 text-right">Filtered Expense Total:</td>
                  <td className="px-4 py-3">{money(filteredRecords.reduce((sum, item) => sum + Number(item.amount || 0), 0))}</td>
                  <td colSpan="3"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {showModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-6 w-full max-w-3xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-bold">{editingId ? "Edit Record" : "Add Fuel / Maintenance Record"}</h2>
                <p className="text-sm text-gray-500">Enter vehicle expense details.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-2 hover:bg-gray-100"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Vehicle Number *">
                  <select required value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className="field">
                    <option value="">Select vehicle</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.vehicleNumber}>
                        {vehicle.vehicleNumber} {vehicle.vehicleModel ? `- ${vehicle.vehicleModel}` : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Record Type *">
                  <select value={form.recordType} onChange={(e) => setForm({ ...form, recordType: e.target.value })} className="field">
                    <option value="Fuel">Fuel</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </Field>

                <Field label="Date *">
                  <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="field" />
                </Field>

                <Field label="Amount (₹) *">
                  <input required type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="field" />
                </Field>

                {form.recordType === "Fuel" ? (
                  <Field label="Fuel Quantity (Litres)">
                    <input type="number" min="0" step="0.01" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="field" placeholder="e.g. 25" />
                  </Field>
                ) : (
                  <Field label="Service Type *">
                    <select required value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} className="field">
                      <option value="">Select service</option>
                      <option>General Service</option>
                      <option>Engine Repair</option>
                      <option>Tyre Replacement</option>
                      <option>Battery</option>
                      <option>Oil Change</option>
                      <option>Brake Repair</option>
                      <option>Electrical Repair</option>
                      <option>Other</option>
                    </select>
                  </Field>
                )}

                <Field label="Odometer Reading (KM)">
                  <input type="number" min="0" value={form.odometer} onChange={(e) => setForm({ ...form, odometer: e.target.value })} className="field" placeholder="Current kilometre reading" />
                </Field>

                <Field label="Service Provider / Petrol Pump">
                  <input value={form.serviceProvider} onChange={(e) => setForm({ ...form, serviceProvider: e.target.value })} className="field" placeholder="Name" />
                </Field>

                <Field label="Next Service Date">
                  <input type="date" value={form.nextServiceDate} onChange={(e) => setForm({ ...form, nextServiceDate: e.target.value })} className="field" />
                </Field>

                <Field label="Payment / Work Status">
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="field">
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                  </select>
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Description / Remarks">
                    <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field" placeholder="Enter details or remarks..." />
                  </Field>
                </div>
              </div>

              {vehicles.length === 0 && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  Pehle Vehicles page par vehicle add karein, phir yahan select kar sakenge.
                </p>
              )}

              <div className="flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-lg border px-5 py-2.5">Cancel</button>
                <button type="submit" className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700">
                  {editingId ? "Update Record" : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .field { width:100%; border:1px solid #d1d5db; border-radius:8px; padding:10px 12px; outline:none; background:white; font-size:14px; }
        .field:focus { border-color:#2563eb; }
      `}</style>
    </div>
  );
}

function Stat({ title, value, icon }) {
  return (
    <div className="flex items-center justify-between rounded-xl border bg-white p-5 shadow-sm">
      <div><p className="text-sm text-gray-500">{title}</p><p className="mt-1 text-xl font-bold text-gray-800">{value}</p></div>
      <div className="rounded-xl bg-blue-50 p-3 text-blue-600">{icon}</div>
    </div>
  );
}

function Field({ label, children }) {
  return <label className="block space-y-1.5"><span className="text-sm font-medium text-gray-700">{label}</span>{children}</label>;
}