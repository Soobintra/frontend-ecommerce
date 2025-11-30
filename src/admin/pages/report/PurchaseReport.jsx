import React, { useMemo, useState, useEffect } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import ReportFilters from "../../../components/ReportFilters";
import ExportButtons from "../../../components/ExportButtons";
import { listSupplies } from "../api/supplyService";

const payments = ["All", "Cash", "Card", "Bank"];
const statuses = ["All", "Pending", "Received", "Cancelled"];

export default function PurchaseReport() {
  const [rows, setRows] = useState([]); // mapped supplies
  const [meta, setMeta] = useState(null); // server pagination (optional)
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const [filters, setFilters] = useState({
    from: "",
    to: "",
    query: "",
    selectA: "All", // payment
    selectB: "All", // status
  });

  // Fetch supplies from server when filters/page change
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const resp = await listSupplies({
          q: filters.query,
          from: filters.from || undefined,
          to: filters.to || undefined,
          payment: filters.selectA !== "All" ? filters.selectA : undefined,
          status: filters.selectB !== "All" ? filters.selectB : undefined,
          page,
          perPage: pageSize,
          signal: ac.signal,
        });

        // Accept both {data, meta} or a plain array
        const data = Array.isArray(resp) ? resp : resp?.data || [];
        const mapped = data.map(mapSupplyToRow);
        setRows(mapped);
        setMeta(
          resp?.meta || {
            total: mapped.length,
            per_page: pageSize,
            current_page: page,
          }
        );
      } catch (e) {
        if (e?.name !== "AbortError")
          setErr(e.message || "Failed to load purchases");
      } finally {
        setLoading(false);
      }
    })();
    return () => ac.abort();
  }, [filters, page]);

  // Summaries over current page
  const totals = useMemo(() => {
    const t = { subtotal: 0, tax: 0, freight: 0, total: 0, qty: 0, items: 0 };
    rows.forEach((r) => {
      t.subtotal += Number(r.subtotal || 0);
      t.tax += Number(r.tax || 0);
      t.freight += Number(r.freight || 0);
      t.total += Number(r.total || 0);
      t.qty += Number(r.qty || 0);
      t.items += Number(r.items || 0);
    });
    return t;
  }, [rows]);

  // CSV export uses current table set
  const exportRows = rows.map((r) => ({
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
          onChange={(next) => {
            setFilters(next);
            setPage(1); // reset page when filters change
          }}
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

      {/* Status line */}
      {loading && (
        <div className="text-sm text-gray-500">Loading purchases…</div>
      )}
      {err && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {err}
        </div>
      )}

      {/* KPI cards (current page) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <KPI label="Orders" value={rows.length} />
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
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-2">{r.date}</td>
                <td className="px-4 py-2">{r.id}</td>
                <td className="px-4 py-2">{r.supplier}</td>
                <td className="px-4 py-2">{r.ref}</td>
                <td className="px-4 py-2 text-right">{r.items}</td>
                <td className="px-4 py-2 text-right">{r.qty}</td>
                <td className="px-4 py-2 text-right">
                  ${Number(r.subtotal).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">
                  ${Number(r.tax).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">
                  ${Number(r.freight).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right font-medium">
                  ${Number(r.total).toFixed(2)}
                </td>
                <td className="px-4 py-2">{r.payment}</td>
                <td className="px-4 py-2">{r.status}</td>
              </tr>
            ))}

            {rows.length === 0 && !loading && !err && (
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
        page={meta?.current_page || page}
        total={meta?.total ?? rows.length}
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

/* ------------ mapping helper ------------ */
function mapSupplyToRow(s) {
  const itemsArr = Array.isArray(s.items)
    ? s.items
    : Array.isArray(s.supply_items)
    ? s.supply_items
    : [];

  const items = itemsArr.length;
  const qty = itemsArr.reduce(
    (acc, it) => acc + Number(it.supply_quantity ?? it.quantity ?? 0),
    0
  );
  const subtotalFromItems = itemsArr.reduce(
    (acc, it) =>
      acc +
      Number(it.supply_quantity ?? it.quantity ?? 0) *
        Number(it.unit_price ?? 0),
    0
  );

  const subtotal = n(s.subtotal ?? subtotalFromItems);
  const tax = n(s.tax ?? 0);
  const freight = n(s.freight ?? 0);
  const total = n(s.total ?? subtotal + tax + freight);

  return {
    id: s.invoice_id || `PO-${s.id}`,
    date: (s.invoice_date || s.date || s.created_at || "").slice(0, 10),
    supplier: s.supplier?.name || s.supplier_name || "-",
    ref: s.invoice_id || s.reference || "-",
    items,
    qty,
    subtotal,
    tax,
    freight,
    total,
    payment: s.payment_method || "-",
    status: s.status || "Received",
    notes: s.notes || "",
  };
}
function n(v) {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}
