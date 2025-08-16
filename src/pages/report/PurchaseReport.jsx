import React, { useMemo, useState, useEffect } from "react";
import Breadcrumbs from "../../components/Breadcrumbs";
import Pagination from "../../components/Pagination";
import ReportFilters from "../../components/ReportFilters";
import ExportButtons from "../../components/ExportButtons";

// Sample purchase data
const seed = [
  {
    id: "PO-2025001",
    date: "2025-08-01",
    supplier: "Bean Brothers",
    ref: "INV-8812",
    items: 12,
    qty: 25,
    subtotal: 320.0,
    tax: 16.0,
    freight: 8.5,
    total: 344.5,
    payment: "Bank",
    status: "Received",
    notes: "Monthly beans",
  },
  {
    id: "PO-2025002",
    date: "2025-08-05",
    supplier: "Sweet Crust",
    ref: "SC-55",
    items: 6,
    qty: 60,
    subtotal: 150.0,
    tax: 7.5,
    freight: 0,
    total: 157.5,
    payment: "Cash",
    status: "Received",
    notes: "Croissant dough",
  },
  {
    id: "PO-2025003",
    date: "2025-08-10",
    supplier: "Tea Origin",
    ref: "TO-122",
    items: 8,
    qty: 40,
    subtotal: 210.0,
    tax: 10.5,
    freight: 5,
    total: 225.5,
    payment: "Card",
    status: "Pending",
    notes: "Matcha + jasmine",
  },
];

const payments = ["All", "Cash", "Card", "Bank"];
const statuses = ["All", "Pending", "Received", "Cancelled"];

export default function PurchaseReport() {
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [filters, setFilters] = useState({
    from: "",
    to: "",
    query: "",
    selectA: "All", // payment
    selectB: "All", // status
  });

  // filter logic
  const filtered = useMemo(() => {
    const q = filters.query.toLowerCase();
    return rows.filter((r) => {
      const withinFrom = !filters.from || r.date >= filters.from;
      const withinTo = !filters.to || r.date <= filters.to;
      const matchesQ =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.supplier.toLowerCase().includes(q) ||
        r.ref.toLowerCase().includes(q) ||
        r.notes.toLowerCase().includes(q);
      const matchesPay =
        filters.selectA === "All" || r.payment === filters.selectA;
      const matchesStatus =
        filters.selectB === "All" || r.status === filters.selectB;
      return withinFrom && withinTo && matchesQ && matchesPay && matchesStatus;
    });
  }, [rows, filters]);

  // keep page in bounds when filters change
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, page]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // totals (filtered)
  const totals = useMemo(() => {
    const t = { subtotal: 0, tax: 0, freight: 0, total: 0, qty: 0, items: 0 };
    filtered.forEach((r) => {
      t.subtotal += r.subtotal;
      t.tax += r.tax;
      t.freight += r.freight;
      t.total += r.total;
      t.qty += r.qty;
      t.items += r.items;
    });
    return t;
  }, [filtered]);

  // export data
  const exportRows = filtered.map((r) => ({
    Date: r.date,
    "PO No": r.id,
    Supplier: r.supplier,
    Ref: r.ref,
    Items: r.items,
    Qty: r.qty,
    Subtotal: r.subtotal,
    Tax: r.tax,
    Freight: r.freight,
    Total: r.total,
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
          onChange={setFilters}
          extra={
            <div className="flex gap-2">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Payment
                </label>
                <select
                  className="border rounded-lg px-3 py-2"
                  value={filters.selectA}
                  onChange={(e) =>
                    setFilters({ ...filters, selectA: e.target.value })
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
                  value={filters.selectB}
                  onChange={(e) =>
                    setFilters({ ...filters, selectB: e.target.value })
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
          <h2 className="text-lg font-semibold">Purchase Report</h2>
          <ExportButtons rows={exportRows} filename="purchase-report.csv" />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <KPI label="Orders" value={filtered.length} />
        <KPI label="Items" value={totals.items} />
        <KPI label="Qty" value={totals.qty} />
        <KPI label="Subtotal" value={"$" + totals.subtotal.toFixed(2)} />
        <KPI label="Total" value={"$" + totals.total.toFixed(2)} />
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="text-white bg-[#3e07d5]">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">PO</th>
              <th className="px-4 py-3 text-left">Supplier</th>
              <th className="px-4 py-3 text-left">Ref</th>
              <th className="px-4 py-3 text-right">Items</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-right">Subtotal</th>
              <th className="px-4 py-3 text-right">Tax</th>
              <th className="px-4 py-3 text-right">Freight</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-left">Payment</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {paged.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-2">{r.date}</td>
                <td className="px-4 py-2">{r.id}</td>
                <td className="px-4 py-2">{r.supplier}</td>
                <td className="px-4 py-2">{r.ref}</td>
                <td className="px-4 py-2 text-right">{r.items}</td>
                <td className="px-4 py-2 text-right">{r.qty}</td>
                <td className="px-4 py-2 text-right">
                  ${r.subtotal.toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">${r.tax.toFixed(2)}</td>
                <td className="px-4 py-2 text-right">
                  ${r.freight.toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right font-medium">
                  ${r.total.toFixed(2)}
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
                  No purchases match your filters.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot className="bg-gray-50">
            <tr>
              <td colSpan="5" className="px-4 py-3 text-right font-medium">
                Totals:
              </td>
              <td className="px-4 py-3 text-right font-medium">{totals.qty}</td>
              <td className="px-4 py-3 text-right font-medium">
                ${totals.subtotal.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                ${totals.tax.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                ${totals.freight.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-right font-semibold">
                ${totals.total.toFixed(2)}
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
