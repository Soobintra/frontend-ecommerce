import React, { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "../../components/Breadcrumbs";
import Pagination from "../../components/Pagination";
import ReportFilters from "../../components/ReportFilters";
import ExportButtons from "../../components/ExportButtons";

// Sample sales data
const seed = [
  {
    id: "SO-2025-001",
    date: "2025-08-02",
    customer: "Walk-in",
    channel: "POS",
    items: 9,
    qty: 18,
    gross: 156.0,
    discount: 12.0,
    tax: 7.2,
    net: 151.2,
    payment: "Cash",
    status: "Paid",
    notes: "Morning rush",
  },
  {
    id: "SO-2025-002",
    date: "2025-08-03",
    customer: "Mobile Order",
    channel: "Online",
    items: 5,
    qty: 8,
    gross: 76.0,
    discount: 0,
    tax: 3.8,
    net: 79.8,
    payment: "Card",
    status: "Paid",
    notes: "App",
  },
  {
    id: "SO-2025-003",
    date: "2025-08-08",
    customer: "Company X",
    channel: "Catering",
    items: 20,
    qty: 60,
    gross: 540.0,
    discount: 40.0,
    tax: 25.0,
    net: 525.0,
    payment: "Bank",
    status: "Partial",
    notes: "Corporate event",
  },
];

const channels = ["All", "POS", "Online", "Catering"];
const payments = ["All", "Cash", "Card", "Bank"];
const statuses = ["All", "Paid", "Partial", "Refunded", "Cancelled"];

export default function SalesReport() {
  const [rows] = useState(seed);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [filters, setFilters] = useState({
    from: "",
    to: "",
    query: "",
    selectA: "All", // channel
    selectB: "All", // payment
    selectC: "All", // status
  });

  // Filtering
  const filtered = useMemo(() => {
    const q = filters.query.toLowerCase();
    return rows.filter((r) => {
      const withinFrom = !filters.from || r.date >= filters.from;
      const withinTo = !filters.to || r.date <= filters.to;
      const matchesQ =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.notes.toLowerCase().includes(q);
      const matchesChannel =
        filters.selectA === "All" || r.channel === filters.selectA;
      const matchesPay =
        filters.selectB === "All" || r.payment === filters.selectB;
      const matchesStatus =
        filters.selectC === "All" || r.status === filters.selectC;
      return (
        withinFrom &&
        withinTo &&
        matchesQ &&
        matchesChannel &&
        matchesPay &&
        matchesStatus
      );
    });
  }, [rows, filters]);

  // Keep page in range when filters change
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, page, pageSize]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Totals (over filtered set)
  const totals = useMemo(() => {
    const t = { items: 0, qty: 0, gross: 0, discount: 0, tax: 0, net: 0 };
    filtered.forEach((r) => {
      t.items += r.items;
      t.qty += r.qty;
      t.gross += r.gross;
      t.discount += r.discount;
      t.tax += r.tax;
      t.net += r.net;
    });
    return t;
  }, [filtered]);

  // CSV export rows
  const exportRows = filtered.map((r) => ({
    Date: r.date,
    "SO No": r.id,
    Customer: r.customer,
    Channel: r.channel,
    Items: r.items,
    Qty: r.qty,
    Gross: r.gross,
    Discount: r.discount,
    Tax: r.tax,
    Net: r.net,
    Payment: r.payment,
    Status: r.status,
    Notes: r.notes,
  }));

  return (
    <div className="space-y-4">
      <Breadcrumbs />

      {/* Filters + Export */}
      <div className="flex flex-col gap-3">
        <ReportFilters
          filters={filters}
          onChange={(next) => {
            setFilters(next);
            setPage(1); // reset page when filters change
          }}
          extra={
            <div className="flex gap-2">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Channel
                </label>
                <select
                  className="border rounded-lg px-3 py-2"
                  value={filters.selectA}
                  onChange={(e) =>
                    setFilters({ ...filters, selectA: e.target.value })
                  }
                >
                  {channels.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Payment
                </label>
                <select
                  className="border rounded-lg px-3 py-2"
                  value={filters.selectB}
                  onChange={(e) =>
                    setFilters({ ...filters, selectB: e.target.value })
                  }
                >
                  {payments.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Status
                </label>
                <select
                  className="border rounded-lg px-3 py-2"
                  value={filters.selectC}
                  onChange={(e) =>
                    setFilters({ ...filters, selectC: e.target.value })
                  }
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          }
        />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Sales Report</h2>
          <ExportButtons rows={exportRows} filename="sales-report.csv" />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <KPI label="Orders" value={filtered.length} />
        <KPI label="Items" value={totals.items} />
        <KPI label="Qty" value={totals.qty} />
        <KPI label="Gross" value={"$" + totals.gross.toFixed(2)} />
        <KPI label="Discount" value={"$" + totals.discount.toFixed(2)} />
        <KPI label="Net" value={"$" + totals.net.toFixed(2)} />
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="text-white bg-[#3e07d5]">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">SO</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Channel</th>
              <th className="px-4 py-3 text-right">Items</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-right">Gross</th>
              <th className="px-4 py-3 text-right">Discount</th>
              <th className="px-4 py-3 text-right">Tax</th>
              <th className="px-4 py-3 text-right">Net</th>
              <th className="px-4 py-3 text-left">Payment</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {paged.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-2">{r.date}</td>
                <td className="px-4 py-2">{r.id}</td>
                <td className="px-4 py-2">{r.customer}</td>
                <td className="px-4 py-2">{r.channel}</td>
                <td className="px-4 py-2 text-right">{r.items}</td>
                <td className="px-4 py-2 text-right">{r.qty}</td>
                <td className="px-4 py-2 text-right">${r.gross.toFixed(2)}</td>
                <td className="px-4 py-2 text-right">
                  ${r.discount.toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">${r.tax.toFixed(2)}</td>
                <td className="px-4 py-2 text-right font-medium">
                  ${r.net.toFixed(2)}
                </td>
                <td className="px-4 py-2">{r.payment}</td>
                <td className="px-4 py-2">{r.status}</td>
              </tr>
            ))}

            {paged.length === 0 && (
              <tr>
                <td
                  colSpan="12"
                  className="px-4 py-10 text-center text-gray-500"
                >
                  No sales match your filters.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot className="bg-gray-50">
            <tr>
              <td colSpan="4" className="px-4 py-3 text-right font-medium">
                Totals:
              </td>
              <td className="px-4 py-3 text-right font-medium">
                {totals.items}
              </td>
              <td className="px-4 py-3 text-right font-medium">{totals.qty}</td>
              <td className="px-4 py-3 text-right font-medium">
                ${totals.gross.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                ${totals.discount.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                ${totals.tax.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-right font-semibold">
                ${totals.net.toFixed(2)}
              </td>
              <td colSpan="2" />
            </tr>
          </tfoot>
        </table>
      </div>

      <Pagination
        page={page}
        total={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}

function KPI({ label, value }) {
  return (
    <div className="bg-white border rounded-xl p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}
