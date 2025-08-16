// src/pages/reports/StockReport.jsx
import React, { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "../../components/Breadcrumbs";
import Pagination from "../../components/Pagination";
import ReportFilters from "../../components/ReportFilters";
import ExportButtons from "../../components/ExportButtons";

// Sample stock snapshot + movements (per product for the period)
const seed = [
  {
    id: "P-1001",
    sku: "CRB-1KG",
    name: "Colombian Roast Beans 1kg",
    category: "Coffee",
    unit: "kg",
    unitCost: 12.5,
    openingQty: 10, // opening stock at period start
    purchasedQty: 30, // purchases during period
    soldQty: 28, // sales during period
    adjustedQty: 0, // +/- adjustments during period
    reorderLevel: 8,
  },
  {
    id: "P-1002",
    sku: "MTP-200",
    name: "Matcha Powder 200g",
    category: "Tea",
    unit: "pack",
    unitCost: 6.2,
    openingQty: 20,
    purchasedQty: 12,
    soldQty: 15,
    adjustedQty: -2,
    reorderLevel: 10,
  },
  {
    id: "P-1003",
    sku: "ALM-CRS",
    name: "Almond Croissant",
    category: "Bakery",
    unit: "pcs",
    unitCost: 1.1,
    openingQty: 40,
    purchasedQty: 60,
    soldQty: 85,
    adjustedQty: -3,
    reorderLevel: 15,
  },
  {
    id: "P-1004",
    sku: "MUG-001",
    name: "Cafe Branded Mug",
    category: "Merch",
    unit: "pcs",
    unitCost: 4.5,
    openingQty: 12,
    purchasedQty: 0,
    soldQty: 5,
    adjustedQty: 0,
    reorderLevel: 5,
  },
];

// derive categories from data (plus "All")
const categoryList = [
  "All",
  ...Array.from(new Set(seed.map((r) => r.category))),
];
const stockStates = ["All", "Below Reorder", "Normal"];

export default function StockReport() {
  const [rows] = useState(seed);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [filters, setFilters] = useState({
    from: "", // kept for UI consistency with other reports (not applied in this static example)
    to: "", // ^
    query: "",
    selectA: "All", // Category
    selectB: "All", // Stock state (Below Reorder / Normal)
  });

  // Compute derived fields per row (closing qty, valuation, state)
  const computed = useMemo(() => {
    return rows.map((r) => {
      const closingQty =
        r.openingQty + r.purchasedQty - r.soldQty + r.adjustedQty;
      const valuation = closingQty * r.unitCost;
      const state = closingQty <= r.reorderLevel ? "Below Reorder" : "Normal";
      return { ...r, closingQty, valuation, state };
    });
  }, [rows]);

  // Filter
  const filtered = useMemo(() => {
    const q = filters.query.toLowerCase();
    return computed.filter((r) => {
      const matchesQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.sku.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      const matchesCat =
        filters.selectA === "All" || r.category === filters.selectA;
      const matchesState =
        filters.selectB === "All" || r.state === filters.selectB;
      // Note: from/to date are not applied in this static snapshot;
      // if you track movements by date, compute opening/closing within date range before this filter.
      return matchesQ && matchesCat && matchesState;
    });
  }, [computed, filters]);

  // Keep page in range when filters change
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, page, pageSize]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Totals (over filtered set)
  const totals = useMemo(() => {
    const t = {
      openingQty: 0,
      purchasedQty: 0,
      soldQty: 0,
      adjustedQty: 0,
      closingQty: 0,
      valuation: 0,
    };
    filtered.forEach((r) => {
      t.openingQty += r.openingQty;
      t.purchasedQty += r.purchasedQty;
      t.soldQty += r.soldQty;
      t.adjustedQty += r.adjustedQty;
      t.closingQty += r.closingQty;
      t.valuation += r.valuation;
    });
    return t;
  }, [filtered]);

  // CSV export rows
  const exportRows = filtered.map((r) => ({
    ID: r.id,
    SKU: r.sku,
    Name: r.name,
    Category: r.category,
    Unit: r.unit,
    "Unit Cost": r.unitCost,
    "Opening Qty": r.openingQty,
    Purchases: r.purchasedQty,
    Sales: r.soldQty,
    Adjustments: r.adjustedQty,
    "Closing Qty": r.closingQty,
    Valuation: r.valuation,
    "Reorder Level": r.reorderLevel,
    State: r.state,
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
            setPage(1); // reset page on filter change
          }}
          extra={
            <div className="flex gap-2">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Category
                </label>
                <select
                  className="border rounded-lg px-3 py-2"
                  value={filters.selectA}
                  onChange={(e) =>
                    setFilters({ ...filters, selectA: e.target.value })
                  }
                >
                  {categoryList.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Stock State
                </label>
                <select
                  className="border rounded-lg px-3 py-2"
                  value={filters.selectB}
                  onChange={(e) =>
                    setFilters({ ...filters, selectB: e.target.value })
                  }
                >
                  {stockStates.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          }
        />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Stock Report</h2>
          <ExportButtons rows={exportRows} filename="stock-report.csv" />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <KPI label="SKUs" value={filtered.length} />
        <KPI label="Opening Qty" value={totals.openingQty} />
        <KPI label="Closing Qty" value={totals.closingQty} />
        <KPI label="Purchases" value={totals.purchasedQty} />
        <KPI label="Valuation" value={"$" + totals.valuation.toFixed(2)} />
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="text-white bg-[#3e07d5]">
            <tr className="border-b">
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">SKU</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Unit</th>
              <th className="px-4 py-3 text-right">Unit Cost</th>
              <th className="px-4 py-3 text-right">Opening</th>
              <th className="px-4 py-3 text-right">Purchases</th>
              <th className="px-4 py-3 text-right">Sales</th>
              <th className="px-4 py-3 text-right">Adjust</th>
              <th className="px-4 py-3 text-right">Closing</th>
              <th className="px-4 py-3 text-right">Valuation</th>
              <th className="px-4 py-3 text-left">State</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {paged.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-2">{r.name}</td>
                <td className="px-4 py-2">{r.sku}</td>
                <td className="px-4 py-2">{r.category}</td>
                <td className="px-4 py-2">{r.unit}</td>
                <td className="px-4 py-2 text-right">
                  ${r.unitCost.toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">{r.openingQty}</td>
                <td className="px-4 py-2 text-right">{r.purchasedQty}</td>
                <td className="px-4 py-2 text-right">{r.soldQty}</td>
                <td className="px-4 py-2 text-right">{r.adjustedQty}</td>
                <td className="px-4 py-2 text-right font-medium">
                  {r.closingQty}
                </td>
                <td className="px-4 py-2 text-right font-medium">
                  ${r.valuation.toFixed(2)}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      r.state === "Below Reorder"
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {r.state}
                  </span>
                </td>
              </tr>
            ))}

            {paged.length === 0 && (
              <tr>
                <td
                  colSpan="12"
                  className="px-4 py-10 text-center text-gray-500"
                >
                  No products match your filters.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot className="bg-gray-50">
            <tr>
              <td colSpan="5" className="px-4 py-3 text-right font-medium">
                Totals:
              </td>
              <td className="px-4 py-3 text-right font-medium">
                {totals.openingQty}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                {totals.purchasedQty}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                {totals.soldQty}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                {totals.adjustedQty}
              </td>
              <td className="px-4 py-3 text-right font-semibold">
                {totals.closingQty}
              </td>
              <td className="px-4 py-3 text-right font-semibold">
                ${totals.valuation.toFixed(2)}
              </td>
              <td />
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
