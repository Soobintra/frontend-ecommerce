import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Breadcrumbs from "../../../components/Breadcrumbs";
import Pagination from "../../../components/Pagination";
import { listStocks } from "../api/stockService";
import { useToast } from "../../../components/ToastProvider";
import { RefreshCw } from "lucide-react";

const money = (n) => `$${Number(n || 0).toFixed(2)}`;
const dateOnly = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "-");

/* 🔄 Skeleton Loader Component */
const TableSkeleton = ({ rows = 6, cols = 6 }) => (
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

export default function Inventory() {
  const navigate = useNavigate();
  const toast = useToast();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const token = useMemo(
    () => localStorage.getItem("access_token") || localStorage.getItem("token"),
    []
  );

  /* -------------------------
     Fetch Stocks
  -------------------------- */
  const fetchStocks = async (signal) => {
    try {
      setError(null);
      setLoading(true);

      const res = await listStocks({ q, page, perPage, signal });

      const data = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];

      const mapped = data.map((item) => ({
        id: item.id ?? "-",
        product_id: item.product_id ?? "-",
        product_name: item.product_name ?? "",
        product_sku: item.product_sku ?? "",
        quantity: Number(item.quantity) || 0,
        price_in: Number(item.price_in) || 0,
        received_date: item.received_date || item.created_at || null,
        notes: item.notes || "",
      }));

      setRows(mapped);
      setTotal(res?.meta?.total ?? mapped.length ?? 0);
    } catch (e) {
      if (e.name === "AbortError") return;
      console.error("❌ Stock fetch failed:", e);
      if (e.status === 401) {
        toast.error("Session expired. Please sign in again.");
        localStorage.removeItem("access_token");
        navigate("/auth/sign-in");
      } else {
        setError(e.message || "Failed to load stock data");
        toast.error(e.message || "Failed to load stock data");
      }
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
    fetchStocks(controller.signal);
    return () => controller.abort();
  }, [q, page, perPage, token]);

  const totals = useMemo(() => {
    let totalQty = 0;
    let totalValue = 0;
    rows.forEach((r) => {
      totalQty += Number(r.quantity || 0);
      totalValue += Number(r.quantity || 0) * Number(r.price_in || 0);
    });
    return { totalQty, totalValue };
  }, [rows]);

  return (
    <div className="p-6 bg-white rounded-2xl shadow border space-y-4">
      <Breadcrumbs />

      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-lg font-semibold">Stock Inventory</h2>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by notes, product name or ID"
            className="border rounded-lg px-3 py-2 text-sm w-64 focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={() => fetchStocks()}
            disabled={loading}
            className="flex items-center gap-1 px-3 py-2 border rounded-lg hover:bg-gray-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="px-3 py-2 rounded-lg border border-red-200 bg-red-50 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-full text-sm">
          <thead className="bg-[#3e07d5] text-white">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Quantity</th>
              <th className="px-4 py-3 text-left">Price In</th>
              <th className="px-4 py-3 text-left">Received Date</th>
              <th className="px-4 py-3 text-left">Notes</th>
            </tr>
          </thead>

          {loading ? (
            <TableSkeleton rows={6} cols={6} />
          ) : (
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2">{r.id}</td>
                  <td className="px-4 py-2">
                    <div className="font-medium">{r.product_name || "-"}</div>
                    {r.product_sku && (
                      <div className="text-xs text-gray-500">
                        SKU: {r.product_sku}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-2">{r.quantity}</td>
                  <td className="px-4 py-2">{money(r.price_in)}</td>
                  <td className="px-4 py-2">{dateOnly(r.received_date)}</td>
                  <td className="px-4 py-2 text-gray-600">{r.notes}</td>
                </tr>
              ))}

              {!loading && rows.length === 0 && !error && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No stock records found.
                  </td>
                </tr>
              )}
            </tbody>
          )}

          {!loading && rows.length > 0 && (
            <tfoot className="bg-gray-50 font-semibold border-t">
              <tr>
                <td className="px-4 py-2" colSpan="2">
                  Totals
                </td>
                <td className="px-4 py-2">{totals.totalQty}</td>
                <td className="px-4 py-2">
                  {money(totals.totalValue / totals.totalQty || 0)} avg
                </td>
                <td className="px-4 py-2" colSpan="2">
                  Total Value: {money(totals.totalValue)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <Pagination
        page={page}
        total={total}
        pageSize={perPage}
        onPageChange={setPage}
      />
    </div>
  );
}
