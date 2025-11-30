const API_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/client"
    : "https://api.khmer23shop.store/api/client";

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/* -----------------------------
   🛍️ Place New Order
----------------------------- */
export async function placeOrder(payload) {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Order placement failed");
  return data;
}

/* -----------------------------
   📦 Get All Orders (Client’s own)
----------------------------- */
export async function getOrders() {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: "GET",
    headers: authHeaders(),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch orders");
  return data.orders || [];
}

/* -----------------------------
   🔍 Get Single Order (Track by code)
----------------------------- */
export async function getOrder(orderCode) {
  const res = await fetch(`${API_BASE_URL}/orders/${orderCode}`, {
    method: "GET",
    headers: authHeaders(),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch order details");
  return data.order;
}
export async function downloadReceipt(orderId, orderCode) {
  const res = await fetch(`${API_BASE_URL}/orders/${orderId}/receipt`, {
    method: "GET",
    headers: authHeaders(),
  });

  if (!res.ok) throw new Error("Failed to download receipt");

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `receipt-${orderCode}.pdf`;
  a.click();
  window.URL.revokeObjectURL(url);
}
export async function sendTelegramNotification(message) {
  console.log("🧭 sendTelegramNotification triggered");
  console.log("📤 Sending to:", `${API_BASE_URL}/send-telegram`);
  console.log("📦 Message payload:", { message });

  const res = await fetch(`${API_BASE_URL}/send-telegram`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ message }),
  });

  const data = await res.json();
  console.log("📩 Response from backend:", data);

  if (!res.ok)
    throw new Error(data.message || "Failed to send Telegram message");
  return data;
}

