import React, { useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components/ToastProvider";
import { useNavigate } from "react-router-dom";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import CreateSupplier from "./CreateSupplier";
import UpdateSupplier from "./UpdateSupplier";
import {
  listSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../api/supplierService";
import { Pencil, Trash2, X } from "lucide-react";
import { fetchSuppliers } from "../api/commonLookups";

export default function Suppliers() {
  const toast = useToast();
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const token = useMemo(() => localStorage.getItem("token"), []);
async function refreshList() {
  try {
    setLoading(true);
    const res = await listSuppliers({ q, page, perPage });
    const data = res?.data ?? [];
    const meta = res?.meta ?? {};

    setRows(data);
    setTotal(meta.total ?? 0);
  } finally {
    setLoading(false);
  }
}
  /* ----------------------------- Fetch List ----------------------------- */
  useEffect(() => {
    const ac = new AbortController();
    let alive = true;

    (async () => {
      try {
        setLoading(true);

        const res = await listSuppliers({
          q,
          page,
          perPage,
          signal: ac.signal,
        });

        const data = res?.data ?? [];
        const meta = res?.meta ?? {};

        if (!alive) return;

        setRows(data);
        setTotal(meta.total ?? 0);
      } catch (e) {
        if (e.name === "AbortError") return;

        console.error(e);
        if (e.status === 401) {
          toast.error("Session expired. Please log in again.");
          navigate("/auth/sign-in");
          return;
        }
        toast.error(e.message || "Failed to load suppliers");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
      ac.abort();
    };
  }, [q, page, toast, navigate]);

  /* ----------------------------- CREATE ----------------------------- */
  async function handleCreate(payload) {
    try {
      await createSupplier(payload);
      toast.success("✅ Supplier created");
      setOpenCreate(false);
      setPage(1); // refresh first page
      await refreshList(); 
    } catch (e) {
      console.error(e);
      toast.error(e.message || "Failed to create supplier");
    }
  }

  /* ----------------------------- UPDATE ----------------------------- */
  async function handleUpdate(id, payload) {
    try {
      const updated = await updateSupplier(id, payload);

      toast.success("✅ Supplier updated");
      setOpenEdit(false);
      setEditing(null);

      setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      await refreshList(); 
    } catch (e) {
      console.error(e);
      toast.error(e.message || "Failed to update supplier");
    }
  }

  /* ----------------------------- DELETE ----------------------------- */
  async function remove(id) {
    try {
      await deleteSupplier(id);
      toast.success("🗑️ Supplier deleted");
      setConfirmId(null);

      const res = await listSuppliers({ q, page, perPage });
      setRows(res.data ?? []);
      setTotal(res.meta?.total ?? 0);
      await refreshList(); 
    } catch (e) {
      console.error(e);
      toast.error(e.message || "Failed to delete supplier");
    }
  }


  /* ----------------------------- RENDER ----------------------------- */
  return (
    <div className="space-y-4">
      <Breadcrumbs />

      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-lg font-semibold">Suppliers</h2>
          <p className="text-sm text-gray-500">Manage vendor partners</p>
        </div>

        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by code/name/email/phone"
            className="border rounded-lg px-3 py-2 text-sm"
          />

          <button
            onClick={() => setOpenCreate(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm"
          >
            + Add Supplier
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white shadow-lg border rounded-xl">
        <table className="min-w-full text-sm">
          <thead className="text-white bg-[#3e07d5]">
            <tr>
              <th className="px-4 py-3 text-left">Code</th>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-left">Address</th>
              <th className="px-4 py-3 text-center">Active</th>
              <th className="px-4 py-3 text-right w-32">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {loading && (
              <tr>
                <td
                  colSpan="7"
                  className="px-4 py-12 text-center text-gray-500"
                >
                  Loading…
                </td>
              </tr>
            )}

            {!loading &&
              rows.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{r.code}</td>
                  <td className="px-4 py-3">{r.name}</td>
                  <td className="px-4 py-3">{r.email ?? "-"}</td>
                  <td className="px-4 py-3">{r.phone ?? "-"}</td>
                  <td className="px-4 py-3">{r.address ?? "-"}</td>

                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        r.active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {r.active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditing(r);
                          setOpenEdit(true);
                        }}
                        className="p-2 border rounded-md hover:bg-gray-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => setConfirmId(r.id)}
                        className="p-2 border rounded-md text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            {!loading && rows.length === 0 && (
              <tr>
                <td
                  colSpan="7"
                  className="px-4 py-16 text-center text-gray-500"
                >
                  No suppliers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        total={total}
        pageSize={perPage}
        onPageChange={setPage}
      />

      {/* Modals */}
      {openCreate && (
        <Modal title="Add Supplier" onClose={() => setOpenCreate(false)}>
          <CreateSupplier
            onCancel={() => setOpenCreate(false)}
            onSave={handleCreate}
          />
        </Modal>
      )}

      {openEdit && editing && (
        <Modal title="Edit Supplier" onClose={() => setOpenEdit(false)}>
          <UpdateSupplier
            initial={editing}
            onCancel={() => setOpenEdit(false)}
            onSave={(data) => handleUpdate(editing.id, data)}
          />
        </Modal>
      )}

      {confirmId && (
        <Modal title="Delete supplier?" onClose={() => setConfirmId(null)}>
          <p className="text-sm text-gray-600">This action cannot be undone.</p>
          <div className="flex justify-end gap-2 mt-4">
            <button
              className="px-3 py-2 border rounded-lg"
              onClick={() => setConfirmId(null)}
            >
              Cancel
            </button>

            <button
              className="px-3 py-2 bg-red-600 text-white rounded-lg"
              onClick={() => remove(confirmId)}
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ----------------------------- Modal ----------------------------- */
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
