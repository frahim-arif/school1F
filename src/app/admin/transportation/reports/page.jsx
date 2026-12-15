
"use client";

import { useEffect, useMemo, useState } from "react";

const ASSIGNMENT_KEY = "school_transport_assignments";
const ATTENDANCE_KEY = "school_transport_attendance";

const formatDate = (date) => {
  const d = new Date(`${date}T00:00:00`);
  return d.toLocaleDateString("en-IN");
};

export default function TransportationReportsPage() {
  const [assignments, setAssignments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [fromDate, setFromDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .slice(0, 10)
  );
  const [toDate, setToDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [routeFilter, setRouteFilter] = useState("All");
  const [reportType, setReportType] = useState("attendance");

  useEffect(() => {
    try {
      setAssignments(
        JSON.parse(localStorage.getItem(ASSIGNMENT_KEY) || "[]")
      );
      setAttendance(
        JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || "[]")
      );
    } catch {
      setAssignments([]);
      setAttendance([]);
    }
  }, []);

  const activeAssignments = useMemo(
    () => assignments.filter((item) => item.status !== "Inactive"),
    [assignments]
  );

  const routes = useMemo(
    () => [...new Set(activeAssignments.map((item) => item.routeName).filter(Boolean))],
    [activeAssignments]
  );

  const filteredAssignments = useMemo(
    () =>
      activeAssignments.filter(
        (item) => routeFilter === "All" || item.routeName === routeFilter
      ),
    [activeAssignments, routeFilter]
  );

  const filteredAttendance = useMemo(
    () =>
      attendance.filter((item) => {
        const dateMatch = item.date >= fromDate && item.date <= toDate;
        const routeMatch =
          routeFilter === "All" || item.routeName === routeFilter;

        return dateMatch && routeMatch;
      }),
    [attendance, fromDate, toDate, routeFilter]
  );

  const presentCount = filteredAttendance.filter(
    (item) => item.status === "Present"
  ).length;

  const absentCount = filteredAttendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const attendanceDays = new Set(
    filteredAttendance.map((item) => item.date)
  ).size;

  const totalFee = filteredAssignments.reduce(
    (sum, item) => sum + (Number(item.monthlyFee) || 0),
    0
  );

  const routeSummary = useMemo(() => {
    return routes
      .filter((route) => routeFilter === "All" || route === routeFilter)
      .map((route) => {
        const routeStudents = activeAssignments.filter(
          (item) => item.routeName === route
        );

        const routeAttendance = filteredAttendance.filter(
          (item) => item.routeName === route
        );

        return {
          route,
          students: routeStudents.length,
          vehicles: [
            ...new Set(routeStudents.map((item) => item.vehicleNumber).filter(Boolean)),
          ].length,
          present: routeAttendance.filter((item) => item.status === "Present").length,
          absent: routeAttendance.filter((item) => item.status === "Absent").length,
          monthlyFee: routeStudents.reduce(
            (sum, item) => sum + (Number(item.monthlyFee) || 0),
            0
          ),
        };
      });
  }, [routes, routeFilter, activeAssignments, filteredAttendance]);

  const vehicleSummary = useMemo(() => {
    const vehicleNumbers = [
      ...new Set(
        filteredAssignments.map((item) => item.vehicleNumber).filter(Boolean)
      ),
    ];

    return vehicleNumbers.map((vehicle) => {
      const students = filteredAssignments.filter(
        (item) => item.vehicleNumber === vehicle
      );

      return {
        vehicle,
        students: students.length,
        routes: [...new Set(students.map((item) => item.routeName).filter(Boolean))],
        monthlyFee: students.reduce(
          (sum, item) => sum + (Number(item.monthlyFee) || 0),
          0
        ),
      };
    });
  }, [filteredAssignments]);

  const exportCSV = () => {
    let rows = [];

    if (reportType === "attendance") {
      rows = [
        ["Date", "Admission No", "Student", "Class", "Route", "Vehicle", "Status"],
        ...filteredAttendance.map((item) => [
          item.date,
          item.admissionNo,
          item.studentName,
          item.studentClass,
          item.routeName,
          item.vehicleNumber,
          item.status,
        ]),
      ];
    } else if (reportType === "routes") {
      rows = [
        ["Route", "Students", "Vehicles", "Present Records", "Absent Records", "Monthly Fee"],
        ...routeSummary.map((item) => [
          item.route,
          item.students,
          item.vehicles,
          item.present,
          item.absent,
          item.monthlyFee,
        ]),
      ];
    } else {
      rows = [
        ["Vehicle", "Students", "Routes", "Monthly Fee"],
        ...vehicleSummary.map((item) => [
          item.vehicle,
          item.students,
          item.routes.join(", "),
          item.monthlyFee,
        ]),
      ];
    }

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `transport-${reportType}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => window.print();

  const money = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7">
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-area { padding: 0 !important; }
        }
      `}</style>

      <div className="print-area mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Transportation Reports
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Attendance, route, vehicle and transport fee reports.
            </p>
          </div>

          <div className="no-print flex gap-2">
            <button
              onClick={exportCSV}
              className="rounded-lg border border-green-600 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-50"
            >
              Export Excel (CSV)
            </button>
            <button
              onClick={printReport}
              className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              PDF / Print
            </button>
          </div>
        </div>

        <div className="no-print grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="attendance">Attendance Report</option>
              <option value="routes">Route-wise Report</option>
              <option value="vehicles">Vehicle-wise Report</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              min={fromDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Route
            </label>
            <select
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="All">All Routes</option>
              {routes.map((route) => (
                <option key={route} value={route}>{route}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Active Transport Students", filteredAssignments.length],
            ["Present Records", presentCount],
            ["Absent Records", absentCount],
            ["Attendance Days", attendanceDays],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Transport Fee Overview</h2>
          <p className="mt-2 text-3xl font-bold text-blue-700">
            {money(totalFee)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Estimated monthly fee of active transport assignments. This is not actual fee collection.
          </p>
        </div>

        {reportType === "attendance" && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4">
              <h2 className="font-bold text-slate-800">Attendance Details</h2>
              <p className="text-xs text-slate-500">
                {formatDate(fromDate)} – {formatDate(toDate)}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Admission No.</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Route</th>
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAttendance.map((item, index) => (
                    <tr key={item.id || index}>
                      <td className="px-4 py-3">{formatDate(item.date)}</td>
                      <td className="px-4 py-3">{item.admissionNo}</td>
                      <td className="px-4 py-3 font-medium">{item.studentName}</td>
                      <td className="px-4 py-3">{item.studentClass || "-"}</td>
                      <td className="px-4 py-3">{item.routeName || "-"}</td>
                      <td className="px-4 py-3">{item.vehicleNumber || "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "Present"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredAttendance.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                        No attendance records found for this date range.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === "routes" && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4">
              <h2 className="font-bold text-slate-800">Route-wise Summary</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Route</th>
                    <th className="px-4 py-3">Students</th>
                    <th className="px-4 py-3">Vehicles</th>
                    <th className="px-4 py-3">Present Records</th>
                    <th className="px-4 py-3">Absent Records</th>
                    <th className="px-4 py-3">Monthly Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {routeSummary.map((item) => (
                    <tr key={item.route}>
                      <td className="px-4 py-3 font-semibold">{item.route}</td>
                      <td className="px-4 py-3">{item.students}</td>
                      <td className="px-4 py-3">{item.vehicles}</td>
                      <td className="px-4 py-3 text-green-700">{item.present}</td>
                      <td className="px-4 py-3 text-red-700">{item.absent}</td>
                      <td className="px-4 py-3">{money(item.monthlyFee)}</td>
                    </tr>
                  ))}
                  {routeSummary.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                        No route data available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {reportType === "vehicles" && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-4">
              <h2 className="font-bold text-slate-800">Vehicle-wise Summary</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Vehicle Number</th>
                    <th className="px-4 py-3">Students</th>
                    <th className="px-4 py-3">Routes</th>
                    <th className="px-4 py-3">Monthly Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vehicleSummary.map((item) => (
                    <tr key={item.vehicle}>
                      <td className="px-4 py-3 font-semibold">{item.vehicle}</td>
                      <td className="px-4 py-3">{item.students}</td>
                      <td className="px-4 py-3">{item.routes.join(", ") || "-"}</td>
                      <td className="px-4 py-3">{money(item.monthlyFee)}</td>
                    </tr>
                  ))}
                  {vehicleSummary.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                        No vehicle assignments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <p className="text-xs text-slate-500">
          Reports are calculated from the current browser's saved transport assignments and attendance records. Actual fee collection is not tracked here yet.
        </p>
      </div>
    </div>
  );
}
