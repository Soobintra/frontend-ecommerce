import React, { useState } from "react";

const API_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000"
    : "https://api.khmer23shop.store";

export default function UpdateProduct({
  initial = {},
  categories = [],
  brands = [],
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState({
    name: initial.name || "",
    category_id: initial.category?.id || initial.category_id || "",
    brand_id: initial.brand?.id || initial.brand_id || "",
    price: initial.price || "",
    size: initial.size || "",
    type: initial.type || "",
    color: initial.color || "",
    tage: initial.tage || "",
    description: initial.description || "",
    image: initial.image || null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setForm((f) => ({ ...f, image: file }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  const resolveImagePath = (img) => {
    if (!img) return "";
    if (img instanceof File) return URL.createObjectURL(img);
    if (img.startsWith("http")) return img;
    return `${API_BASE_URL}${img}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Product Name */}
      <div>
        <label className="block text-sm font-medium">Product Name</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          className="border rounded-lg w-full px-3 py-2"
          required
        />
      </div>

      {/* Category and Brand */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium">Category</label>
          <select
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2"
            required
          >
            <option value="">-- Select Category --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium">Brand</label>
          <select
            name="brand_id"
            value={form.brand_id}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2"
            required
          >
            <option value="">-- Select Brand --</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Size and Type */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium">Size</label>
          <input
            type="text"
            name="size"
            value={form.size}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2"
            placeholder="e.g. S, M, L, XL"
          />
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium">Type</label>
          <input
            type="text"
            name="type"
            value={form.type}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2"
            placeholder="e.g. Medicine, Beverage"
          />
        </div>
      </div>

      {/* Color and Tag */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium">Color</label>
          <input
            type="text"
            name="color"
            value={form.color}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2"
            placeholder="e.g. Red, Blue, Black"
          />
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium">Tag</label>
          <input
            type="text"
            name="tage"
            value={form.tage}
            onChange={handleChange}
            className="border rounded-lg w-full px-3 py-2"
            placeholder="e.g. Sale, Promotion"
          />
        </div>
      </div>

      {/* Price */}
      <div>
        <label className="block text-sm font-medium">Price ($)</label>
        <input
          type="number"
          name="price"
          step="0.01"
          value={form.price}
          onChange={handleChange}
          className="border rounded-lg w-full px-3 py-2"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="border rounded-lg w-full px-3 py-2"
          rows="3"
          placeholder="Product description"
        />
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium">Product Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full border rounded-lg"
        />
        {form.image && (
          <img
            src={resolveImagePath(form.image)}
            alt="Preview"
            className="mt-2 h-24 w-24 object-cover rounded-lg border"
          />
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border rounded-lg"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
        >
          Update
        </button>
      </div>
    </form>
  );
}
