import React, { useMemo, useState, useEffect } from "react";
import {
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Search,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Breadcrumbs from "../../../components/Breadcrumbs";
import { listProducts } from "../api/productService";
import { createSale } from "../api/saleService";

function money(n) {
  return "$" + (Number(n) || 0).toFixed(2);
}
function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}
function isAbort(err) {
  return err?.name === "AbortError" || err?.message?.includes("aborted");
}

// Calculate days between today and exp_date
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(dateStr);
  exp.setHours(0, 0, 0, 0);
  return Math.floor((exp - today) / (1000 * 60 * 60 * 24));
}

export default function Orders() {
  const navigate = useNavigate();
  const token = useMemo(() => localStorage.getItem("access_token"), []);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [tender, setTender] = useState({ method: "Cash", amount: 0 });

  // === Fetch Products ===
  useEffect(() => {
    if (!token) return;
    const ac = new AbortController();
    (async () => {
      try {
        setLoading(true);
        const res = await listProducts({
          q: query,
          page: 1,
          perPage: 200,
          withStock: true,
          signal: ac.signal,
        });
        // Only active products
        const active = (res.data || []).filter((p) => p.active === 1);
        setProducts(active);
      } catch (err) {
        if (isAbort(err)) return;
      } finally {
        setLoading(false);
      }
    })();
    return () => ac.abort();
  }, [query, token, navigate]);

  // === Totals ===
  const subTotal = useMemo(
    () => cart.reduce((s, l) => s + l.price * l.qty, 0),
    [cart]
  );
  const grandTotal = subTotal;

  // === Cart Operations ===
  function addToCart(p) {
    const daysLeft = daysUntil(p.exp_date);
    if (daysLeft !== null && daysLeft < 0) {
      alert(`❌ Cannot add "${p.name}" — product has expired!`);
      return;
    }
    if (daysLeft !== null && daysLeft <= 7) {
      alert(`⚠️ "${p.name}" is expiring soon (${daysLeft} days left).`);
    }

    const key = uid("line");
    setCart((prev) => [
      ...prev,
      { key, id: p.id, name: p.name, price: Number(p.price || 0), qty: 1 },
    ]);
  }

  function inc(key) {
    setCart((prev) =>
      prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
    );
  }
  function dec(key) {
    setCart((prev) =>
      prev.map((l) =>
        l.key === key ? { ...l, qty: Math.max(1, l.qty - 1) } : l
      )
    );
  }
  function removeLine(key) {
    setCart((prev) => prev.filter((l) => l.key !== key));
  }

  // === Submit Order ===
  async function confirmPayment() {
    if (cart.length === 0 || paying) return;
    setPaying(true);
    try {
      const payload = {
        sale_date: new Date().toISOString(),
        payment_method: tender.method,
        total_amount: Number(grandTotal),
        items: cart.map((l) => ({
          product_id: l.id,
          quantity: l.qty,
          unit_price: Number(l.price),
        })),
      };
      await createSale(payload);
      alert("✅ Sale recorded successfully!");
      setCart([]);
      setPaymentOpen(false);
    } catch (e) {
      console.error(e);
      alert("❌ Failed to save sale.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="space-y-4">
      <Breadcrumbs />

      {/* Search bar */}
      <div className="flex items-center gap-2">
        <div className="flex items-center bg-white border rounded-lg px-3 py-2">
          <Search className="h-4 w-4 text-gray-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="bg-transparent outline-none text-sm"
          />
        </div>
      </div>

      {/* Product List */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
        {loading && <div>Loading products...</div>}
        {!loading &&
          products.map((p) => {
            const daysLeft = daysUntil(p.exp_date);
            const isExpired = daysLeft !== null && daysLeft < 0;
            const expiringSoon =
              daysLeft !== null && daysLeft <= 7 && daysLeft >= 0;

            return (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={isExpired}
                className={`bg-white border rounded-xl p-3 text-left hover:shadow transition relative ${
                  isExpired ? "opacity-60 cursor-not-allowed" : ""
                }`}
              >
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-gray-500">
                  {p.size} · {p.color}
                </div>
                <div className="mt-1 font-semibold">{money(p.price)}</div>

                {/* Expiry Info */}
                {p.exp_date && (
                  <div className="mt-1 text-xs">
                    <span
                      className={`inline-block px-2 py-0.5 rounded ${
                        isExpired
                          ? "bg-red-100 text-red-600"
                          : expiringSoon
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {isExpired
                        ? "Expired"
                        : expiringSoon
                        ? `Expiring in ${daysLeft}d`
                        : `Exp: ${p.exp_date}`}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
      </div>

      {/* Cart */}
      <div className="bg-white border rounded-xl p-3">
        <div className="flex justify-between mb-2">
          <h3 className="font-semibold text-lg">Cart ({cart.length})</h3>
          <button
            onClick={() => setCart([])}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Clear
          </button>
        </div>

        {cart.map((l) => (
          <div
            key={l.key}
            className="flex justify-between items-center border-t py-2"
          >
            <div>
              <div className="font-medium">{l.name}</div>
              <div className="text-xs text-gray-500">
                {l.qty} × {money(l.price)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => dec(l.key)}
                className="px-2 border rounded"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                onClick={() => inc(l.key)}
                className="px-2 border rounded"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                onClick={() => removeLine(l.key)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {/* Totals */}
        <div className="mt-3 border-t pt-3 text-sm space-y-1">
          <Row label="Subtotal" value={money(subTotal)} />
          <Row label={<b>Total</b>} value={<b>{money(grandTotal)}</b>} />
        </div>

        <button
          onClick={() => setPaymentOpen(true)}
          className="mt-3 w-full bg-indigo-600 text-white py-2 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
          disabled={cart.length === 0}
        >
          <CreditCard className="h-4 w-4" /> Pay {money(grandTotal)}
        </button>
      </div>

      {/* Payment Modal */}
      {paymentOpen && (
        <Modal title="Confirm Payment" onClose={() => setPaymentOpen(false)}>
          <div className="space-y-3 text-sm">
            <Row label="Total" value={money(grandTotal)} />
            <div className="flex justify-between items-center">
              <label>Method</label>
              <select
                value={tender.method}
                onChange={(e) =>
                  setTender((t) => ({ ...t, method: e.target.value }))
                }
                className="border rounded px-2 py-1"
              >
                <option>Cash</option>
                <option>Card</option>
                <option>Bank</option>
              </select>
            </div>
            <div className="flex justify-between items-center">
              <label>Tendered</label>
              <input
                type="number"
                value={tender.amount}
                onChange={(e) =>
                  setTender((t) => ({ ...t, amount: Number(e.target.value) }))
                }
                className="border rounded px-2 py-1 w-32 text-right"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPaymentOpen(false)}
                className="px-3 py-2 rounded-lg border"
              >
                Cancel
              </button>
              <button
                onClick={confirmPayment}
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
                disabled={
                  paying ||
                  (tender.method === "Cash" && tender.amount < grandTotal)
                }
              >
                {paying ? "Submitting..." : `Pay ${money(grandTotal)}`}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-center">
      <div className="text-gray-600">{label}</div>
      <div>{value}</div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-xl rounded-2xl shadow-xl border p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
