
import axios from "axios";
const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api"
    : "https://api.khmer23shop.store/api";
function headers(json = true) {
  const h = { Accept: "application/json" };
  if (json) h["Content-Type"] = "application/json";

  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");
  if (token) h.Authorization = `Bearer ${token}`;

  return h;
}

/* ------------------------------------------
   🔁 Universal response handler
------------------------------------------- */
async function handle(res) {
  const contentType = res.headers.get("content-type") || "";
  let body = null;

  try {
    body = contentType.includes("application/json")
      ? await res.json()
      : await res.text();
  } catch {
    body = null;
  }

  if (!res.ok) {
    const msg =
      body?.message || body?.error || `HTTP ${res.status}: ${res.statusText}`;
    const err = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return typeof body === "object" ? body : {};
}

/* ------------------------------------------
   🧩 Utility: Build query string
------------------------------------------- */
function withQuery(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim().length)
      u.searchParams.set(k, v);
  });
  return u.toString();
}

/* ------------------------------------------
   📋 List Stocks (Paginated)
------------------------------------------- */
export async function listStocks({
  q = "",
  page = 1,
  perPage = 10,
  signal,
} = {}) {
  const url = withQuery(`${BASE_URL}/stocks`, {
    q: q || undefined,
    page,
    per_page: perPage,
  });

  const res = await fetch(url, {
    method: "GET",
    headers: headers(false),
    signal,
  });

  return handle(res);
}

/* ------------------------------------------
   📊 Stock Summary Report
------------------------------------------- */
export async function listStockSummary({
  from,
  to,
  q,
  category,
  page = 1,
  perPage = 10,
  signal,
} = {}) {
  const url = new URL(`${BASE_URL}/stock-report`);
  if (from) url.searchParams.set("from", from);
  if (to) url.searchParams.set("to", to);
  if (q) url.searchParams.set("q", q);
  if (category) url.searchParams.set("category", category);
  url.searchParams.set("page", page);
  url.searchParams.set("per_page", perPage);

  const res = await fetch(url, {
    method: "GET",
    headers: headers(false),
    signal,
  });

  return handle(res);
}

/* ------------------------------------------
   ➕ Create Stock
------------------------------------------- */
export async function createStock(payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/stocks`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  return handle(res);
}

/* ------------------------------------------
   📦 Get Stock by ID
------------------------------------------- */
export async function getStock(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/stocks/${id}`, {
    method: "GET",
    headers: headers(false),
    signal,
  });
  return handle(res);
}

/* ------------------------------------------
   ✏️ Update Stock
------------------------------------------- */
export async function updateStock(id, payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/stocks/${id}`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  return handle(res);
}

/* ------------------------------------------
   ❌ Delete Stock
------------------------------------------- */
export async function deleteStock(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/stocks/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });
  return handle(res);
}
