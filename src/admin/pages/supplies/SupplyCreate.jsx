import React, { useEffect, useMemo, useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import { useToast } from "../../../components/ToastProvider";
import { useNavigate } from "react-router-dom";
import { fetchSuppliers, fetchProducts } from "../api/commonLookups";
import { createSupply } from "../api/supplyService";
import { createStock } from "../api/stockService";
import { Plus, Trash2 } from "lucide-react";

/* -------------------------
   Helper Functions
-------------------------- */
const dateOnly = (s) => (s ? s.slice(0, 10) : "");
const money = (n) => Number(n || 0).toFixed(2);

/* -------------------------
   SupplyCreate Component
-------------------------- */
export default function SupplyCreate() {
  const toast = useToast();
  const navigate = useNavigate();

  // Lookups
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);

  // Header fields
  const [supplierId, setSupplierId] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(() =>
    dateOnly(new Date().toISOString())
  );

  // Items (lines)
  const [rows, setRows] = useState([
    {
      key: 1,
      product_id: "",
      quantity: 1,
      unit_price: 0,
      expire_date: "",
      received_date: "",
      notes: "",
    },
  ]);

  const [saving, setSaving] = useState(false);

  /* -------------------------
     Fetch Lookups
  -------------------------- */
  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const [s, p] = await Promise.all([
          fetchSuppliers({ signal: controller.signal }),
          fetchProducts({ signal: controller.signal }),
        ]);
        setSuppliers(s?.data || []);
        setProducts(p?.data || []);
      } catch (e) {
        if (e.name === "AbortError") return;
        console.error("Lookup fetch failed:", e);
        toast.error(e.message || "Failed to load suppliers/products");
      }
    })();

    return () => controller.abort();
  }, [toast]);

  /* -------------------------
     Derived Totals
  -------------------------- */
  const totals = useMemo(() => {
    const lines = rows.map((r) => ({
      quantity: Number(r.quantity || 0),
      unit_price: Number(r.unit_price || 0),
    }));
    const subtotal = lines.reduce((s, r) => s + r.quantity * r.unit_price, 0);
    return { subtotal };
  }, [rows]);

  /* -------------------------
     Row Management
  -------------------------- */
  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        key: Date.now(),
        product_id: "",
        quantity: 1,
        unit_price: 0,
        expire_date: "",
        received_date: "",
        notes: "",
      },
    ]);
  };

  const removeRow = (key) =>
    setRows((prev) => prev.filter((r) => r.key !== key));

  const updateRow = (key, patch) =>
    setRows((prev) =>
      prev.map((r) => (r.key === key ? { ...r, ...patch } : r))
    );

  /* -------------------------
     Validation
  -------------------------- */
  function validateClient() {
    if (!supplierId) return "Please choose a supplier.";
    if (!invoiceId.trim()) return "Invoice ID is required.";
    if (!invoiceDate) return "Invoice date is required.";
    if (rows.length === 0) return "Please add at least one item.";

    for (const r of rows) {
      if (!r.product_id) return "Each line must have a product.";
      if (Number(r.quantity) <= 0) return "Quantity must be > 0.";
      if (Number(r.unit_price) < 0) return "Unit price must be ≥ 0.";
    }
    return null;
  }

  /* -------------------------
     Submit Form
  -------------------------- */
  async function handleSubmit(e) {
    e.preventDefault();

    const err = validateClient();
    if (err) {
      toast.error(err);
      return;
    }

    const payload = {
      supplier_id: Number(supplierId),
      invoice_id: invoiceId.trim(),
      invoice_date: invoiceDate,
      items: rows.map((r) => ({
        product_id: Number(r.product_id),
        supply_quantity: Number(r.quantity),
        unit_price: Number(r.unit_price),
        expire_date: r.expire_date || null,
      })),
    };

    setSaving(true);
    try {
      // 1️⃣ Create supply with its items
      const created = await createSupply(payload);

      // 2️⃣ Optionally create related stock entries
      await Promise.all(
        rows.map((r) =>
          createStock({
            product_id: Number(r.product_id),
            quantity: Number(r.quantity),
            price_in: Number(r.unit_price),
            received_date: r.received_date || invoiceDate,
            notes: `Supply ${invoiceId}${r.notes ? ` — ${r.notes}` : ""}`,
          }).catch((e) => {
            console.error("Stock creation failed:", e);
            toast.error(`Stock creation failed: ${e.message}`);
          })
        )
      );

      toast.success("✅ Supply created successfully!");
      navigate("/supplies");
    } catch (e) {
      console.error("Supply creation failed:", e);
      if (e.status === 401) {
        toast.error("Session expired. Please sign in again.");
        navigate("/auth/sign-in");
        return;
      }
      toast.error(e.message || "Failed to create supply");
    } finally {
      setSaving(false);
    }
  }

  /* -------------------------
     Render
  -------------------------- */
  return (
    <div className="space-y-4">
      <Breadcrumbs />

      <div className="rounded-2xl border bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Create Supply</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Supplier</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                required
              >
                <option value="">Select supplier…</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.code ? `(${s.code})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Invoice ID
              </label>
              <input
                value={invoiceId}
                onChange={(e) => setInvoiceId(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="INV-2025-001"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Invoice Date
              </label>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                required
              />
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto border rounded-xl">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-3 py-2 text-left">Product</th>
                  <th className="px-3 py-2 text-right">Qty</th>
                  <th className="px-3 py-2 text-right">Unit Price</th>
                  <th className="px-3 py-2 text-right">Line Total</th>
                  <th className="px-3 py-2">Expire</th>
                  <th className="px-3 py-2">Received</th>
                  <th className="px-3 py-2">Notes</th>
                  <th className="px-3 py-2 text-right w-10">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {rows.map((r) => {
                  const qty = Number(r.quantity || 0);
                  const price = Number(r.unit_price || 0);
                  const total = qty * price;
                  return (
                    <tr key={r.key} className="hover:bg-gray-50">
                      <td className="px-3 py-2">
                        <select
                          value={r.product_id}
                          onChange={(e) =>
                            updateRow(r.key, { product_id: e.target.value })
                          }
                          className="w-full border rounded-lg px-2 py-1.5"
                          required
                        >
                          <option value="">Select product…</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} {p.sku ? `(${p.sku})` : ""}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min="1"
                          value={r.quantity}
                          onChange={(e) =>
                            updateRow(r.key, { quantity: e.target.value })
                          }
                          className="w-full border rounded-lg px-2 py-1.5 text-right"
                        />
                      </td>

                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={r.unit_price}
                          onChange={(e) =>
                            updateRow(r.key, { unit_price: e.target.value })
                          }
                          className="w-full border rounded-lg px-2 py-1.5 text-right"
                        />
                      </td>

                      <td className="px-3 py-2 text-right font-medium">
                        ${money(total)}
                      </td>

                      <td className="px-3 py-2">
                        <input
                          type="date"
                          value={r.expire_date}
                          onChange={(e) =>
                            updateRow(r.key, { expire_date: e.target.value })
                          }
                          className="w-full border rounded-lg px-2 py-1.5"
                        />
                      </td>

                      <td className="px-3 py-2">
                        <input
                          type="date"
                          value={r.received_date}
                          onChange={(e) =>
                            updateRow(r.key, { received_date: e.target.value })
                          }
                          className="w-full border rounded-lg px-2 py-1.5"
                        />
                      </td>

                      <td className="px-3 py-2">
                        <input
                          value={r.notes}
                          onChange={(e) =>
                            updateRow(r.key, { notes: e.target.value })
                          }
                          className="w-full border rounded-lg px-2 py-1.5"
                          placeholder="optional"
                        />
                      </td>

                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => removeRow(r.key)}
                          className="p-2 rounded-md border text-red-600 hover:bg-red-50"
                          title="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {rows.length === 0 && (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-3 py-8 text-center text-gray-500"
                    >
                      No items. Add at least one line.
                    </td>
                  </tr>
                )}
              </tbody>

              <tfoot>
                <tr>
                  <td colSpan="8" className="px-3 py-3">
                    <button
                      type="button"
                      onClick={addRow}
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                    >
                      <Plus className="h-4 w-4" /> Add Line
                    </button>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Footer / Totals */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Subtotal:{" "}
              <span className="font-semibold">${money(totals.subtotal)}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-4 py-2 rounded-lg border"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save Supply"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
