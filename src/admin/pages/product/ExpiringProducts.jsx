import React, { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import ReportFilters from "../../../components/ReportFilters";
import ExportButtons from "../../../components/ExportButtons";
import { X, Trash2, CalendarDays, AlertTriangle } from "lucide-react";
import {
  listBatches as listExpiringProducts,
  updateBatchExpiry as updateProductExpiry,
  discardBatchQty as discardProduct,
  setBatchStatus as setProductStatus,
} from "../api/batchService";
import { listCategories } from "../api/categoryService";

/* ----------------------- Helpers ----------------------- */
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
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  const diff = (d - today) / (1000 * 60 * 60 * 24);
  return Math.floor(diff);
}

function deriveStatus(expDate, override) {
  if (override) return override;
  const days = daysUntil(expDate);
  if (days === null) return "OK";
  if (days < 0) return "Expired";
  if (days <= 7) return "Expiring Soon";
  return "OK";
}

function fmt(n) {
  return (n ?? 0).toLocaleString();
}

/* ----------------------- Page ----------------------- */
export default function ExpiringProducts() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState([{ id: "All", name: "All" }]);
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [filters, setFilters] = useState({
    query: "",
    selectA: "All",
    selectB: "All",
    within: 0,
  });

  const [editRow, setEditRow] = useState(null);
  const [bulkActionOpen, setBulkActionOpen] = useState(false);

  /* 🔹 Load category options */
  useEffect(() => {
    const abort = new AbortController();
    (async () => {
      try {
        const res = await listCategories({
          q: "",
          page: 1,
          perPage: 1000,
          signal: abort.signal,
        });
        const opts = (res.data || []).map((c) => ({
          id: String(c.id),
          name: c.name,
        }));
        setCategories([{ id: "All", name: "All" }, ...opts]);
      } catch {}
    })();
    return () => abort.abort();
  }, []);

  /* 🔹 Fetch expiring products */
  useEffect(() => {
    const abort = new AbortController();
    (async () => {
      try {
        setLoading(true);
        const res = await listExpiringProducts({
          q: filters.query,
          category: filters.selectA !== "All" ? filters.selectA : "Clothing",
          status: filters.selectB !== "All" ? filters.selectB : undefined,
          within: filters.within || 0,
          page,
          perPage: pageSize,
          signal: abort.signal,
        });

        const data = (res.data || []).map((p) => ({
          ...p,
          daysLeft:
            typeof p.days_left === "number"
              ? p.days_left
              : daysUntil(p.exp_date),
          status: p.status || deriveStatus(p.exp_date, p.statusOverride),
        }));

        setRows(data);
        setTotal(res.meta?.total ?? data.length);
      } catch (err) {
        console.error("❌ Failed to load expiring products:", err);
      } finally {
        setLoading(false);
      }
    })();
    return () => abort.abort();
  }, [filters.query, filters.selectA, filters.selectB, filters.within, page]);

  /* 🔹 Bulk actions */
  async function bulkDiscard() {
    if (selected.length === 0) return;
    await Promise.all(selected.map((id) => discardProduct(id, 0)));
    setRows((prev) =>
      prev.map((p) =>
        selected.includes(p.id) ? { ...p, status: "Discarded" } : p
      )
    );
    setSelected([]);
    setBulkActionOpen(false);
  }

  /* 🔹 Update expiry date */
  async function updateExpiry(id, newDate) {
    await updateProductExpiry(id, newDate);
    setRows((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              exp_date: newDate,
              daysLeft: daysUntil(newDate),
              status: deriveStatus(newDate),
            }
          : p
      )
    );
    setEditRow(null);
  }

  /* 🔹 Change status */
  async function quarantine(id) {
    await setProductStatus(id, "Quarantined");
    setRows((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "Quarantined" } : p))
    );
  }
  async function unquarantine(id) {
    await setProductStatus(id, null);
    setRows((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: deriveStatus(p.exp_date) } : p
      )
    );
  }

  /* 🔹 Export */
  const exportRows = rows.map((r) => ({
    ProductID: r.id,
    Name: r.name,
    Category: r.category,
    Size: r.size,
    Type: r.type,
    Color: r.color,
    "Exp. Date": r.exp_date,
    "Days Left": r.daysLeft,
    Status: r.status,
    Price: r.price,
  }));

  return (
    <div className="space-y-4">
      <Breadcrumbs />

      {/* Header */}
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
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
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
          <h2 className="text-lg font-semibold">Expiring Clothing Products</h2>
          <div className="flex items-center gap-2">
            {selected.length > 0 && (
              <button
                className="px-3 py-2 rounded-lg border"
                onClick={() => setBulkActionOpen(true)}
              >
                Bulk Actions ({selected.length})
              </button>
            )}
            <ExportButtons rows={exportRows} filename="expiring-clothing.csv" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="text-gray-500">
            <tr className="border-b">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Size</th>
              <th className="px-4 py-3 text-left">Color</th>
              <th className="px-4 py-3 text-left">Exp. Date</th>
              <th className="px-4 py-3 text-right">Days Left</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Price ($)</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && (
              <tr>
                <td colSpan="9" className="text-center py-8 text-gray-500">
                  Loading…
                </td>
              </tr>
            )}

            {!loading &&
              rows.map((p, i) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{i + 1}</td>
                  <td className="px-4 py-2 font-medium">{p.name}</td>
                  <td className="px-4 py-2">{p.size}</td>
                  <td className="px-4 py-2">{p.color}</td>
                  <td className="px-4 py-2">{p.exp_date || "-"}</td>
                  <td className="px-4 py-2 text-right">{p.daysLeft ?? "-"}</td>
                  <td className="px-4 py-2">
                    <StatusPill status={p.status} />
                  </td>
                  <td className="px-4 py-2 text-right">
                    ${Number(p.price ?? 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="p-2 rounded-md border hover:bg-gray-50"
                        title="Edit expiry"
                        onClick={() => setEditRow(p)}
                      >
                        <CalendarDays className="h-4 w-4" />
                      </button>
                      <button
                        className="p-2 rounded-md border hover:bg-gray-50"
                        title="Quarantine / Unquarantine"
                        onClick={() =>
                          p.status === "Quarantined"
                            ? unquarantine(p.id)
                            : quarantine(p.id)
                        }
                      >
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                      </button>
                      <button
                        className="p-2 rounded-md border text-red-600 hover:bg-red-50"
                        title="Discard"
                        onClick={() => discardProduct(p.id, 0)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan="9" className="text-center py-10 text-gray-500">
                  No expiring clothing products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        total={total}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Modal for editing expiry */}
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
    </div>
  );
}

/* ----------------------- Sub Components ----------------------- */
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
  const [exp, setExp] = useState(initial.exp_date || "");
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
