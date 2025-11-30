import React, { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "../../../components/ToastProvider";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import Pagination from "../../../components/Pagination";
import Breadcrumbs from "../../../components/Breadcrumbs";
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/categoryService";

export default function CategoryList({ products = [] }) {
  const toast = useToast();

  // Server-backed state
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // UI state
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // debounce search
  const q = useDebouncedValue(query, 300);

  // fetch list
  useEffect(() => {
    let abort = new AbortController();
    (async () => {
      try {
        setLoading(true);
        const res = await listCategories({
          q,
          page,
          perPage: pageSize,
          signal: abort.signal,
        });
        // Attach counts: prefer backend products_count; fallback to products prop
        const withCounts = (res.data || []).map((c) => ({
          ...c,
          count:
            typeof c.products_count === "number"
              ? c.products_count
              : products.filter((p) => p.category === c.name).length,
        }));
        setCategories(withCounts);
        setTotal(res.meta?.total ?? withCounts.length);
      } catch (err) {
        if (err.name === "AbortError" || err.message?.includes("aborted")) {
          return;
        }
        toast.error(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    })();
    return () => abort.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, page]);

  // create/update
  async function upsert(catPayload) {
    try {
      if (editing?.id) {
        const updated = await updateCategory(editing.id, catPayload);
        setCategories((prev) =>
          prev.map((c) =>
            c.id === updated.id
              ? {
                  ...updated,
                  count:
                    typeof updated.products_count === "number"
                      ? updated.products_count
                      : products.filter((p) => p.category === updated.name)
                          .length,
                }
              : c
          )
        );
        toast.success(`Updated category: “${updated.name}”`);
      } else {
        const created = await createCategory(catPayload);
        // refresh to page 1 so newest shows, or just prepend locally
        if (page !== 1) setPage(1);
        else {
          setCategories((prev) =>
            [
              {
                ...created,
                count:
                  typeof created.products_count === "number"
                    ? created.products_count
                    : products.filter((p) => p.category === created.name)
                        .length,
              },
              ...prev,
            ].slice(0, pageSize)
          );
          setTotal((t) => t + 1);
        }
        toast.success(`Created category: “${created.name}”`);
      }
      setOpen(false);
      setEditing(null);
    } catch (err) {
      toast.error(err.message || "Save failed");
    }
  }

  // delete
  async function remove(id) {
    try {
      await deleteCategory(id);
      if (categories.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        setCategories((prev) => prev.filter((c) => c.id !== id));
      }
      setTotal((t) => Math.max(0, t - 1));
      setConfirmId(null);
      toast.success("Deleted category");
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  }

  const paged = categories; // server already paginates
  const isEmpty = !loading && paged.length === 0;

  return (
    <div className="space-y-4 ">
      <div className="shadow-sm">
        <Breadcrumbs />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4">
          <h2 className="text-lg font-semibold">Categories</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1); // reset page on new query
                }}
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
              {loading && (
                <tr>
                  <td
                    colSpan="4"
                    className="px-4 py-6 text-center text-gray-500"
                  >
                    Loading…
                  </td>
                </tr>
              )}
              {!loading &&
                paged.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3 text-gray-600">{c.description}</td>
                    <td className="px-4 py-3 text-center">{c.count ?? 0}</td>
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
              {isEmpty && (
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
          total={total}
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
              // data = { name, description }
              upsert(data);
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

/* debounce helper */
function useDebouncedValue(value, delay = 300) {
  const [v, setV] = useState(value);
  const t = useRef();
  useEffect(() => {
    clearTimeout(t.current);
    t.current = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t.current);
  }, [value, delay]);
  return v;
}
