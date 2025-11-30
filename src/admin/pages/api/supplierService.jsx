import axios from "axios";
const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api"
    : "https://api.khmer23shop.store/api";
function headers(json = true) {
  const h = { Accept: "application/json" };
  if (json) h["Content-Type"] = "application/json";

  // token consistency (use access_token everywhere)
  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;

  return h;
}

/* -----------------------------
   Response Handler
------------------------------ */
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

/* -----------------------------
   Helper: withQuery()
------------------------------ */
function withQuery(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).length)
      u.searchParams.set(key, value);
  });
  return u.toString();
}

/* -----------------------------
   🧾 List Suppliers
------------------------------ */
export async function listSuppliers({
  q = "",
  active,
  page = 1,
  perPage = 10,
  signal,
} = {}) {
  const params = {
    q: q || undefined,
    page,
    per_page: perPage,
    active: typeof active === "boolean" ? (active ? 1 : 0) : undefined,
  };

  const url = withQuery(`${BASE_URL}/suppliers`, params);
  const res = await fetch(url, {
    method: "GET",
    headers: headers(false),
    signal,
  });

  return handle(res); // returns either {data, meta} or []
}

/* -----------------------------
   📦 Get Supplier by ID
------------------------------ */
export async function getSupplier(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/suppliers/${id}`, {
    method: "GET",
    headers: headers(false),
    signal,
  });
  return handle(res);
}

/* -----------------------------
   ➕ Create Supplier
------------------------------ */
export async function createSupplier(payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/suppliers`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  return handle(res);
}

/* -----------------------------
   ✏️ Update Supplier
------------------------------ */
export async function updateSupplier(id, payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/suppliers/${id}`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  return handle(res);
}

/* -----------------------------
   ❌ Delete Supplier
------------------------------ */
export async function deleteSupplier(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/suppliers/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });
  return handle(res);
}

/* -----------------------------
   🧮 Helper
------------------------------ */
export function supplierDisplayName(s) {
  if (!s) return "-";
  return s.name ? `${s.name}${s.code ? ` (${s.code})` : ""}` : "-";
}
