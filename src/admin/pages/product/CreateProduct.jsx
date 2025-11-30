import React, { useState, useEffect } from "react";

export default function CreateProduct({
  categories = [],
  brands = [],
  onSave,
  onCancel,
}) {
  // --- Form State ---
  const [form, setForm] = useState({
    name: "",
    category_id: "",
    brand_id: "",
    price: "",
    size: "",
    type: "",
    color: "",
    tage: "",
    description: "",
    image: null,
  });

  const [preview, setPreview] = useState(null);

  // --- Handlers ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((prev) => ({ ...prev, image: file }));
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Basic validation
    if (!form.name.trim()) return alert("Please enter a product name.");
    if (!form.category_id) return alert("Please select a category.");
    if (!form.brand_id) return alert("Please select a brand.");
    if (!form.price || Number(form.price) <= 0)
      return alert("Please enter a valid price.");

    onSave(form);
  };

  // --- Cleanup preview URL when component unmounts ---
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 animate-fade-in"
      encType="multipart/form-data"
    >
      {/* Product Name */}
      <div>
        <label className="block text-sm font-medium mb-1">Product Name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g., iPhone 15 Pro"
          className="border rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      {/* Category + Brand */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          >
            <option value="">-- Select Category --</option>
            {Array.isArray(categories) && categories.length > 0 ? (
              categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))
            ) : (
              <option disabled>Loading categories...</option>
            )}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium mb-1">Brand</label>
          <select
            name="brand_id"
            value={form.brand_id}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          >
            <option value="">-- Select Brand --</option>
            {Array.isArray(brands) && brands.length > 0 ? (
              brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))
            ) : (
              <option disabled>Loading brands...</option>
            )}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium">Size</label>
        <input
          type="text"
          name="size"
          value={form.size || ""}
          onChange={handleChange}
          className="border rounded-lg w-full px-3 py-2"
          placeholder="e.g. M, L, XL"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Color</label>
        <input
          type="text"
          name="color"
          value={form.color || ""}
          onChange={handleChange}
          className="border rounded-lg w-full px-3 py-2"
          placeholder=""
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Tage</label>
        <input
          type="text"
          name="tage"
          value={form.tage || ""}
          onChange={handleChange}
          className="border rounded-lg w-full px-3 py-2"
          placeholder=""
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Type</label>
        <input
          type="text"
          name="type"
          value={form.type || ""}
          onChange={handleChange}
          className="border rounded-lg w-full px-3 py-2"
          placeholder=""
          required
        />
      </div>

      {/* Price */}
      <div>
        <label className="block text-sm font-medium mb-1">Price ($)</label>
        <input
          type="number"
          name="price"
          step="0.01"
          min="0"
          value={form.price}
          onChange={handleChange}
          placeholder="e.g., 599.99"
          className="border rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Short product details..."
          className="border rounded-lg w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows="3"
        />
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium mb-1">Product Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full border rounded-lg px-3 py-2"
        />

        {preview && (
          <img
            src={preview}
            alt="Preview"
            className="mt-3 h-24 w-24 object-cover rounded-lg border ring-1 ring-gray-200"
          />
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          Save
        </button>
      </div>
    </form>
  );
}
