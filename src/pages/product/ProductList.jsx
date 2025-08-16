import React, { useMemo, useState } from "react";
import { useToast } from "../../components/ToastProvider";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import CreateProduct from "./CreateProduct";
import UpdateProduct from "./UpdateProduct";
import Pagination from "../../components/Pagination";
import Breadcrumbs from "../../components/Breadcrumbs";
const seed = [
  {
    id: "P-1001",
    name: "Colombian Roast Beans 1kg",
    sku: "CRB-1KG",
    category: "Coffee",
    price: 18.5,
    active: true,
    image:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=400",
  },
  {
    id: "P-1002",
    name: "Matcha Powder 200g",
    sku: "MTP-200",
    category: "Tea",
    price: 14.0,
    active: true,
    image:
      "https://images.unsplash.com/photo-1626204302470-4aa83a25d816?q=80&w=400",
  },
  {
    id: "P-1003",
    name: "Almond Croissant",
    sku: "ALM-CRS",
    category: "Bakery",
    price: 3.9,
    active: false,
    image:
      "https://images.unsplash.com/photo-1536520002442-39764a41e967?q=80&w=400",
  },
];

const categories = ["All", "Coffee", "Tea", "Bakery", "Merch"];

export default function ProductList() {
  const toast = useToast();
  const [items, setItems] = useState(seed);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const filtered = useMemo(() => {
    return items.filter((p) => {
      const q = query.toLowerCase();
      const matchesQ =
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      const matchesC = cat === "All" || p.category === cat;
      return matchesQ && matchesC;
    });
  }, [items, query, cat]);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  function upsert(product) {
    const exists = items.find((p) => p.id === product.id);

    if (exists) {
      setItems((prev) => prev.map((p) => (p.id === product.id ? product : p)));
      toast.success(`Updated product: “${product.name}”`);
    } else {
      setItems((prev) => [{ ...product }, ...prev]);
      toast.success(`Created product: “${product.name}”`);
    }

    setOpen(false);
    setEditing(null);
  }

  // ✅ Delete
  function remove(id) {
    const toRemove = items.find((p) => p.id === id);
    setItems((prev) => prev.filter((p) => p.id !== id));
    setConfirmId(null);
    if (toRemove) {
      toast.success(`Deleted product: “${toRemove.name}”`);
    }
  }

  // ✅ Toggle status
  function toggleActive(id) {
    const prod = items.find((p) => p.id === id);
    if (!prod) return;

    const updated = { ...prod, active: !prod.active };
    setItems((prev) => prev.map((p) => (p.id === id ? updated : p)));

    toast.info(
      `${updated.active ? "Activated" : "Deactivated"} product: “${prod.name}”`
    );
  }

  return (
    <div className="space-y-4 ">
      {/* Card */}
      <div className=" shadow-sm">
        <Breadcrumbs />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4">
          <h2 className="text-lg font-semibold">Product List</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name/SKU/ID"
                className="bg-transparent outline-none text-sm flex-1"
              />
            </div>

            {/* Category Filter */}
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            {/* Add button */}
            <button
              onClick={() => {
                setEditing(null);
                setOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto shadow-lg bg-white">
          <table className="min-w-full text-sm border">
            <thead className="text-white bg-[#3e07d5]">
              <tr className="border-t border-b">
                <th className="text-left px-4 py-3 w-16">Image</th>
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">SKU</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-right px-4 py-3">Price</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-right px-4 py-3 w-32">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {paged.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-10 w-10 rounded-md object-cover ring-1 ring-gray-200"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{p.name}</div>
                    <div className="text-xs text-gray-500">{p.id}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.sku}</td>
                  <td className="px-4 py-3 text-gray-600">{p.category}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    ${p.price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center">
                      <button
                        onClick={() => toggleActive(p.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          p.active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-700"
                        }`}
                        title="Toggle status"
                      >
                        {p.active ? "Active" : "Inactive"}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditing(p);
                          setOpen(true);
                        }}
                        className="p-2 rounded-md border hover:bg-gray-50"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setConfirmId(p.id)}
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
                    colSpan="7"
                    className="px-4 py-16 text-center text-gray-500"
                  >
                    No products match your filters.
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
          title={editing ? "Edit Product" : "Add Product"}
        >
          {editing ? (
            <UpdateProduct
              initial={editing}
              onCancel={() => (setOpen(false), setEditing(null))}
              onSave={(data) => upsert(data)}
            />
          ) : (
            <CreateProduct
              onCancel={() => (setOpen(false), setEditing(null))}
              onSave={(data) => {
                const id = `P-${Date.now().toString().slice(-6)}`;
                upsert({ id, ...data });
              }}
            />
          )}
        </Modal>
      )}

      {/* Delete confirm modal */}
      {confirmId && (
        <Modal onClose={() => setConfirmId(null)} title="Delete product?">
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              This will permanently remove the product. This action cannot be
              undone.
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

/* Minimal modal */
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
