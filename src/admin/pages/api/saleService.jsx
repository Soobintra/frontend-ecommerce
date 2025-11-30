import axios from "axios";
const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api"
    : "https://api.khmer23shop.store/api";
function headers(json = true) {
  const h = { Accept: "application/json" };
  if (json) h["Content-Type"] = "application/json";
  const token = localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}
async function handle(res) {
  const contentType = res.headers.get("content-type") || "";
  let body = null;

  try {
    body = contentType.includes("application/json")
      ? await res.json()
      : await res.text();
  } catch {}

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    if (body && typeof body === "object") {
      msg = body.message || body.error || msg;
    } else if (typeof body === "string" && body.trim()) {
      msg = `${msg}: ${body.slice(0, 400)}`;
    }

    const err = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body && typeof body === "object" ? body : {};
}

function withQuery(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).length)
      u.searchParams.set(key, value);
  });
  return u.toString();
}

/** ========================
 * CRUD for Sales / Orders
 * ======================== */

/** ✅ List sales/orders with filters */
export async function listOrders({
  q = "",
  from,
  to,
  channel,
  payment,
  status,
  page = 1,
  perPage = 10,
  signal,
} = {}) {
  const params = {
    q: q || undefined,
    from,
    to,
    channel: channel && channel !== "All" ? channel : undefined,
    payment: payment && payment !== "All" ? payment : undefined,
    status: status && status !== "All" ? status : undefined,
    page,
    per_page: perPage,
  };

  const url = withQuery(`${BASE_URL}/sales`, params);

  const res = await fetch(url, {
    method: "GET",
    headers: headers(false),
    signal,
  });

  const data = await handle(res);
  return data?.data || data;
}

/** ✅ Get single sale/order */
export async function getOrder(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/sales/${id}`, {
    method: "GET",
    headers: headers(false),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

/** ✅ Create a new sale/order */
export async function createOrder(payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/sales`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

/** ✅ Update a sale/order (if supported) */
export async function updateOrder(id, payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/sales/${id}`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

/** ✅ Delete a sale/order (if supported) */
export async function deleteOrder(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/sales/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });
  return handle(res);
}

/** ✅ Optional helpers for backward compatibility */
export { createOrder as createSale };
export { listOrders as listSales };
