import { useEffect, useMemo, useState } from "react";
import { useToast } from "../../../components/ToastProvider";
import { useNavigate, Link } from "react-router-dom";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import { listSupplies, getSupply } from "../api/supplyService";
import { RefreshCw } from "lucide-react";

/* Utility */
const dateOnly = (s) => (s ? String(s).slice(0, 10) : "-");

/* Skeleton Loader */
const TableSkeleton = ({ rows = 6, cols = 5 }) => (
  <tbody>
    {Array.from({ length: rows }).map((_, i) => (
      <tr key={i} className="animate-pulse border-b">
        {Array.from({ length: cols }).map((_, j) => (
          <td key={j} className="px-4 py-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </td>
        ))}
      </tr>
    ))}
  </tbody>
);

export default function Supplies() {
  const toast = useToast();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const token = useMemo(
    () => localStorage.getItem("access_token") || localStorage.getItem("token"),
    []
  );

  /* ---------------------------
     Fetch Supply List
  ---------------------------- */
  const fetchSupplies = async (signal) => {
    try {
      setLoading(true);
      const res = await listSupplies({ q: query, page, perPage, signal });
      setItems(res.data || []);
      setTotal(res.meta?.total ?? res.data?.length ?? 0);
    } catch (e) {
      if (e.name === "AbortError") return;
      console.error("❌ Fetch supplies failed:", e);
      if (e.status === 401) {
        toast.error("Session expired. Please sign in again.");
        localStorage.removeItem("access_token");
        navigate("/auth/sign-in");
        return;
      }
      toast.error(e.message || "Failed to load supplies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/auth/sign-in");
      return;
    }
    const controller = new AbortController();
    fetchSupplies(controller.signal);
    return () => controller.abort();
  }, [token, query, page, perPage]);

  /* ---------------------------
     Fetch Single Supply Details
  ---------------------------- */
  async function openDetails(id) {
    setOpen(true);
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await getSupply(id);
      setDetail(res);
    } catch (e) {
      console.error(e);
      toast.error(e.message || "Failed to load supply details");
      setOpen(false);
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Breadcrumbs />

      <div className="rounded-2xl border bg-white p-6">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h2 className="text-lg font-semibold">Supplies</h2>
          <div className="flex gap-2 items-center">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search invoice or supplier…"
              className="border rounded-lg px-3 py-2 text-sm w-64 focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={() => fetchSupplies()}
              disabled={loading}
              className="flex items-center gap-1 px-3 py-2 border rounded-lg hover:bg-gray-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <Link
              to="/supplies/create"
              className="rounded-lg bg-indigo-600 text-white px-3 py-2 text-sm hover:bg-indigo-700"
            >
              + New Supply
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto mt-4 rounded-lg border">
          <table className="min-w-full text-sm">
            <thead className="text-white bg-[#3e07d5]">
              <tr>
                <th className="px-4 py-3 text-left">Invoice</th>
                <th className="px-4 py-3 text-left">Supplier</th>
                <th className="px-4 py-3 text-left">Invoice Date</th>
                <th className="px-4 py-3 text-center"># Items</th>
                <th className="px-4 py-3 text-right w-32">Actions</th>
              </tr>
            </thead>

            {loading ? (
              <TableSkeleton rows={6} cols={5} />
            ) : (
              <tbody className="divide-y">
                {items.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium">
                        {r.invoice_id || `#${r.id}`}
                      </div>
                      <div className="text-xs text-gray-500">ID: {r.id}</div>
                    </td>
                    <td className="px-4 py-3">
                      {r.supplier?.name ||
                        r.supplier_name ||
                        `#${r.supplier_id}`}
                    </td>
                    <td className="px-4 py-3">{dateOnly(r.invoice_date)}</td>
                    <td className="px-4 py-3 text-center">
                      {r.items_count ?? r.items?.length ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openDetails(r.id)}
                        className="px-3 py-1.5 rounded-lg border hover:bg-gray-50 text-sm"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && items.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-4 py-12 text-center text-gray-500"
                    >
                      No supplies found.
                    </td>
                  </tr>
                )}
              </tbody>
            )}
          </table>
        </div>

        <div className="mt-4">
          <Pagination
            page={page}
            total={total}
            pageSize={perPage}
            onPageChange={setPage}
          />
        </div>
      </div>

      {open && (
        <Modal title="Supply Details" onClose={() => setOpen(false)}>
          {detailLoading ? (
            <div className="py-6 text-center text-gray-500">
              Loading details…
            </div>
          ) : detail ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-500">Invoice</div>
                  <div className="font-medium">
                    {detail.invoice_id || `#${detail.id}`}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Invoice Date</div>
                  <div className="font-medium">
                    {dateOnly(detail.invoice_date)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Supplier</div>
                  <div className="font-medium">
                    {detail.supplier?.name ||
                      detail.supplier_name ||
                      `#${detail.supplier_id}`}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto border rounded-xl">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-3 py-2 text-left">Product</th>
                      <th className="px-3 py-2 text-right">Qty</th>
                      <th className="px-3 py-2 text-right">Unit Price</th>
                      <th className="px-3 py-2 text-right">Total</th>
                      <th className="px-3 py-2">Expire</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(detail.items || []).map((it) => {
                      const qty = Number(it.supply_quantity || 0);
                      const price = Number(it.unit_price || 0);
                      return (
                        <tr key={it.id || `${detail.id}-${it.product_id}`}>
                          <td className="px-3 py-2">
                            {it.product?.name ||
                              it.product_name ||
                              `#${it.product_id}`}
                          </td>
                          <td className="px-3 py-2 text-right">{qty}</td>
                          <td className="px-3 py-2 text-right">
                            ${price.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right">
                            ${(qty * price).toFixed(2)}
                          </td>
                          <td className="px-3 py-2">
                            {dateOnly(it.expire_date)}
                          </td>
                        </tr>
                      );
                    })}
                    {(!detail.items || detail.items.length === 0) && (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-3 py-8 text-center text-gray-500"
                        >
                          No items in this supply.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-gray-500">
              No details available.
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

/* ---------------------------
   Modal Component
---------------------------- */
function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-3xl rounded-2xl shadow-xl border p-5 animate-fadeIn">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path d="m18.3 5.71-12.6 12.6 1.41 1.41 12.6-12.6z" />
              <path d="m6.71 5.71-1.41 1.41 12.6 12.6 1.41-1.41z" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
