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
  if (token) h["Authorization"] = `Bearer ${token}`;

  return h;
}

/* -----------------------------
   Unified API response handler
------------------------------ */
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
    if (body && typeof body === "object")
      msg = body.message || body.error || msg;
    else if (typeof body === "string" && body.trim())
      msg = `${msg}: ${body.slice(0, 400)}`;

    const err = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body && typeof body === "object" ? body : {};
}

/* -----------------------------
   Helper: build URL with query params
------------------------------ */
function withQuery(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).length)
      u.searchParams.set(key, val);
  });
  return u.toString();
}

/* -----------------------------
   📋 List Promotions
------------------------------ */
export async function listPromotions({
  q = "",
  page = 1,
  perPage = 10,
  active,
  signal,
} = {}) {
  const url = withQuery(`${BASE_URL}/promotions`, {
    q: q || undefined,
    page,
    per_page: perPage,
    active: active ?? undefined,
  });

  const res = await fetch(url, {
    method: "GET",
    headers: headers(false),
    signal,
  });

  const data = await handle(res);
  return {
    data: Array.isArray(data?.data) ? data.data : [],
    meta: data?.meta || {},
  };
}

/* -----------------------------
   🔍 Get Promotion by ID
------------------------------ */
export async function getPromotion(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/promotions/${id}`, {
    method: "GET",
    headers: headers(false),
    signal,
  });

  const data = await handle(res);
  return data?.data || data;
}

/* -----------------------------
   ➕ Create Promotion
------------------------------ */
export async function createPromotion(payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/promotions`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });

  const data = await handle(res);
  return data?.data || data;
}

/* -----------------------------
   ✏️ Update Promotion
------------------------------ */
export async function updatePromotion(id, payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/promotions/${id}`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });

  const data = await handle(res);
  return data?.data || data;
}

/* -----------------------------
   ❌ Delete Promotion
------------------------------ */
export async function deletePromotion(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/promotions/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });

  const data = await handle(res);
  return data?.data || data;
}
