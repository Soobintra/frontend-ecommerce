// src/pages/promotions/UpdatePromo.jsx
import { useEffect, useState } from "react";
import { listProducts } from "../api/productService";
import { X } from "lucide-react";

export default function UpdatePromo({ open, onClose, promo, onUpdate }) {
  const [form, setForm] = useState({
    id: promo?.id,
    title: promo?.title || "",
    product_id: promo?.product_id || promo?.product?.id || "",
    discount: promo?.discount ?? 10,
    valid_until: promo?.valid_until || promo?.validUntil || "",
    active: promo?.active ?? true,
  });

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // keep in sync if promo changes
  useEffect(() => {
    setForm({
      id: promo?.id,
      title: promo?.title || "",
      product_id: promo?.product_id || promo?.product?.id || "",
      discount: promo?.discount ?? 10,
      valid_until: promo?.valid_until || promo?.validUntil || "",
      active: promo?.active ?? true,
    });
  }, [promo]);

  useEffect(() => {
    if (!open) return;
    const ac = new AbortController();
    (async () => {
      try {
        setLoadingProducts(true);
        const res = await listProducts({ perPage: 200, signal: ac.signal });
        setProducts(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        if (e?.name !== "AbortError") setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    })();
    return () => ac.abort();
  }, [open]);

  function submit(e) {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) return setError("Title is required.");
    if (!form.product_id) return setError("Please select a product.");
    if (
      Number.isNaN(Number(form.discount)) ||
      form.discount < 0 ||
      form.discount > 100
    )
      return setError("Discount must be between 0 and 100.");

    setSaving(true);
    const payload = {
      id: form.id,
      title: form.title.trim(),
      product_id: Number(form.product_id),
      discount: Number(form.discount),
      valid_until: form.valid_until || null,
      active: !!form.active,
    };
    Promise.resolve(onUpdate(payload))
      .catch((err) => setError(err?.message || "Failed to update"))
      .finally(() => setSaving(false));
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-lg rounded-2xl shadow-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Edit Promotion</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {error && <div className="text-sm text-red-600">{error}</div>}

          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Product</label>
            <select
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 bg-white"
              disabled={loadingProducts}
            >
              <option value="">
                {loadingProducts ? "Loading…" : "Select a product"}
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Discount (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Valid Until
              </label>
              <input
                type="date"
                value={form.valid_until || ""}
                onChange={(e) =>
                  setForm({ ...form, valid_until: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="promo-active-edit"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            <label htmlFor="promo-active-edit" className="text-sm">
              Active
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 rounded-lg border"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-3 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
