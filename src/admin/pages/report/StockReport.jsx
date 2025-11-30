// src/pages/reports/StockReport.jsx
import React, { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import ReportFilters from "../../../components/ReportFilters";
import ExportButtons from "../../../components/ExportButtons";
import { listStockSummary } from "../api/stockService";

const stockStates = ["All", "Below Reorder", "Normal"];

export default function StockReport() {
  const [rows, setRows] = useState([]); // server rows
  const [meta, setMeta] = useState(null); // pagination from server (optional)
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [filters, setFilters] = useState({
    from: "", // YYYY-MM-DD
    to: "", // YYYY-MM-DD
    query: "",
    selectA: "All", // Category name (or "All")
    selectB: "All", // Stock state
  });

  // fetch stock summary
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const resp = await listStockSummary({
          from: filters.from || undefined,
          to: filters.to || undefined,
          q: filters.query || undefined,
          category: filters.selectA !== "All" ? filters.selectA : undefined,
          page,
          perPage: pageSize,
          signal: ac.signal,
        });
        const data = Array.isArray(resp) ? resp : resp?.data || [];
        setRows(data);
        setMeta(
          resp?.meta || {
            current_page: page,
            per_page: pageSize,
            total: data.length,
          }
        );
      } catch (e) {
        if (e?.name !== "AbortError")
          setErr(e.message || "Failed to load stock");
      } finally {
        setLoading(false);
      }
    })();
    return () => ac.abort();
  }, [filters.from, filters.to, filters.query, filters.selectA, page]);

  // derive categories from the data for the Category dropdown
  const categoryList = useMemo(() => {
    const cats = Array.from(
      new Set((rows || []).map((r) => r.category).filter(Boolean))
    );
    return ["All", ...cats];
  }, [rows]);

  // add client-side state (Below Reorder / Normal)
  const withState = useMemo(() => {
    return rows.map((r) => {
      const state =
        (r.closingQty ?? 0) <= (r.reorderLevel ?? 0)
          ? "Below Reorder"
          : "Normal";
      return { ...r, state };
    });
  }, [rows]);

  // extra client filtering: stock state
  const filtered = useMemo(() => {
    return withState.filter((r) =>
      filters.selectB === "All" ? true : r.state === filters.selectB
    );
  }, [withState, filters.selectB]);

  // page in range
  useEffect(() => {
    const totalPages = Math.max(
      1,
      Math.ceil((meta?.total ?? filtered.length) / (meta?.per_page ?? pageSize))
    );
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, meta?.total, meta?.per_page, page]);

  const paged = filtered; // server already paginates; keep as-is

  // totals for current page (or use server-wide totals if you add them)
  const totals = useMemo(() => {
    const t = {
      openingQty: 0,
      purchasedQty: 0,
      soldQty: 0,
      adjustedQty: 0,
      closingQty: 0,
      valuation: 0,
    };
    paged.forEach((r) => {
      t.openingQty += Number(r.openingQty || 0);
      t.purchasedQty += Number(r.purchasedQty || 0);
      t.soldQty += Number(r.soldQty || 0);
      t.adjustedQty += Number(r.adjustedQty || 0);
      t.closingQty += Number(r.closingQty || 0);
      t.valuation += Number(r.valuation || 0);
    });
    return t;
  }, [paged]);

  // export current filtered set
  const exportRows = filtered.map((r) => ({
    ID: r.productId,
    SKU: r.sku,
    Name: r.name,
    Category: r.category,
    Unit: r.unit,
    "Unit Cost": Number(r.unitCost || 0),
    "Opening Qty": Number(r.openingQty || 0),
    Purchases: Number(r.purchasedQty || 0),
    Sales: Number(r.soldQty || 0),
    Adjustments: Number(r.adjustedQty || 0),
    "Closing Qty": Number(r.closingQty || 0),
    Valuation: Number(r.valuation || 0),
    "Reorder Level": Number(r.reorderLevel || 0),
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
            setPage(1);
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

      {loading && <div className="text-sm text-gray-500">Loading stock…</div>}
      {err && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {err}
        </div>
      )}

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
              <tr key={r.productId} className="hover:bg-gray-50">
                <td className="px-4 py-2">{r.name}</td>
                <td className="px-4 py-2">{r.sku}</td>
                <td className="px-4 py-2">{r.category}</td>
                <td className="px-4 py-2">{r.unit}</td>
                <td className="px-4 py-2 text-right">
                  ${Number(r.unitCost || 0).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">{r.openingQty ?? 0}</td>
                <td className="px-4 py-2 text-right">{r.purchasedQty ?? 0}</td>
                <td className="px-4 py-2 text-right">{r.soldQty ?? 0}</td>
                <td className="px-4 py-2 text-right">{r.adjustedQty ?? 0}</td>
                <td className="px-4 py-2 text-right font-medium">
                  {r.closingQty ?? 0}
                </td>
                <td className="px-4 py-2 text-right font-medium">
                  ${Number(r.valuation || 0).toFixed(2)}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      (r.closingQty ?? 0) <= (r.reorderLevel ?? 0)
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {(r.closingQty ?? 0) <= (r.reorderLevel ?? 0)
                      ? "Below Reorder"
                      : "Normal"}
                  </span>
                </td>
              </tr>
            ))}

            {paged.length === 0 && !loading && !err && (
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
        page={meta?.current_page || page}
        total={meta?.total ?? filtered.length}
        pageSize={meta?.per_page || pageSize}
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
