import React, { useMemo, useState } from "react";
import { useToast } from "../../components/ToastProvider";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import Pagination from "../../components/Pagination";
import Breadcrumbs from "../../components/Breadcrumbs";
const seedCategories = [
  { id: "C-1001", name: "Coffee", description: "All coffee products" },
  { id: "C-1002", name: "Tea", description: "Green, black, matcha and more" },
  { id: "C-1003", name: "Bakery", description: "Pastries, breads, croissants" },
  { id: "C-1004", name: "Merch", description: "Mugs, tumblers, merch items" },
];

export default function CategoryList({ products = [] }) {
  const toast = useToast();
  const [categories, setCategories] = useState(seedCategories);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const categoryWithCounts = useMemo(() => {
    return categories.map((c) => ({
      ...c,
      count: products.filter((p) => p.category === c.name).length,
    }));
  }, [categories, products]);

  const filtered = categoryWithCounts.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function upsert(cat) {
    const exists = categories.find((c) => c.id === cat.id);

    if (exists) {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
      toast.success(`Updated category: “${cat.name}”`);
    } else {
      setCategories((prev) => [{ ...cat }, ...prev]);
      toast.success(`Created category: “${cat.name}”`);
    }

    setOpen(false);
    setEditing(null);
  }

  // ✅ Delete
  function remove(id) {
    const toRemove = categories.find((c) => c.id === id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setConfirmId(null);
    if (toRemove) {
      toast.success(`Deleted category: “${toRemove.name}”`);
    }
  }

  return (
    <div className="space-y-4 ">
      <div className=" shadow-sm">
        <Breadcrumbs />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4">
          <h2 className="text-lg font-semibold">Categories</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category..."
                className="bg-transparent outline-none text-sm flex-1"
              />
            </div>

            {/* Add button */}
            <button
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Category
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white shadow-lg">
          <table className="min-w-full text-sm border">
            <thead className="text-white bg-[#3e07d5]">
              <tr className="border-t border-b">
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">Description</th>
                <th className="text-center px-4 py-3"># Products</th>
                <th className="text-right px-4 py-3 w-32">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {paged.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-gray-600">{c.description}</td>
                  <td className="px-4 py-3 text-center">{c.count}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditing(c);
                          setOpen(true);
                        }}
                        className="p-2 rounded-md border hover:bg-gray-50"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setConfirmId(c.id)}
                        className="p-2 rounded-md border text-red-600 hover:bg-red-50"
                        title="Delete"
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
                    colSpan="4"
                    className="px-4 py-16 text-center text-gray-500"
                  >
                    No categories found.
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
          onPageChange={(p) => setPage(p)}
        />
      </div>

      {/* Add / Edit modal */}
      {open && (
        <Modal
          onClose={() => (setOpen(false), setEditing(null))}
          title={editing ? "Edit Category" : "Add Category"}
        >
          <CategoryForm
            initial={editing}
            onCancel={() => (setOpen(false), setEditing(null))}
            onSave={(data) => {
              const id = editing?.id || `C-${Date.now().toString().slice(-6)}`;
              upsert({ id, ...data });
            }}
          />
        </Modal>
      )}

      {/* Delete confirm modal */}
      {confirmId && (
        <Modal onClose={() => setConfirmId(null)} title="Delete category?">
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              This will permanently remove the category.
            </p>
            <div className="flex justify-end gap-2">
              <button
                className="px-3 py-2 rounded-lg border"
                onClick={() => setConfirmId(null)}
              >
                Cancel
              </button>
              <button
                className="px-3 py-2 rounded-lg bg-red-600 text-white"
                onClick={() => remove(confirmId)}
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

/* Category form */
function CategoryForm({ initial, onCancel, onSave }) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    description: initial?.description || "",
  });

  function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave(form);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Name</label>
        <input
          name="name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
          placeholder="Category name"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
          rows="3"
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

/* Minimal modal */
function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-lg rounded-2xl shadow-xl border p-5">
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
