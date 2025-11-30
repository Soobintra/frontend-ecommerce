import React, { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "../../../components/ToastProvider";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import CreateProduct from "./CreateProduct";
import UpdateProduct from "./UpdateProduct";
import Pagination from "../../../components/Pagination";
import Breadcrumbs from "../../../components/Breadcrumbs";
import {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../api/productService";
import { listCategories } from "../api/categoryService";
import { listbrands } from "../api/brandService";

/**
 * ✅ ProductList Page
 */
export default function ProductList() {
  const toast = useToast();

  // === STATE ===
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [catId, setCatId] = useState("All");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const q = useDebouncedValue(query, 300);
  const API_BASE_URL =
    process.env.NODE_ENV === "development"
      ? "http://localhost:8000"
      : "https://api.khmer23shop.store";

  /**
   * === Load Categories + Brands ===
   */
  useEffect(() => {
    const abort = new AbortController();
    (async () => {
      try {
        const [cRes, bRes] = await Promise.all([
          listCategories({
            q: "",
            page: 1,
            perPage: 1000,
            signal: abort.signal,
          }),
          listbrands({
            q: "",
            page: 1,
            perPage: 1000,
            signal: abort.signal,
          }),
        ]);
        setCategories(cRes.data || []);
        setBrands(bRes.data || []);
      } catch (err) {
        if (err.name === "AbortError") return; // 🔇 Ignore normal abort
        console.error("❌ Failed to load categories or brands:", err);
        toast.error("Failed to load categories or brands");
      }
    })();
    return () => abort.abort();
  }, [toast]);

  /**
   * === Load Products ===
   */
  useEffect(() => {
    const abort = new AbortController();
    (async () => {
      try {
        setLoading(true);
        const res = await listProducts({
          q,
          categoryId: catId === "All" ? undefined : catId,
          page,
          perPage: pageSize,
          signal: abort.signal,
        });

        const rows = (res.data || []).map((p) => ({
          ...p,
          categoryName: p.category?.name ?? "",
          brandName: p.brand?.name ?? "",
        }));

        setItems(rows);
        setTotal(res.meta?.total ?? res.pagination?.total ?? rows.length);
      } catch (err) {
        if (err.name === "AbortError") return; // 🔇 Ignore normal abort
        console.error("❌ Failed to load products:", err);
        toast.error("Failed to load products");
      } finally {
        setLoading(false);
      }
    })();
    return () => abort.abort();
  }, [q, catId, page, toast]);

  async function upsert(payload) {
    try {
      const formData = new FormData();

      Object.entries(payload).forEach(([key, value]) => {
        if (key === "image") {
          // ✅ Only append if it's a new File, not an existing URL string
          if (value instanceof File) {
            formData.append("image", value);
          }
          return;
        }

        if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      const isEdit = Boolean(editing?.id);
      const data = isEdit
        ? await updateProduct(editing.id, formData)
        : await createProduct(formData);

      const normalized = {
        ...data,
        categoryName: data.category?.name ?? "",
        brandName: data.brand?.name ?? "",
      };

      setItems((prev) =>
        isEdit
          ? prev.map((p) => (p.id === data.id ? normalized : p))
          : [normalized, ...prev].slice(0, pageSize)
      );

      setTotal((t) => (isEdit ? t : t + 1));
      toast.success(
        `${isEdit ? "Updated" : "Created"} product: “${data.name}”`
      );
      setOpen(false);
      setEditing(null);
    } catch (err) {
      console.error("❌ Upsert failed:", err);
      toast.error(err.message || "Save failed");
    }
  }

  async function remove(id) {
    try {
      await deleteProduct(id);
      setItems((prev) => prev.filter((p) => p.id !== id));
      setTotal((t) => Math.max(0, t - 1));
      setConfirmId(null);
      toast.success("Deleted product successfully");
    } catch (err) {
      console.error("❌ Delete failed:", err);
      toast.error(err.message || "Delete failed");
    }
  }

  /**
   * === Toggle Active Status ===
   */
  async function toggleActive(id) {
    const prod = items.find((p) => p.id === id);
    if (!prod) return;

    const payload = {
      ...prod,
      active: !prod.active,
      category_id: prod.category?.id ?? prod.category_id,
      brand_id: prod.brand?.id ?? prod.brand_id,
    };

    try {
      const updated = await updateProduct(id, payload);
      const normalized = {
        ...updated,
        categoryName: updated.category?.name ?? "",
        brandName: updated.brand?.name ?? "",
      };
      setItems((prev) => prev.map((p) => (p.id === id ? normalized : p)));
      toast.info(
        `${normalized.active ? "Activated" : "Deactivated"} product: “${
          normalized.name
        }”`
      );
    } catch (err) {
      console.error("❌ Toggle failed:", err);
      toast.error(err.message || "Toggle failed");
    }
  }

  const catOptions = useMemo(
    () => [{ id: "All", name: "All" }, ...categories],
    [categories]
  );

  const isEmpty = !loading && items.length === 0;

  return (
    <div className="space-y-4">
      <Breadcrumbs />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-white shadow-sm rounded-lg">
        <h2 className="text-lg font-semibold">Product List</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name"
              className="bg-transparent outline-none text-sm flex-1"
            />
          </div>

          {/* Category Filter */}
          <select
            value={catId}
            onChange={(e) => {
              setCatId(e.target.value);
              setPage(1);
            }}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            {catOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Add Product Button */}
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

      {/* Product Table */}
      <div className="overflow-x-auto shadow bg-white rounded-lg">
        <table className="min-w-full text-sm border">
          <thead className="text-white bg-[#3e07d5]">
            <tr>
              <th className="text-left px-4 py-3 w-16">Image</th>
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-left px-4 py-3">Category</th>
              <th className="text-left px-4 py-3">Brand</th>
              <th className="text-right px-4 py-3">Price</th>
              <th className="text-center px-4 py-3">Status</th>
              <th className="text-right px-4 py-3 w-32">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && (
              <tr>
                <td colSpan="8" className="px-4 py-6 text-center text-gray-500">
                  Loading…
                </td>
              </tr>
            )}

            {!loading &&
              items.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {p.image ? (
                      <img
                        src={
                          p.image?.startsWith("http")
                            ? p.image
                            : `${API_BASE_URL}${p.image}`
                        }
                        alt={p.name}
                        className="h-10 w-10 rounded-md object-cover ring-1 ring-gray-200"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-md ring-1 ring-gray-200 grid place-items-center text-xs text-gray-400">
                        N/A
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{p.name}</div>
                    <div className="text-xs text-gray-500">ID: {p.id}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.categoryName}</td>
                  <td className="px-4 py-3 text-gray-600">{p.brandName}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    ${Number(p.price ?? 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => toggleActive(p.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {p.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditing(p);
                          setOpen(true);
                        }}
                        className="p-2 rounded-md border hover:bg-gray-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setConfirmId(p.id)}
                        className="p-2 rounded-md border text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            {!loading && isEmpty && (
              <tr>
                <td
                  colSpan="8"
                  className="px-4 py-16 text-center text-gray-500"
                >
                  No products found.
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
        onPageChange={(p) => setPage(p)}
      />

      {/* Add/Edit Modal */}
      {open && (
        <Modal
          onClose={() => {
            setOpen(false);
            setEditing(null);
          }}
          title={editing ? "Edit Product" : "Add Product"}
        >
          {editing ? (
            <UpdateProduct
              initial={editing}
              categories={categories}
              brands={brands}
              onCancel={() => {
                setOpen(false);
                setEditing(null);
              }}
              onSave={upsert}
            />
          ) : (
            <CreateProduct
              categories={categories}
              brands={brands}
              onCancel={() => {
                setOpen(false);
                setEditing(null);
              }}
              onSave={upsert}
            />
          )}
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {confirmId && (
        <Modal onClose={() => setConfirmId(null)} title="Delete product?">
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              This will permanently remove the product.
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

/**
 * ✅ Scrollable Modal Fix
 */
function Modal({ title, children, onClose }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl border p-6">
        <div className="flex items-center justify-between mb-4 sticky top-0 bg-white z-10 pb-2 border-b">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 transition"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto pr-1">{children}</div>
      </div>
    </div>
  );
}

/**
 * ✅ Debounce Hook
 */
function useDebouncedValue(value, delay = 300) {
  const [v, setV] = useState(value);
  const t = useRef();
  useEffect(() => {
    clearTimeout(t?.current);
    t.current = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t?.current);
  }, [value, delay]);
  return v;
}
