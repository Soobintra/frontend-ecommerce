// UpdatePromo.jsx
import { useEffect, useState } from "react";

/**
 * @param {Object} props
 * @param {boolean} props.open - whether the modal is visible
 * @param {Object|null} props.promo - the promo to edit (must include id)
 * @param {Function} props.onClose - close handler
 * @param {Function} props.onUpdate - callback(updatedPromo)
 */
export default function UpdatePromo({ open, promo, onClose, onUpdate }) {
  const [form, setForm] = useState({
    id: null,
    title: "",
    product: "",
    discount: 0,
    validUntil: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open && promo) {
      setForm({
        id: promo.id,
        title: promo.title ?? "",
        product: promo.product ?? "",
        discount:
          typeof promo.discount === "number"
            ? promo.discount
            : Number(String(promo.discount).replace("%", "")) || 0,
        validUntil: promo.validUntil ?? "",
      });
      setErrors({});
    }
  }, [open, promo]);

  if (!open || !promo) return null;

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: name === "discount" ? Number(value) : value,
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.product.trim()) e.product = "Product is required";
    if (
      form.discount === "" ||
      Number.isNaN(form.discount) ||
      form.discount < 0 ||
      form.discount > 100
    )
      e.discount = "Discount must be 0–100";
    if (!form.validUntil) e.validUntil = "Valid until is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onUpdate({ ...form });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h3 className="text-base font-semibold">Edit Promotion</h3>
          <button
            onClick={onClose}
            className="rounded p-1 hover:bg-gray-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={onChange}
              className="w-full rounded border px-3 py-2 outline-none focus:ring"
              placeholder="e.g. Morning Special"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Product</label>
            <input
              name="product"
              value={form.product}
              onChange={onChange}
              className="w-full rounded border px-3 py-2 outline-none focus:ring"
              placeholder="e.g. Cappuccino"
            />
            {errors.product && (
              <p className="mt-1 text-xs text-red-600">{errors.product}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Discount (%)
              </label>
              <input
                type="number"
                name="discount"
                min={0}
                max={100}
                value={form.discount}
                onChange={onChange}
                className="w-full rounded border px-3 py-2 outline-none focus:ring"
              />
              {errors.discount && (
                <p className="mt-1 text-xs text-red-600">{errors.discount}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Valid Until
              </label>
              <input
                type="date"
                name="validUntil"
                value={form.validUntil}
                onChange={onChange}
                className="w-full rounded border px-3 py-2 outline-none focus:ring"
              />
              {errors.validUntil && (
                <p className="mt-1 text-xs text-red-600">{errors.validUntil}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
