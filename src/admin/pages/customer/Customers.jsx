import React, { useEffect, useState } from "react";
import { Trash2, Plus, Pencil, X } from "lucide-react";
import { Link } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import CreateCustomer from "./CreateCustomer";
import UpdateCustomer from "./UpdateCustomer";
import {
  listCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "../api/customerService";
import { useToast } from "../../../components/ToastProvider";

export default function CustomersTable() {
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  /* ------------------------
     Fetch Customers
  ------------------------- */
  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        setLoading(true);

        const res = await listCustomers({
          q: query,
          page,
          perPage: pageSize,
          signal: controller.signal,
        });

        const data = Array.isArray(res?.data) ? res.data : res;

        setItems(data);
        setTotal(res?.meta?.total ?? data.length ?? 0);
      } catch (e) {
        if (e.name !== "AbortError") {
          toast.error(e.message || "Failed to load customers");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    return () => controller.abort();
  }, [query, page]);

  /* ------------------------
     Create Customer
  ------------------------- */
  async function handleCreate(data) {
    try {
      await createCustomer(data);
      toast.success("✅ Customer created successfully!");
      setCreateOpen(false);
      setPage(1);
    } catch (e) {
      toast.error(e.message || "Failed to create customer");
    }
  }

  /* ------------------------
     Update Customer
  ------------------------- */
  async function handleUpdate(id, data) {
    try {
      const updated = await updateCustomer(id, data);
      setItems((prev) => prev.map((c) => (c.id === id ? updated.data : c)));

      toast.success("✅ Customer updated");
      setEditOpen(false);
      setEditing(null);
    } catch (e) {
      toast.error(e.message || "Failed to update customer");
    }
  }

  /* ------------------------
     Delete Customer
  ------------------------- */
  async function remove(id) {
    try {
      await deleteCustomer(id);
      toast.success("🗑️ Customer deleted");

      const res = await listCustomers({ q: query, page, perPage: pageSize });
      const data = Array.isArray(res?.data) ? res.data : res;
      setItems(data);
      setTotal(res?.meta?.total ?? data.length ?? 0);

      setConfirmId(null);
    } catch (e) {
      toast.error(e.message || "Failed to delete customer");
    }
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="text-md text-gray-500 mt-2">
        <ol className="flex items-center gap-2">
          <li>
            <Link to="/dashboard" className="hover:text-gray-700 text-blue-600">
              Dashboard
            </Link>
          </li>
          <li>/</li>
          <li className="text-gray-600">Customers</li>
        </ol>
      </nav>

      {/* Header */}
      <div className="p-6 pb-0 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Customers</h3>
          <p className="text-md text-gray-500 mt-1">
            Manage customer accounts registered in your store.
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white px-4 py-2 text-md hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="px-6 mt-4">
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 max-w-md">
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, phone…"
            className="bg-transparent outline-none text-md flex-1"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto mt-4">
        <table className="min-w-full border">
          <thead className="text-white bg-indigo-600">
            <tr>
              <th className="px-6 pt-6 pb-3 font-medium">Name</th>
              <th className="px-6 pt-6 pb-3 font-medium">Email</th>
              <th className="px-6 pt-6 pb-3 font-medium">Phone</th>
              <th className="px-6 pt-6 pb-3 font-medium">Gender</th>
              <th className="px-6 pt-6 pb-3 font-medium">Address</th>
              <th className="px-6 pt-6 pb-3 font-medium text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {loading && (
              <tr>
                <td
                  colSpan="6"
                  className="px-6 py-12 text-center text-gray-500"
                >
                  Loading…
                </td>
              </tr>
            )}

            {!loading &&
              items.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{c.name}</td>
                  <td className="px-6 py-4">{c.email}</td>
                  <td className="px-6 py-4">{c.phone || "-"}</td>
                  <td className="px-6 py-4 capitalize">{c.gender || "-"}</td>
                  <td className="px-6 py-4">{c.address || "-"}</td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setEditing(c);
                        setEditOpen(true);
                      }}
                      className="p-2 rounded-md border hover:bg-gray-50 mr-2"
                    >
                      <Pencil className="h-5 w-5" />
                    </button>

                    <button
                      className="p-2 rounded-md text-red-600 border hover:bg-red-50"
                      onClick={() => setConfirmId(c.id)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}

            {!loading && items.length === 0 && (
              <tr>
                <td
                  colSpan="6"
                  className="px-6 py-16 text-center text-gray-500"
                >
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        total={total}
        pageSize={pageSize}
        onPageChange={setPage}
      />

      {/* Create Modal */}
      {createOpen && (
        <Modal title="Add Customer" onClose={() => setCreateOpen(false)}>
          <CreateCustomer
            onCancel={() => setCreateOpen(false)}
            onSave={handleCreate}
          />
        </Modal>
      )}

      {/* Edit Modal */}
      {editOpen && editing && (
        <Modal title="Edit Customer" onClose={() => setEditOpen(false)}>
          <UpdateCustomer
            initial={editing}
            onCancel={() => setEditOpen(false)}
            onSave={(data) => handleUpdate(editing.id, data)}
          />
        </Modal>
      )}

      {/* Delete Modal */}
      {confirmId && (
        <Modal title="Delete this customer?" onClose={() => setConfirmId(null)}>
          <div className="space-y-4">
            <p className="text-md text-gray-600">
              This action is permanent and cannot be undone.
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

/* ------------------------
   Minimal Modal Component
------------------------- */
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
