import React, { useMemo, useState, useEffect } from "react";
import { Plus, Minus, Trash2, CreditCard, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Breadcrumbs from "../../../components/Breadcrumbs";
import { listProducts } from "../api/productService";
import { createOrder } from "../api/saleService";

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

// Calculate days between today and expiry date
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
  const token = useMemo(() => localStorage.getItem("token"), []);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [tender, setTender] = useState({ method: "Cash", amount: 0 });
  const [paying, setPaying] = useState(false);

  // Auth redirect
  useEffect(() => {
    if (!token) navigate("/auth/sign-in");
  }, [token, navigate]);

  // Load products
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
        const list = Array.isArray(res)
          ? res
          : res?.data?.data || res?.data || [];

        const active = list.filter(
          (p) =>
            p.active === 1 ||
            p.active === "1" ||
            p.active === true ||
            p.active === "true"
        );
        console.log("🧾 Product API response:", res); // ✅ ADD THIS

        console.log("✅ Filtered active:", active); // ✅ ADD THIS
        setProducts(active);
      } catch (err) {
        if (isAbort(err)) return;
        if (err.status === 401) {
          localStorage.removeItem("token");
          navigate("/auth/sign-in");
        } else {
          toast.error("❌ Failed to load products");
          console.error("Failed to load products:", err.message);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => ac.abort();
  }, [query, token, navigate]);

  /* 🧮 Totals */
  const subTotal = useMemo(
    () => cart.reduce((s, l) => s + l.price * l.qty, 0),
    [cart]
  );
  const grandTotal = useMemo(() => subTotal, [subTotal]);

  /* 🛒 Cart Operations */
  function addToCart(p) {
    const daysLeft = daysUntil(p.exp_date);

    if (daysLeft !== null && daysLeft < 0) {
      toast.error(`❌ ${p.name} is expired! Cannot sell.`);
      return;
    }
    if (daysLeft !== null && daysLeft <= 7) {
      toast(`⚠️ ${p.name} is expiring soon (${daysLeft} days left).`, {
        icon: "⚠️",
      });
    }

    const existing = cart.find((i) => i.id === p.id);
    if (existing) {
      setCart((prev) =>
        prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
      );
      toast.success(`🛒 Added another ${p.name}`);
    } else {
      setCart((prev) => [
        ...prev,
        {
          key: uid("line"),
          id: p.id,
          name: p.name,
          price: Number(p.price || 0),
          qty: 1,
        },
      ]);
      toast.success(`✅ ${p.name} added to cart`);
    }
  }

  const inc = (key) =>
    setCart((prev) =>
      prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
    );
  const dec = (key) =>
    setCart((prev) =>
      prev.map((l) =>
        l.key === key ? { ...l, qty: Math.max(1, l.qty - 1) } : l
      )
    );
  const removeLine = (key) => {
    const item = cart.find((l) => l.key === key);
    setCart((prev) => prev.filter((l) => l.key !== key));
    if (item) toast(`🗑️ Removed ${item.name}`, { icon: "❌" });
  };

  /* 💳 Confirm Payment */
  async function confirmPayment() {
    if (cart.length === 0 || paying) return;
    setPaying(true);
    try {
      const payload = {
        sale_date: new Date().toISOString().split("T")[0],
        payment_method: tender.method,
        total_amount: Number(grandTotal),
        items: cart.map((l) => ({
          product_id: l.id,
          quantity: l.qty,
          unit_price: Number(l.price),
        })),
      };

      console.log("🧾 Sending to Laravel:", payload);
      await createOrder(payload);

      toast.success("✅ Sale recorded successfully!");
      setCart([]);
      setPaymentOpen(false);
    } catch (e) {
      console.error("❌ Sale submission failed:", e);
      if (e.status === 422 && e.body?.errors) {
        Object.values(e.body.errors).forEach((msgArr) =>
          toast.error(msgArr[0])
        );
      } else if (e.status === 422 && e.body?.message) {
        toast.error(e.body.message);
      } else if (e.status === 401) {
        localStorage.removeItem("token");
        navigate("/auth/sign-in");
      } else {
        toast.error(e.message || "Failed to submit sale");
      }
    } finally {
      setPaying(false);
    }
  }

  const API_BASE_URL =
    process.env.NODE_ENV === "development"
      ? "http://localhost:8000"
      : "https://api.khmer23shop.store";
  return (
    <div className="space-y-4">
      <Breadcrumbs />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* LEFT — Products */}
        <div className="lg:col-span-2 bg-white border rounded-xl p-4">
          {/* Search */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center bg-gray-50 border rounded-lg px-3 py-2 w-full">
              <Search className="h-4 w-4 text-gray-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="bg-transparent outline-none text-sm w-full"
              />
            </div>
          </div>

          {/* Product grid */}
          {loading ? (
            <div className="text-gray-500 text-sm">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="text-gray-500 text-sm">No products found.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {products.map((p) => {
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
                    <img
                      src={
                        p.image?.startsWith("http")
                          ? p.image
                          : `${API_BASE_URL}${p.image}`
                      }
                      alt={p.name}
                      className="h-24 w-24 rounded-lg object-cover border"
                    />
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-gray-500">
                      {p.size} · {p.color}
                    </div>
                    <div className="mt-1 font-semibold">{money(p.price)}</div>

                    {/* Expiry badge */}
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
          )}
        </div>

        {/* RIGHT — Cart */}
        <div className="bg-white border rounded-xl p-4 flex flex-col">
          <div className="flex justify-between mb-3">
            <h3 className="font-semibold text-lg">Cart ({cart.length})</h3>
            {cart.length > 0 && (
              <button
                onClick={() => {
                  setCart([]);
                  toast("🧹 Cart cleared");
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear
              </button>
            )}
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto max-h-[55vh]">
            {cart.length === 0 ? (
              <div className="text-gray-500 text-sm text-center mt-10">
                Add items to cart
              </div>
            ) : (
              cart.map((l) => (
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
              ))
            )}
          </div>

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

/* Small Components */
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
