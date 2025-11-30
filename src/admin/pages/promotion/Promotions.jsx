import { useEffect, useState, useMemo } from "react";
import { useToast } from "../../../components/ToastProvider";
import { useNavigate } from "react-router-dom";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import CreatePromo from "./CreatePromo";
import UpdatePromo from "./UpdatePromo";
import {
  listPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
} from "../api/promoService"; // ✅ fixed import

export default function Promotions() {
  const toast = useToast();
  const navigate = useNavigate();

  const [promos, setPromos] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selected, setSelected] = useState(null);
  const [confirmPromo, setConfirmPromo] = useState(null);

  const token = useMemo(
    () => localStorage.getItem("access_token") || localStorage.getItem("token"),
    []
  );

  const dateOnly = (s) => (s ? s.slice(0, 10) : "-");

  /* -----------------------------
     Fetch Promotions
  ------------------------------ */
  const fetchPromotions = async (signal) => {
    try {
      setLoading(true);
      const res = await listPromotions({
        q: query,
        page,
        perPage,
        signal,
      });
      setPromos(res.data || []);
      setTotal(res.meta?.total ?? 0);
    } catch (e) {
      if (e?.name === "AbortError") return;
      console.error("❌ Promotion fetch error:", e);
      if (e.status === 401) {
        toast.error("Session expired. Please sign in again.");
        navigate("/auth/sign-in");
        return;
      }
      toast.error(e.message || "Failed to load promotions");
    } finally {
      setLoading(false);
    }
  };

  /* -----------------------------
     Auth Guard
  ------------------------------ */
  useEffect(() => {
    if (!token) {
      toast?.info?.("Please sign in first.");
      navigate("/auth/sign-in");
    }
  }, [navigate, toast, token]);

  useEffect(() => {
    if (!token) return;
    const ac = new AbortController();
    fetchPromotions(ac.signal);
    return () => ac.abort();
  }, [query, page, perPage, token]);

  /* -----------------------------
     CRUD Handlers
  ------------------------------ */
  async function onCreate(payload) {
    try {
      await createPromotion(payload);
      toast.success("Promotion created successfully");
      setOpenCreate(false);
      setPage(1); // reset to first page to show latest
      fetchPromotions();
    } catch (e) {
      handleError(e, "Failed to create promotion");
    }
  }

  async function onUpdate(payload) {
    try {
      const updated = await updatePromotion(payload.id, payload);
      setOpenEdit(false);
      setSelected(null);
      setPromos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      toast.success("Promotion updated");
    } catch (e) {
      handleError(e, "Failed to update promotion");
    }
  }

  async function onDelete(promo) {
    try {
      await deletePromotion(promo.id);
      toast.success("Promotion deleted");
      setConfirmPromo(null);
      setPromos((prev) => prev.filter((p) => p.id !== promo.id));
      setTotal((t) => Math.max(0, t - 1));
    } catch (e) {
      handleError(e, "Failed to delete promotion");
    }
  }

  function handleError(e, fallback) {
    if (e?.name === "AbortError") return;
    console.error(e);
    if (e.status === 401) {
      toast.error("Unauthenticated. Please sign in again.");
      navigate("/auth/sign-in");
      return;
    }
    toast.error(e.message || fallback);
  }

  /* -----------------------------
     Render
  ------------------------------ */
  return (
    <div className="space-y-4">
      <Breadcrumbs />

      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-semibold">Promotions</h2>
          <div className="flex gap-2">
            <input
              className="border rounded-lg px-3 py-2 text-sm"
              placeholder="Search title/product…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
            <button
              onClick={() => setOpenCreate(true)}
              className="rounded-lg bg-green-600 text-white px-3 py-2 text-sm hover:bg-green-700"
            >
              + Add Promotion
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto mt-4 border rounded-xl">
          <table className="min-w-full text-sm">
            <thead className="text-white bg-[#3e07d5]">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Promotion</th>
                <th className="px-4 py-3 text-left">Product</th>
                <th className="px-4 py-3 text-right">Discount</th>
                <th className="px-4 py-3 text-left">Valid Until</th>
                <th className="px-4 py-3 text-center">Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    Loading promotions…
                  </td>
                </tr>
              )}

              {!loading && promos.length > 0
                ? promos.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2">{p.id}</td>
                      <td className="px-4 py-2 font-medium">{p.title}</td>
                      <td className="px-4 py-2">{p.product?.name || "-"}</td>
                      <td className="px-4 py-2 text-right text-green-600 font-semibold">
                        {p.discount}%
                      </td>
                      <td className="px-4 py-2">{dateOnly(p.valid_until)}</td>
                      <td className="px-4 py-2 text-center">
                        {p.active ? (
                          <span className="text-green-600 font-medium">
                            Yes
                          </span>
                        ) : (
                          <span className="text-gray-500">No</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setSelected(p);
                              setOpenEdit(true);
                            }}
                            className="rounded border px-2 py-1 text-xs hover:bg-gray-50"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setConfirmPromo(p)}
                            className="rounded border border-red-600 text-red-600 px-2 py-1 text-xs hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                : !loading && (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        No promotions available
                      </td>
                    </tr>
                  )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4">
          <Pagination
            page={page}
            total={total}
            pageSize={perPage}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Create & Edit Modals */}
      <CreatePromo
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onCreate={onCreate}
      />
      <UpdatePromo
        open={openEdit}
        promo={selected}
        onClose={() => setOpenEdit(false)}
        onUpdate={onUpdate}
      />

      {/* Delete Confirmation */}
      {confirmPromo && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="rounded-2xl bg-white p-6 shadow-lg max-w-sm w-full">
            <p className="text-sm">
              Are you sure you want to delete
              <span className="font-semibold text-red-600">
                {" "}
                “{confirmPromo.title}”
              </span>
              ?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setConfirmPromo(null)}
                className="px-3 py-1.5 rounded border text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => onDelete(confirmPromo)}
                className="px-3 py-1.5 rounded bg-red-600 text-white text-sm hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
