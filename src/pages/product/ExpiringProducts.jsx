import React, { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "../../components/Breadcrumbs";
import Pagination from "../../components/Pagination";
import ReportFilters from "../../components/ReportFilters";
import ExportButtons from "../../components/ExportButtons";
import { X, Pencil, Trash2, CalendarDays, AlertTriangle } from "lucide-react";
// import { useToast } from "../../components/ToastProvider"; // optional

/* ----------------------- Sample data ----------------------- */
const seed = [
  {
    id: "B-10001",
    productId: "P-1003",
    sku: "ALM-CRS",
    name: "Almond Croissant",
    category: "Bakery",
    unit: "pcs",
    batchNo: "ALM-240801",
    mfgDate: "2025-08-12",
    expDate: "2025-08-17", // expires in 1 day (relative to Aug 16, 2025)
    qty: 35,
    location: "Front Display",
    notes: "AM bake",
  },
  {
    id: "B-10002",
    productId: "P-2001",
    sku: "MTP-200",
    name: "Matcha Powder 200g",
    category: "Tea",
    unit: "pack",
    batchNo: "MTP-250601",
    mfgDate: "2025-06-01",
    expDate: "2026-06-01",
    qty: 18,
    location: "Back Shelf A2",
    notes: "",
  },
  {
    id: "B-10003",
    productId: "P-1001",
    sku: "CRB-1KG",
    name: "Colombian Roast Beans 1kg",
    category: "Coffee",
    unit: "kg",
    batchNo: "CRB-250401",
    mfgDate: "2025-04-10",
    expDate: "2025-10-10",
    qty: 12,
    location: "Roastery rack",
    notes: "Sealed",
  },
  {
    id: "B-10004",
    productId: "P-3002",
    sku: "MUF-BLU",
    name: "Blueberry Muffin",
    category: "Bakery",
    unit: "pcs",
    batchNo: "MUF-250815",
    mfgDate: "2025-08-15",
    expDate: "2025-08-16", // expires today
    qty: 22,
    location: "Front Display",
    notes: "",
  },
  {
    id: "B-10005",
    productId: "P-1004",
    sku: "COLD-BREW",
    name: "Cold Brew (2L)",
    category: "Coffee",
    unit: "bottle",
    batchNo: "CB-250808",
    mfgDate: "2025-08-08",
    expDate: "2025-08-20",
    qty: 6,
    location: "Fridge 1",
    notes: "Rotate FIFO",
  },
];

/* ----------------------- Helpers ----------------------- */
const categories = ["All", ...Array.from(new Set(seed.map((r) => r.category)))];
const statusOptions = [
  "All",
  "Expiring Soon",
  "Expired",
  "OK",
  "Quarantined",
  "Discarded",
];
const withinOptions = [
  { label: "All", value: 0 },
  { label: "7 days", value: 7 },
  { label: "14 days", value: 14 },
  { label: "30 days", value: 30 },
  { label: "60 days", value: 60 },
  { label: "90 days", value: 90 },
];

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  const diff = (d - today) / (1000 * 60 * 60 * 24);
  return Math.floor(diff);
}

function deriveStatus(expDate, override) {
  if (override) return override; // Quarantined / Discarded manual states
  const days = daysUntil(expDate);
  if (days < 0) return "Expired";
  if (days <= 7) return "Expiring Soon";
  return "OK";
}

function fmt(n) {
  return (n ?? 0).toLocaleString();
}

