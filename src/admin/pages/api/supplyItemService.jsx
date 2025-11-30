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
      msg = `${msg}: ${body.slice(0, 300)}`;
    const err = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body && typeof body === "object" ? body : {};
}

function withQuery(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).length)
      u.searchParams.set(key, val);
  });
  return u.toString();
}

/* -----------------------------
   📦 List Supply Items
------------------------------ */
export async function listSupplyItems({
  q = "",
  page = 1,
  perPage = 10,
  supply_id,
  product_id,
  signal,
} = {}) {
  const url = withQuery(`${BASE_URL}/supply-items`, {
    q: q || undefined,
    page,
    per_page: perPage,
    supply_id: supply_id || undefined,
    product_id: product_id || undefined,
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

/* CRUD */
export async function getSupplyItem(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/supply-items/${id}`, {
    method: "GET",
    headers: headers(false),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

export async function createSupplyItem(payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/supply-items`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

export async function updateSupplyItem(id, payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/supply-items/${id}`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

export async function deleteSupplyItem(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/supply-items/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}
