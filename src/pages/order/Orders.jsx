import React, { useMemo, useState, useEffect } from "react";
import { Plus, Minus, Trash2, Tag, Percent, CreditCard, Receipt, Save, Search, User, StickyNote, Printer, Package } from "lucide-react";
import Breadcrumbs from "../../components/Breadcrumbs";
import Pagination from "../../components/Pagination";
// Optional toasts (comment out if not using)
// import { useToast } from "../../components/ToastProvider";

/* ----------------------- Sample Catalog ----------------------- */
const categories = ["All", "Coffee", "Tea", "Bakery", "Merch"];

const catalog = [
  { id: "P-1001", name: "Americano",       category: "Coffee", price: 2.5,   image: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=400&q=80" },
  { id: "P-1002", name: "Latte",           category: "Coffee", price: 3.2,   image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80" },
  { id: "P-1003", name: "Cappuccino",      category: "Coffee", price: 3.0,   image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&q=80" },
  { id: "P-1004", name: "Cold Brew",       category: "Coffee", price: 3.4,   image: "https://images.unsplash.com/photo-1517705008128-361805f42e86?w=400&q=80" },
  { id: "P-2001", name: "Matcha Latte",    category: "Tea",    price: 3.1,   image: "https://images.unsplash.com/photo-1545665277-5937489579f2?w=400&q=80" },
  { id: "P-2002", name: "Jasmine Tea",     category: "Tea",    price: 2.0,   image: "https://images.unsplash.com/photo-1523905330026-b8bd1f5f320e?w=400&q=80" },
  { id: "P-3001", name: "Almond Croissant",category: "Bakery", price: 2.1,   image: "https://images.unsplash.com/photo-1536520002442-39764a41e967?w=400&q=80" },
  { id: "P-3002", name: "Blueberry Muffin",category: "Bakery", price: 1.8,   image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&q=80" },
  { id: "P-4001", name: "Cafe Mug",        category: "Merch",  price: 8.5,   image: "https://images.unsplash.com/photo-1517705008128-361805f42e86?w=400&q=80" },
];

/* ----------------------- Helpers ----------------------- */
function money(n) { return "$" + (n ?? 0).toFixed(2); }
function uid(prefix) { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`; }

const DEFAULT_TAX_RATE = 0.1; // 10%

/* ----------------------- Main Page ----------------------- */
export default function Orders() {
  // const toast = useToast(); // Optional
  const [activeCat, setActiveCat] = useState("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // cart lines: {key,id,name,price,qty,mods:[],note,discountType:null|'%','$',discountValue:0}
  const [cart, setCart] = useState([]);
  const [orderNoteOpen, setOrderNoteOpen] = useState(false);
  const [lineNoteKey, setLineNoteKey] = useState(null);
  const [modKey, setModKey] = useState(null);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [promo, setPromo] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);

  const [orderDiscount, setOrderDiscount] = useState({ type: null, value: 0 }); // {type:'%'|'$', value:number}
  const [serviceChargePct, setServiceChargePct] = useState(0);
  const [taxEnabled, setTaxEnabled] = useState(true);
  const [taxRate, setTaxRate] = useState(DEFAULT_TAX_RATE);

  const [orderNote, setOrderNote] = useState("");
  const [customer, setCustomer] = useState(null); // {id,name,phone}

  const [held, setHeld] = useState([]); // held orders
  const [tender, setTender] = useState({ method: "Cash", amount: 0 });

  // Filtering catalog
  const grid = useMemo(() => {
    const q = query.toLowerCase().trim();
    return catalog.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q);
      const matchCat = activeCat === "All" || p.category === activeCat;
      return matchQ && matchCat;
    });
  }, [activeCat, query]);

  const totalPages = Math.max(1, Math.ceil(grid.length / pageSize));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [grid.length, page, totalPages]);
  const paged = grid.slice((page - 1) * pageSize, page * pageSize);

  // Cart ops
  function addToCart(p) {
    // create a unique line key so the same product with different mods can coexist
    const key = uid("line");
    setCart((prev) => [{ key, id: p.id, name: p.name, price: p.price, qty: 1, mods: [], note: "", discountType: null, discountValue: 0 }, ...prev]);
    // toast?.info?.(`Added “${p.name}”`);
  }
  function inc(key) { setCart((prev) => prev.map((l) => l.key === key ? { ...l, qty: l.qty + 1 } : l)); }
  function dec(key) { setCart((prev) => prev.map((l) => l.key === key ? { ...l, qty: Math.max(1, l.qty - 1) } : l)); }
  function removeLine(key) {
    const line = cart.find((l) => l.key === key);
    setCart((prev) => prev.filter((l) => l.key !== key));
    // if (line) toast?.success?.(`Removed “${line.name}”`);
  }

  // Promo (example: CAFE10 = 10% off; MUG5 = $5 off when cart has a Mug)
  function applyPromo() {
    const code = promo.trim().toUpperCase();
    if (!code) return;
    let applied = null;
    if (code === "CAFE10") applied = { type: "%", value: 10, label: "CAFE10 - 10% off" };
    if (code === "MUG5" && cart.some((l) => l.name.toLowerCase().includes("mug")))
      applied = { type: "$", value: 5, label: "MUG5 - $5 off (mug)" };
    setAppliedPromo(applied);
    // toast?.success?.(applied ? `Promo applied: ${applied.label}` : "Invalid promo");
  }
  function clearPromo() { setAppliedPromo(null); setPromo(""); }

  // Totals
  const subTotal = useMemo(() => cart.reduce((s, l) => s + l.price * l.qty - lineDiscount(l), 0), [cart]);
  const orderDiscountAmt = useMemo(() => calcDiscount(orderDiscount, subTotal), [orderDiscount, subTotal]);
  const promoAmt = useMemo(() => calcDiscount(appliedPromo, Math.max(0, subTotal - orderDiscountAmt)), [appliedPromo, subTotal, orderDiscountAmt]);
  const serviceChargeAmt = useMemo(() => ((subTotal - orderDiscountAmt - promoAmt) * (serviceChargePct / 100)), [subTotal, orderDiscountAmt, promoAmt, serviceChargePct]);
  const taxableBase = useMemo(() => Math.max(0, subTotal - orderDiscountAmt - promoAmt + serviceChargeAmt), [subTotal, orderDiscountAmt, promoAmt, serviceChargeAmt]);
  const taxAmt = useMemo(() => (taxEnabled ? taxableBase * taxRate : 0), [taxEnabled, taxableBase, taxRate]);
  const grandTotal = useMemo(() => round2(taxableBase + taxAmt), [taxableBase, taxAmt]);

  function lineDiscount(l) { return calcDiscount({ type: l.discountType, value: l.discountValue }, l.price * l.qty); }
  function calcDiscount(d, base) {
    if (!d || !d.type || !d.value) return 0;
    if (d.type === "%") return round2(base * (d.value / 100));
    if (d.type === "$") return Math.min(round2(d.value), base);
    return 0;
  }
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function clearCart() {
    setCart([]);
    setOrderDiscount({ type: null, value: 0 });
    setServiceChargePct(0);
    setOrderNote("");
    setCustomer(null);
    setAppliedPromo(null);
    setPromo("");
    // toast?.info?.("Cart cleared");
  }

  // Hold/Resume
  function holdOrder() {
    if (cart.length === 0) return;
    const ticket = {
      id: uid("HOLD"),
      time: new Date().toISOString(),
      cart, orderDiscount, serviceChargePct, taxEnabled, taxRate, orderNote, customer, appliedPromo
    };
    setHeld((prev) => [ticket, ...prev]);
    clearCart();
    // toast?.success?.("Order held");
  }
  function resumeOrder(id) {
    const t = held.find((x) => x.id === id);
    if (!t) return;
    setCart(t.cart);
    setOrderDiscount(t.orderDiscount);
    setServiceChargePct(t.serviceChargePct);
    setTaxEnabled(t.taxEnabled);
    setTaxRate(t.taxRate);
    setOrderNote(t.orderNote);
    setCustomer(t.customer);
    setAppliedPromo(t.appliedPromo ?? null);
    setHeld((prev) => prev.filter((x) => x.id !== id));
    // toast?.success?.("Order resumed");
  }

  // Payment
  function openPayment() {
    if (cart.length === 0) return;
    setTender({ method: "Cash", amount: grandTotal });
    setPaymentOpen(true);
  }
  function confirmPayment() {
    // Here you’d persist the order to backend
    // toast?.success?.(`Paid ${tender.method} ${money(tender.amount)} — Change ${money(tender.amount - grandTotal)}`);
    window.print(); // quick “receipt”
    clearCart();
    setPaymentOpen(false);
  }

  /* ----------------------- Render ----------------------- */
  return (
    <div className="space-y-4">
      <Breadcrumbs />

      {/* Top bar: search + categories + held orders */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2">
          <div className="flex items-center gap-2 bg-white border rounded-lg px-3 py-2">
            <Search className="h-4 w-4 text-gray-500" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search menu…"
              className="bg-transparent outline-none text-sm"
            />
          </div>
          <div className="hidden md:flex items-center gap-1 bg-white border rounded-lg px-2 py-1">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => { setActiveCat(c); setPage(1); }}
                className={`px-3 py-1 rounded-md text-sm ${activeCat === c ? "bg-indigo-600 text-white" : "hover:bg-gray-100"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={holdOrder} className="px-3 py-2 rounded-lg border inline-flex items-center gap-2">
            <Save className="h-4 w-4" /> Hold
          </button>
          <div className="relative">
            <details className="group">
              <summary className="px-3 py-2 rounded-lg border cursor-pointer inline-flex items-center gap-2 list-none">
                <Package className="h-4 w-4" /> Held ({held.length})
              </summary>
              <div className="absolute right-0 z-20 mt-2 bg-white border rounded-lg shadow min-w-[250px] p-2">
                {held.length === 0 && <div className="text-sm text-gray-500 px-2 py-2">No held orders</div>}
                {held.map((h) => (
                  <button key={h.id} onClick={() => resumeOrder(h.id)} className="w-full text-left px-3 py-2 rounded hover:bg-gray-50 text-sm">
                    {h.id} — {new Date(h.time).toLocaleTimeString()}
                  </button>
                ))}
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Product grid */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {paged.map((p) => (
              <button key={p.id} onClick={() => addToCart(p)} className="bg-white border rounded-xl overflow-hidden hover:shadow transition text-left">
                <img src={p.image} alt={p.name} className="h-28 w-full object-cover" />
                <div className="p-3">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-gray-500">{p.category}</div>
                  <div className="mt-1 font-semibold">{money(p.price)}</div>
                </div>
              </button>
            ))}
          </div>

          <Pagination page={page} total={grid.length} pageSize={pageSize} onPageChange={setPage} />
        </div>

        {/* Cart */}
        <div className="bg-white border rounded-xl p-3 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div className="text-lg font-semibold">Cart ({cart.length})</div>
            <button onClick={clearCart} className="text-sm text-gray-500 hover:text-gray-700">Clear</button>
          </div>

          <div className="divide-y max-h-[50vh] overflow-auto">
            {cart.map((l) => (
              <div key={l.key} className="py-2 flex gap-2">
                <div className="flex-1">
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-gray-500">{money(l.price)} · {l.qty}x</div>

                  {/* item actions */}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button onClick={() => dec(l.key)} className="px-2 py-1 rounded-md border inline-flex items-center gap-1"><Minus className="h-4 w-4" />Qty</button>
                    <button onClick={() => inc(l.key)} className="px-2 py-1 rounded-md border inline-flex items-center gap-1"><Plus className="h-4 w-4" />Qty</button>
                    <button onClick={() => setLineNoteKey(l.key)} className="px-2 py-1 rounded-md border inline-flex items-center gap-1"><StickyNote className="h-4 w-4" />Note</button>
                    <button onClick={() => setModKey(l.key)} className="px-2 py-1 rounded-md border inline-flex items-center gap-1"><Tag className="h-4 w-4" />Mods</button>
                    <button onClick={() => setDiscountOpen(l.key)} className="px-2 py-1 rounded-md border inline-flex items-center gap-1"><Percent className="h-4 w-4" />Disc</button>
                  </div>

                  {/* line notes / discounts summary */}
                  <div className="text-xs text-gray-600 mt-1">
                    {l.note && <div>Note: {l.note}</div>}
                    {l.discountType && l.discountValue > 0 && (
                      <div>Line Discount: {l.discountType === "%" ? `${l.discountValue}%` : money(l.discountValue)}</div>
                    )}
                    {l.mods?.length > 0 && <div>Mods: {l.mods.join(", ")}</div>}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-medium">{money(l.price * l.qty - lineDiscount(l))}</div>
                  <button onClick={() => removeLine(l.key)} className="inline-flex items-center gap-1 text-red-600 hover:bg-red-50 p-1 rounded-md"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}

            {cart.length === 0 && (
              <div className="py-10 text-center text-gray-500">Add items to cart</div>
            )}
          </div>

          {/* Promo + customer + order note */}
          <div className="mt-3 grid grid-cols-1 gap-2">
            <div className="flex gap-2">
              <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Promo code" className="flex-1 border rounded-lg px-3 py-2" />
              {appliedPromo ? (
                <button onClick={clearPromo} className="px-3 py-2 rounded-lg border">Remove</button>
              ) : (
                <button onClick={applyPromo} className="px-3 py-2 rounded-lg border">Apply</button>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setCustomerOpen(true)} className="px-3 py-2 rounded-lg border inline-flex items-center gap-2">
                <User className="h-4 w-4" /> {customer ? customer.name : "Customer"}
              </button>
              <button onClick={() => setOrderNoteOpen(true)} className="px-3 py-2 rounded-lg border inline-flex items-center gap-2">
                <StickyNote className="h-4 w-4" /> {orderNote ? "Edit Note" : "Add Note"}
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-4 space-y-1 text-sm">
            <Row label="Subtotal" value={money(subTotal)} />
            <Row
              label={<>Order Discount {orderDiscount.type ? <span className="text-xs text-gray-500">({orderDiscount.type === "%" ? `${orderDiscount.value}%` : money(orderDiscount.value)})</span> : null}</>}
              value={"-" + money(orderDiscountAmt)}
            />
            <Row label={appliedPromo ? `Promo (${appliedPromo.label})` : "Promo"} value={"-" + money(promoAmt)} />
            <div className="flex items-center justify-between">
              <label className="text-gray-600">Service Charge</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="1"
                  value={serviceChargePct}
                  onChange={(e) => setServiceChargePct(Number(e.target.value))}
                  className="w-16 border rounded px-2 py-1 text-right"
                />
                <span className="text-gray-500">%</span>
              </div>
            </div>
            <Row label="Service Charge Amt" value={money(serviceChargeAmt)} />
            <div className="flex items-center justify-between">
              <label className="text-gray-600">Tax</label>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={taxEnabled} onChange={(e) => setTaxEnabled(e.target.checked)} />
                <input type="number" step="0.1" value={taxRate * 100} onChange={(e) => setTaxRate(Number(e.target.value) / 100)} className="w-16 border rounded px-2 py-1 text-right" />
                <span className="text-gray-500">%</span>
              </div>
            </div>
            <Row label="Tax Amount" value={money(taxAmt)} />
            <Row label={<b>Total</b>} value={<b>{money(grandTotal)}</b>} />
          </div>

          {/* Actions */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => setDiscountOpen("ORDER")} className="px-3 py-2 rounded-lg border inline-flex items-center justify-center gap-2">
              <Percent className="h-4 w-4" /> Order Discount
            </button>
            <button onClick={openPayment} className="px-3 py-2 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center gap-2 disabled:opacity-50" disabled={cart.length === 0}>
              <CreditCard className="h-4 w-4" /> Pay {money(grandTotal)}
            </button>
            <button onClick={() => window.print()} className="px-3 py-2 rounded-lg border inline-flex items-center justify-center gap-2">
              <Printer className="h-4 w-4" /> Print
            </button>
            <button onClick={() => exportCSV(cart)} className="px-3 py-2 rounded-lg border inline-flex items-center justify-center gap-2">
              <Receipt className="h-4 w-4" /> Export
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {orderNoteOpen && (
        <Modal title="Order note" onClose={() => setOrderNoteOpen(false)}>
          <textarea value={orderNote} onChange={(e) => setOrderNote(e.target.value)} className="w-full border rounded-lg p-3" rows={5} placeholder="Message for barista, etc." />
          <div className="mt-3 flex justify-end gap-2">
            <button className="px-3 py-2 rounded-lg border" onClick={() => setOrderNoteOpen(false)}>Close</button>
          </div>
        </Modal>
      )}

      {/* Line note */}
      {lineNoteKey && (
        <Modal title="Item note" onClose={() => setLineNoteKey(null)}>
          <ItemNote
            line={cart.find((l) => l.key === lineNoteKey)}
            onSave={(note) => {
              setCart((prev) => prev.map((l) => l.key === lineNoteKey ? { ...l, note } : l));
              setLineNoteKey(null);
            }}
          />
        </Modal>
      )}

      {/* Modifiers (simple demo) */}
      {modKey && (
        <Modal title="Modifiers" onClose={() => setModKey(null)}>
          <ItemMods
            line={cart.find((l) => l.key === modKey)}
            onSave={(mods, priceDelta) => {
              setCart((prev) => prev.map((l) => l.key === modKey ? { ...l, mods, price: round2((catalog.find(p => p.id === l.id)?.price ?? l.price) + priceDelta) } : l));
              setModKey(null);
            }}
          />
        </Modal>
      )}

      {/* Discounts */}
      {!!discountOpen && (
        <Modal title={discountOpen === "ORDER" ? "Order Discount" : "Line Discount"} onClose={() => setDiscountOpen(false)}>
          <DiscountForm
            initial={discountOpen === "ORDER" ? orderDiscount : cart.find(l => l.key === discountOpen)}
            isOrder={discountOpen === "ORDER"}
            onSave={(d) => {
              if (discountOpen === "ORDER") setOrderDiscount(d);
              else setCart((prev) => prev.map((l) => l.key === discountOpen ? { ...l, discountType: d.type, discountValue: d.value } : l));
              setDiscountOpen(false);
            }}
          />
        </Modal>
      )}

      {/* Customer */}
      {customerOpen && (
        <Modal title="Customer" onClose={() => setCustomerOpen(false)}>
          <CustomerPicker
            selected={customer}
            onSave={(c) => { setCustomer(c); setCustomerOpen(false); }}
          />
        </Modal>
      )}

      {/* Payment */}
      {paymentOpen && (
        <Modal title="Payment" onClose={() => setPaymentOpen(false)}>
          <PaymentForm
            total={grandTotal}
            tender={tender}
            setTender={setTender}
            onConfirm={confirmPayment}
          />
        </Modal>
      )}
    </div>
  );
}

/* ----------------------- Small bits ----------------------- */
function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-gray-100">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* --- Item note --- */
function ItemNote({ line, onSave }) {
  const [note, setNote] = useState(line?.note ?? "");
  return (
    <>
      <textarea rows={4} className="w-full border rounded-lg p-2" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="mt-3 flex justify-end gap-2">
        <button className="px-3 py-2 rounded-lg border" onClick={() => onSave(note)}>Save</button>
      </div>
    </>
  );
}

/* --- Simple modifiers (size + milk) with price delta demo --- */
function ItemMods({ line, onSave }) {
  const [size, setSize] = useState("M"); // S/M/L
  const [milk, setMilk] = useState("Regular");
  const delta =
    (size === "S" ? -0.2 : size === "M" ? 0 : 0.3) + // size delta
    (milk === "Almond" ? 0.2 : milk === "Oat" ? 0.3 : 0); // milk delta

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-600 mb-1">Size</label>
          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="S">Small (-$0.20)</option>
            <option value="M">Medium</option>
            <option value="L">Large (+$0.30)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Milk</label>
          <select
            value={milk}
            onChange={(e) => setMilk(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option>Regular</option>
            <option>Almond (+$0.20)</option>
            <option>Oat (+$0.30)</option>
          </select>
        </div>
      </div>

      <div className="mt-3 text-sm text-gray-700">
        Price change: {delta >= 0 ? "+" : "-"}${Math.abs(delta).toFixed(2)}
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <button
          className="px-3 py-2 rounded-lg border"
          onClick={() => onSave([`Size: ${size}`, `Milk: ${milk}`], delta)}
        >
          Save
        </button>
      </div>
    </>
  );
}

/* --- Discounts (order or line) --- */
function DiscountForm({ initial, isOrder, onSave }) {
  const [type, setType] = useState(
    isOrder ? initial?.type ?? null : initial?.discountType ?? null
  );
  const [value, setValue] = useState(
    isOrder ? initial?.value ?? 0 : initial?.discountValue ?? 0
  );

  function submit(e) {
    e.preventDefault();
    const v = Number(value) || 0;
    if (!type || v <= 0) return onSave({ type: null, value: 0 });
    onSave({ type, value: v });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setType("%")}
          className={`px-3 py-2 rounded-lg border ${
            type === "%" ? "bg-indigo-600 text-white" : ""
          }`}
        >
          %
        </button>
        <button
          type="button"
          onClick={() => setType("$")}
          className={`px-3 py-2 rounded-lg border ${
            type === "$" ? "bg-indigo-600 text-white" : ""
          }`}
        >
          $
        </button>
        <button
          type="button"
          onClick={() => {
            setType(null);
            setValue(0);
          }}
          className="px-3 py-2 rounded-lg border"
        >
          Clear
        </button>
      </div>

      <div>
        <label className="block text-xs text-gray-600 mb-1">
          {type === "%" ? "Percent" : type === "$" ? "Amount" : "Value"}
        </label>
        <input
          type="number"
          step="0.01"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
          placeholder={type === "%" ? "e.g. 10" : "e.g. 2.50"}
          disabled={!type}
        />
      </div>

      <div className="flex justify-end gap-2">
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

/* --- Customer picker / quick create --- */
function CustomerPicker({ selected, onSave }) {
  const suggestions = [
    { id: "CUST-1", name: "Walk-in", phone: "" },
    { id: "CUST-2", name: "Mobile Order", phone: "" },
    { id: "CUST-3", name: "Company X", phone: "012 345 678" },
  ];
  const [form, setForm] = useState(selected ?? { id: "", name: "", phone: "" });

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xs text-gray-600 mb-2">Quick select</div>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((c) => (
            <button
              key={c.id}
              onClick={() => setForm(c)}
              className="px-3 py-2 rounded-lg border hover:bg-gray-50"
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-600 mb-1">Name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
            placeholder="Customer name"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Phone</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
            placeholder="Phone"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          className="px-3 py-2 rounded-lg bg-indigo-600 text-white"
          onClick={() =>
            onSave({ id: form.id || `CUST-${Date.now()}`, ...form })
          }
        >
          Use Customer
        </button>
      </div>
    </div>
  );
}

/* --- Payment --- */
function PaymentForm({ total, tender, setTender, onConfirm }) {
  const methods = ["Cash", "Card", "Bank"];
  const change = (tender.amount || 0) - total;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-gray-600 mb-1">Method</label>
          <select
            value={tender.method}
            onChange={(e) => setTender({ ...tender, method: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
          >
            {methods.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Tendered</label>
          <input
            type="number"
            step="0.01"
            value={tender.amount}
            onChange={(e) =>
              setTender({ ...tender, amount: Number(e.target.value) })
            }
            className="w-full border rounded-lg px-3 py-2 text-right"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Total</label>
          <input
            value={`$${total.toFixed(2)}`}
            readOnly
            className="w-full border rounded-lg px-3 py-2 bg-gray-50 text-right"
          />
        </div>
      </div>

      <div className="text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Change Due</span>
          <span
            className={`${change >= 0 ? "text-green-700" : "text-red-700"}`}
          >
            ${Math.abs(change).toFixed(2)} {change < 0 ? "(short)" : ""}
          </span>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onConfirm}
          className="px-3 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
          disabled={tender.method === "Cash" && tender.amount < total}
        >
          Confirm Payment
        </button>
      </div>
    </div>
  );
}

/* --- CSV export of current cart --- */
function exportCSV(lines) {
  if (!lines?.length) return;
  const headers = [
    "Item",
    "Qty",
    "UnitPrice",
    "LineDiscount",
    "LineTotal",
    "Note",
    "Mods",
  ];
  const rows = lines.map((l) => {
    const base = l.price * l.qty;
    const disc =
      l.discountType && l.discountValue
        ? l.discountType === "%"
          ? base * (l.discountValue / 100)
          : Math.min(l.discountValue, base)
        : 0;
    const total = base - disc;
    return [
      l.name,
      l.qty,
      l.price.toFixed(2),
      disc.toFixed(2),
      total.toFixed(2),
      (l.note || "").replace(/\n/g, " "),
      (l.mods || []).join("; "),
    ];
  });

  const csv = [
    headers.join(","),
    ...rows.map((r) => r.map((c) => JSON.stringify(c)).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `order_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
