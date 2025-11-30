import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../../components/ToastProvider";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import {
  listSupplyItems,
  createSupplyItem,
  updateSupplyItem,
  deleteSupplyItem,
} from "../api/supplyItemService";

/* Helpers */
const dateOnly = (s) => (s ? String(s).slice(0, 10) : "-");
const money = (n) => Number(n || 0).toFixed(2);

export default function SupplyItems() {
  const toast = useToast();
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [filters, setFilters] = useState({ supply_id: "", product_id: "" });

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const token = useMemo(
    () => localStorage.getItem("access_token") || localStorage.getItem("token"),
    []
  );

  /* ---------------------------
     Fetch Supply Items
  ---------------------------- */
  const fetchItems = async (signal) => {
    try {
      setLoading(true);
      const res = await listSupplyItems({
        q: query,
        page,
        perPage,
        supply_id: filters.supply_id || undefined,
        product_id: filters.product_id || undefined,
        signal,
      });

      setRows(res.data || []);
      setTotal(res.meta?.total ?? res.data?.length ?? 0);
    } catch (e) {
      if (e.name === "AbortError") return;
      console.error("❌ Load failed:", e);
      if (e.status === 401) {
        toast.error("Session expired. Please sign in again.");
        navigate("/auth/sign-in");
        return;
      }
      toast.error(e.message || "Failed to load supply items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return navigate("/auth/sign-in");
    const ac = new AbortController();
    fetchItems(ac.signal);
    return () => ac.abort();
  }, [token, query, page, perPage, filters]);

  /* ---------------------------
     CRUD Handlers
  ---------------------------- */
  async function onCreate(payload) {
    try {
      const created = await createSupplyItem(payload);
      toast.success("Item created successfully");
      setCreateOpen(false);
      if (page !== 1) setPage(1);
      else {
        setRows((prev) => [created, ...prev].slice(0, perPage));
        setTotal((t) => t + 1);
      }
    } catch (e) {
      handleError(e, "Failed to create item");
    }
  }

  async function onUpdate(id, payload) {
    try {
      const updated = await updateSupplyItem(id, payload);
      setEditOpen(false);
      setEditing(null);
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
      toast.success("Item updated successfully");
    } catch (e) {
      handleError(e, "Failed to update item");
    }
  }

  async function onDelete(id) {
    try {
      await deleteSupplyItem(id);
      toast.success("Item deleted successfully");
      setRows((prev) => prev.filter((r) => r.id !== id));
      setConfirmId(null);
      setTotal((t) => Math.max(0, t - 1));
      if (rows.length === 1 && page > 1) setPage((p) => p - 1);
    } catch (e) {
      handleError(e, "Failed to delete item");
    }
  }

  function handleError(e, fallbackMsg) {
    console.error(e);
    if (e.status === 401) {
      toast.error("Unauthenticated. Please sign in again.");
      navigate("/auth/sign-in");
      return;
    }
    toast.error(e.message || fallbackMsg);
  }

  /* ---------------------------
     Render UI
  ---------------------------- */
  return (
    <div className="space-y-4">
      <Breadcrumbs />

      <div className="rounded-2xl border bg-white p-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Supply Items</h2>
          <div className="flex flex-wrap gap-2 items-center">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search product/sku/invoice…"
              className="border rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="number"
              min="1"
              value={filters.supply_id}
              onChange={(e) => {
                setFilters({ ...filters, supply_id: e.target.value });
                setPage(1);
              }}
              placeholder="Supply ID"
              className="border rounded-lg px-3 py-2 text-sm w-32"
            />
            <input
              type="number"
              min="1"
              value={filters.product_id}
              onChange={(e) => {
                setFilters({ ...filters, product_id: e.target.value });
                setPage(1);
              }}
              placeholder="Product ID"
              className="border rounded-lg px-3 py-2 text-sm w-32"
            />
            <button
              onClick={() => setCreateOpen(true)}
              className="rounded-lg bg-indigo-600 text-white px-3 py-2 text-sm hover:bg-indigo-700"
            >
              + Add Item
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto mt-4 border rounded-xl">
          <table className="min-w-full text-sm">
            <thead className="text-white bg-[#3e07d5]">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-left">Supply</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Unit Price</th>
                <th className="px-4 py-3 text-right">Line Total</th>
                <th className="px-4 py-3 text-left">Expire</th>
                <th className="px-4 py-3 text-right w-36">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    Loading…
                  </td>
                </tr>
              ) : rows.length > 0 ? (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{r.id}</td>
                    <td className="px-4 py-3">
                      {r.product?.name || `#${r.product_id}`}
                      {r.product?.sku && (
                        <span className="text-xs text-gray-500">
                          {" "}
                          . {r.product.sku}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {r.supply?.invoice_id || `#${r.supply_id}`}
                      {r.supply?.supplier?.name && (
                        <span className="text-xs text-gray-500">
                          {" "}
                          . {r.supply.supplier.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.supply_quantity}
                    </td>
                    <td className="px-4 py-3 text-right">
                      ${money(r.unit_price)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      ${money(r.line_total)}
                    </td>
                    <td className="px-4 py-3">{dateOnly(r.expire_date)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditing(r);
                            setEditOpen(true);
                          }}
                          className="px-2 py-1 rounded border text-sm hover:bg-gray-50"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmId(r.id)}
                          className="px-2 py-1 rounded border text-red-600 text-sm hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    No items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4">
          <Pagination
            page={page}
            total={total}
            pageSize={perPage}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Create Modal */}
      {createOpen && (
        <Modal title="Add Supply Item" onClose={() => setCreateOpen(false)}>
          <SupplyItemForm
            onCancel={() => setCreateOpen(false)}
            onSave={(payload) => onCreate(payload)}
          />
        </Modal>
      )}

      {/* Edit Modal */}
      {editOpen && editing && (
        <Modal
          title={`Edit Item #${editing.id}`}
          onClose={() => {
            setEditOpen(false);
            setEditing(null);
          }}
        >
          <SupplyItemForm
            initial={editing}
            onCancel={() => {
              setEditOpen(false);
              setEditing(null);
            }}
            onSave={(payload) => onUpdate(editing.id, payload)}
          />
        </Modal>
      )}

      {/* Delete Modal */}
      {confirmId && (
        <Modal title="Delete item?" onClose={() => setConfirmId(null)}>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              This will permanently remove the item.
            </p>
            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-2 rounded border"
                onClick={() => setConfirmId(null)}
              >
                Cancel
              </button>
              <button
                className="px-3 py-2 rounded bg-red-600 text-white"
                onClick={() => onDelete(confirmId)}
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------------------
   Form Component
---------------------------- */
function SupplyItemForm({ initial, onCancel, onSave }) {
  const [form, setForm] = useState({
    supply_id: initial?.supply_id || "",
    product_id: initial?.product_id || "",
    supply_quantity: initial?.supply_quantity || 1,
    unit_price: initial?.unit_price ?? 0,
    expire_date: initial?.expire_date ? dateOnly(initial.expire_date) : "",
  });

  const handleChange = (field, value) =>
    setForm((f) => ({ ...f, [field]: value }));

  function submit(e) {
    e.preventDefault();
    const payload = {
      supply_id: Number(form.supply_id),
      product_id: Number(form.product_id),
      supply_quantity: Number(form.supply_quantity),
      unit_price: Number(form.unit_price),
      expire_date: form.expire_date || null,
    };
    if (!payload.supply_id || !payload.product_id) {
      alert("Supply ID and Product ID are required");
      return;
    }
    onSave(payload);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { label: "Supply ID", field: "supply_id", type: "number", min: 1 },
          { label: "Product ID", field: "product_id", type: "number", min: 1 },
          {
            label: "Quantity",
            field: "supply_quantity",
            type: "number",
            min: 1,
          },
          {
            label: "Unit Price",
            field: "unit_price",
            type: "number",
            min: 0,
            step: "0.01",
          },
        ].map((f) => (
          <div key={f.field}>
            <label className="block text-sm font-medium mb-1">{f.label}</label>
            <input
              type={f.type}
              min={f.min}
              step={f.step}
              value={form[f.field]}
              onChange={(e) => handleChange(f.field, e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              required
            />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium mb-1">Expire Date</label>
          <input
            type="date"
            value={form.expire_date}
            onChange={(e) => handleChange("expire_date", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-2 rounded border"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-3 py-2 rounded bg-indigo-600 text-white"
        >
          Save
        </button>
      </div>
    </form>
  );
}

/* ---------------------------
   Modal Component
---------------------------- */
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
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path d="m18.3 5.71-12.6 12.6 1.41 1.41 12.6-12.6z" />
              <path d="m6.71 5.71-1.41 1.41 12.6 12.6 1.41-1.41z" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