/* ----------------------- Page ----------------------- */
export default function ExpiringProducts() {
  // const toast = useToast();
  const [rows, setRows] = useState(seed);
  const [selected, setSelected] = useState([]); // selected ids
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [filters, setFilters] = useState({
    from: "", // by expiry date
    to: "",
    query: "",
    selectA: "All", // category
    selectB: "All", // status
    within: 0, // 0 means all
  });

  const [editRow, setEditRow] = useState(null); // row for Edit Expiry modal
  const [discardRow, setDiscardRow] = useState(null); // row for write-off
  const [bulkActionOpen, setBulkActionOpen] = useState(false);

  // Enrich with derived fields
  const computed = useMemo(() => {
    return rows.map((r) => {
      const days = daysUntil(r.expDate);
      const status = deriveStatus(r.expDate, r.statusOverride);
      return { ...r, daysLeft: days, status };
    });
  }, [rows]);

  // Filter
  const filtered = useMemo(() => {
    const q = filters.query.toLowerCase().trim();
    return computed.filter((r) => {
      const matchesQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.sku.toLowerCase().includes(q) ||
        r.batchNo.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      const matchesCat =
        filters.selectA === "All" || r.category === filters.selectA;
      const matchesStatus =
        filters.selectB === "All" || r.status === filters.selectB;

      let matchesRange = true;
      if (filters.from)
        matchesRange = matchesRange && r.expDate >= filters.from;
      if (filters.to) matchesRange = matchesRange && r.expDate <= filters.to;

      let matchesWithin = true;
      if (filters.within > 0)
        matchesWithin = r.daysLeft >= 0 && r.daysLeft <= filters.within;

      return (
        matchesQ && matchesCat && matchesStatus && matchesRange && matchesWithin
      );
    });
  }, [computed, filters]);

  // Keep pagination in bounds
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, page, pageSize]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Totals (filtered)
  const totals = useMemo(() => {
    return {
      batches: filtered.length,
      qty: filtered.reduce((s, r) => s + (r.qty || 0), 0),
      expiringSoon: filtered.filter((r) => r.status === "Expiring Soon").length,
      expired: filtered.filter((r) => r.status === "Expired").length,
    };
  }, [filtered]);

  // Selection
  const allOnPageSelected =
    paged.length > 0 && paged.every((r) => selected.includes(r.id));
  function toggleSelect(id) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }
  function toggleSelectAllPage() {
    if (allOnPageSelected) {
      setSelected((prev) =>
        prev.filter((id) => !paged.some((r) => r.id === id))
      );
    } else {
      setSelected((prev) => [...new Set([...prev, ...paged.map((r) => r.id)])]);
    }
  }
  function clearSelection() {
    setSelected([]);
  }

  // Row actions
  function updateExpiry(id, newDate) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, expDate: newDate } : r))
    );
    setEditRow(null);
    // toast?.success?.("Expiry date updated");
  }

  function discardQuantity(id, qtyToDiscard) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextQty = Math.max(0, (r.qty || 0) - qtyToDiscard);
        return { ...r, qty: nextQty };
      })
    );
    setDiscardRow(null);
    // toast?.success?.("Quantity discarded (write-off recorded)");
  }

  function quarantine(id) {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, statusOverride: "Quarantined" } : r
      )
    );
    // toast?.info?.("Batch moved to quarantine");
  }

  function unquarantine(id) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, statusOverride: undefined } : r))
    );
    // toast?.info?.("Batch returned from quarantine");
  }

  // Bulk actions
  function bulkQuarantine() {
    if (selected.length === 0) return;
    setRows((prev) =>
      prev.map((r) =>
        selected.includes(r.id) ? { ...r, statusOverride: "Quarantined" } : r
      )
    );
    clearSelection();
    setBulkActionOpen(false);
    // toast?.info?.("Selected batches moved to quarantine");
  }

  function bulkDiscard() {
    if (selected.length === 0) return;
    setRows((prev) =>
      prev.map((r) =>
        selected.includes(r.id)
          ? { ...r, qty: 0, statusOverride: "Discarded" }
          : r
      )
    );
    clearSelection();
    setBulkActionOpen(false);
    // toast?.success?.("Selected batches discarded");
  }

  // Export CSV (current filtered rows)
  const exportRows = filtered.map((r) => ({
    BatchID: r.id,
    Product: r.name,
    SKU: r.sku,
    Category: r.category,
    BatchNo: r.batchNo,
    "MFG Date": r.mfgDate,
    "EXP Date": r.expDate,
    "Days Left": r.daysLeft,
    Status: r.status,
    Qty: r.qty,
    Unit: r.unit,
    Location: r.location,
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
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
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
                  {statusOptions.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  Expiring within
                </label>
                <select
                  className="border rounded-lg px-3 py-2"
                  value={filters.within}
                  onChange={(e) =>
                    setFilters({ ...filters, within: Number(e.target.value) })
                  }
                >
                  {withinOptions.map((w) => (
                    <option key={w.label} value={w.value}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          }
        />

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Expiring Products</h2>
          <div className="flex items-center gap-2">
            {selected.length > 0 && (
              <>
                <button
                  className="px-3 py-2 rounded-lg border"
                  onClick={() => setBulkActionOpen(true)}
                >
                  Bulk Actions ({selected.length})
                </button>
              </>
            )}
            <ExportButtons rows={exportRows} filename="expiring-products.csv" />
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Batches" value={fmt(totals.batches)} />
        <KPI label="Qty (filtered)" value={fmt(totals.qty)} />
        <KPI
          label="Expiring Soon"
          value={fmt(totals.expiringSoon)}
          tone="warn"
        />
        <KPI label="Expired" value={fmt(totals.expired)} tone="danger" />
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="text-gray-500">
            <tr className="border-b">
              <th className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={allOnPageSelected}
                  onChange={toggleSelectAllPage}
                />
              </th>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Batch</th>
              <th className="px-4 py-3 text-left">MFG</th>
              <th className="px-4 py-3 text-left">EXP</th>
              <th className="px-4 py-3 text-right">Days Left</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-left">Unit</th>
              <th className="px-4 py-3 text-left">Location</th>
              <th className="px-4 py-3 text-right w-40">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {paged.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-2">
                  <input
                    type="checkbox"
                    checked={selected.includes(r.id)}
                    onChange={() => toggleSelect(r.id)}
                  />
                </td>
                <td className="px-4 py-2">
                  <div className="font-medium">{r.name}</div>
                  <div className="text-xs text-gray-500">
                    {r.sku} · {r.category}
                  </div>
                </td>
                <td className="px-4 py-2">{r.batchNo}</td>
                <td className="px-4 py-2">{r.mfgDate}</td>
                <td className="px-4 py-2">{r.expDate}</td>
                <td className="px-4 py-2 text-right">{r.daysLeft}</td>
                <td className="px-4 py-2">
                  <StatusPill status={r.status} />
                </td>
                <td className="px-4 py-2 text-right">{fmt(r.qty)}</td>
                <td className="px-4 py-2">{r.unit}</td>
                <td className="px-4 py-2">{r.location}</td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-2">
                    <button
                      className="p-2 rounded-md border hover:bg-gray-50"
                      title="Edit expiry"
                      onClick={() => setEditRow(r)}
                    >
                      <CalendarDays className="h-4 w-4" />
                    </button>
                    <button
                      className="p-2 rounded-md border hover:bg-gray-50"
                      title="Quarantine"
                      onClick={() =>
                        r.status === "Quarantined"
                          ? unquarantine(r.id)
                          : quarantine(r.id)
                      }
                    >
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                    </button>
                    <button
                      className="p-2 rounded-md border text-red-600 hover:bg-red-50"
                      title="Discard / Write-off"
                      onClick={() => setDiscardRow(r)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {paged.length === 0 && (
              <tr>
                <td
                  colSpan="11"
                  className="px-4 py-12 text-center text-gray-500"
                >
                  No batches match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        total={filtered.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Edit Expiry Modal */}
      {!!editRow && (
        <Modal
          title={`Edit Expiry — ${editRow.name}`}
          onClose={() => setEditRow(null)}
        >
          <EditExpiryForm
            initial={editRow}
            onCancel={() => setEditRow(null)}
            onSave={(date) => updateExpiry(editRow.id, date)}
          />
        </Modal>
      )}

      {/* Discard / Write-off modal */}
      {!!discardRow && (
        <Modal
          title={`Discard — ${discardRow.name}`}
          onClose={() => setDiscardRow(null)}
        >
          <DiscardForm
            initial={discardRow}
            onCancel={() => setDiscardRow(null)}
            onSave={(qty) => discardQuantity(discardRow.id, qty)}
          />
        </Modal>
      )}

      {/* Bulk actions */}
      {bulkActionOpen && (
        <Modal title="Bulk actions" onClose={() => setBulkActionOpen(false)}>
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Selected batches: <b>{selected.length}</b>
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                className="px-3 py-2 rounded-lg border"
                onClick={bulkQuarantine}
              >
                Move to Quarantine
              </button>
              <button
                className="px-3 py-2 rounded-lg border text-red-600"
                onClick={bulkDiscard}
              >
                Discard (qty → 0)
              </button>
            </div>
            <div className="flex justify-end">
              <button
                className="px-3 py-2 rounded-lg border"
                onClick={() => setBulkActionOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ----------------------- Bits ----------------------- */
function KPI({ label, value, tone }) {
  const toneCls =
    tone === "danger"
      ? "bg-red-50 text-red-700 border-red-200"
      : tone === "warn"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-white text-gray-900 border-gray-200";
  return (
    <div className={`border rounded-xl p-3 ${toneCls}`}>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    Expired: "bg-red-100 text-red-700",
    "Expiring Soon": "bg-amber-100 text-amber-700",
    OK: "bg-green-100 text-green-700",
    Quarantined: "bg-purple-100 text-purple-700",
    Discarded: "bg-gray-200 text-gray-700",
  };
  const cls = map[status] || "bg-gray-200 text-gray-700";
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-xl rounded-2xl shadow-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function EditExpiryForm({ initial, onCancel, onSave }) {
  const [exp, setExp] = useState(initial.expDate);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!exp) return;
        onSave(exp);
      }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium mb-1">
          New expiry date
        </label>
        <input
          type="date"
          value={exp}
          onChange={(e) => setExp(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-2 rounded-lg border"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-3 py-2 rounded-lg bg-indigo-600 text-white"
        >
          Save
        </button>
      </div>
    </form>
  );
}

function DiscardForm({ initial, onCancel, onSave }) {
  const [qty, setQty] = useState(0);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const n = Number(qty) || 0;
        if (n <= 0) return;
        if (n > initial.qty) return; // optional: avoid negative
        onSave(n);
      }}
      className="space-y-4"
    >
      <div className="text-sm text-gray-600">
        Available qty: <b>{initial.qty}</b> {initial.unit}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">
          Discard quantity
        </label>
        <input
          type="number"
          step="1"
          min="1"
          max={initial.qty}
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
          placeholder="e.g., 5"
        />
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-2 rounded-lg border"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-3 py-2 rounded-lg bg-red-600 text-white"
        >
          Discard
        </button>
      </div>
    </form>
  );
}
