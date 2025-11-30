import React, { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import ReportFilters from "../../../components/ReportFilters";
import ExportButtons from "../../../components/ExportButtons";
import { listSales } from "../api/saleService";

/* UI filter choices (kept from your seed) */
const channels = ["All", "POS", "Online", "Catering"];
const payments = ["All", "Cash", "Card", "Bank"];
const statuses = ["All", "Paid", "Partial", "Refunded", "Cancelled"];

export default function SalesReport() {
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

  // server data
  const [rows, setRows] = useState([]); // mapped rows for the table
  const [meta, setMeta] = useState(null); // server pagination meta (optional)
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  // fetch from API when filters/page change
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const resp = await listSales({
          q: filters.query,
          from: filters.from || undefined,
          to: filters.to || undefined,
          channel: filters.selectA,
          payment: filters.selectB,
          status: filters.selectC,
          page,
          perPage: pageSize,
          signal: ac.signal,
        });

        // Flexible response handling:
        // - preferred: { data: [...], meta: {...}, totals?: {...} }
        // - legacy:    [...plain sales...]
        const data = Array.isArray(resp) ? resp : resp?.data || [];
        const mapped = data.map(mapSaleToRow);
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
          setErr(e.message || "Failed to load sales");
      } finally {
        setLoading(false);
      }
    })();
    return () => ac.abort();
  }, [filters, page]);

  // If backend returns multiple pages, we show only current set.
  const filtered = rows;

  // Totals for current (server) page, or you can switch to resp.totals if your API returns it
  const totals = useMemo(() => {
    const t = { items: 0, qty: 0, gross: 0, discount: 0, tax: 0, net: 0 };
    filtered.forEach((r) => {
      t.items += r.items || 0;
      t.qty += r.qty || 0;
      t.gross += Number(r.gross || 0);
      t.discount += Number(r.discount || 0);
      t.tax += Number(r.tax || 0);
      t.net += Number(r.net || 0);
    });
    return t;
  }, [filtered]);

  // Export uses the current data set shown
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

      {/* Status line */}
      {loading && <div className="text-sm text-gray-500">Loading sales…</div>}
      {err && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {err}
        </div>
      )}

      {/* KPI cards (current page) */}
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
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-2">{r.date}</td>
                <td className="px-4 py-2">{r.id}</td>
                <td className="px-4 py-2">{r.customer}</td>
                <td className="px-4 py-2">{r.channel}</td>
                <td className="px-4 py-2 text-right">{r.items}</td>
                <td className="px-4 py-2 text-right">{r.qty}</td>
                <td className="px-4 py-2 text-right">
                  ${Number(r.gross).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">
                  ${Number(r.discount).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">
                  ${Number(r.tax).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right font-medium">
                  ${Number(r.net).toFixed(2)}
                </td>
                <td className="px-4 py-2">{r.payment}</td>
                <td className="px-4 py-2">{r.status}</td>
              </tr>
            ))}

            {filtered.length === 0 && !loading && !err && (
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

/* ---------- helpers ---------- */
/** Normalize various backend sale shapes into one row for the table */
function mapSaleToRow(s) {
  // items array can be nested in s.items or s.sale_items
  const itemsArr = Array.isArray(s.items)
    ? s.items
    : Array.isArray(s.sale_items)
    ? s.sale_items
    : [];
  const items = itemsArr.length;

  const qty =
    itemsArr.reduce((acc, it) => acc + Number(it.quantity || it.qty || 0), 0) ||
    Number(s.total_qty || 0);

  const grossFromItems = itemsArr.reduce(
    (acc, it) =>
      acc +
      Number(it.quantity || it.qty || 0) *
        Number(it.unit_price || it.price || 0),
    0
  );

  const gross = n(s.gross ?? s.gross_amount ?? grossFromItems);
  const net = n(s.total_amount ?? s.net ?? s.total ?? gross);
  const discount = n(s.discount ?? (gross ? gross - net : 0));
  const tax = n(s.tax ?? s.tax_amount ?? 0);

  return {
    id: s.code || s.so_no || `SO-${s.id}`,
    date: (s.sale_date || s.date || "").slice(0, 10),
    customer: s.customer?.name || s.customer_name || "-",
    channel: s.channel || "-", // your DB doesn't have this; keep for UI
    items,
    qty,
    gross,
    discount,
    tax,
    net,
    payment: s.payment_method || s.payment || "-",
    status: s.status || "Paid",
    notes: s.notes || "",
  };
}
function n(v) {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}
