// src/admin/pages/api/productService.jsx
const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/admin" 
    : "https://api.khmer23shop.store/api/admin";

/* ===== Helpers ===== */
function headers(json = true) {
  const h = { Accept: "application/json" };
  const token = localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;
  if (json) h["Content-Type"] = "application/json";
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
      msg = `${msg}: ${body.slice(0, 400)}`;
    const err = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body && typeof body === "object" ? body : {};
}

function withQuery(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).length)
      u.searchParams.set(k, v);
  });
  return u.toString();
}

/* ===== API ===== */
export async function listProducts({
  q = "",
  category,
  categoryId,
  unitId,
  active,
  page = 1,
  perPage = 10,
  withStock,
  signal,
} = {}) {
  const params = {
    q: q || undefined,
    page,
    per_page: perPage,
    unit_id: unitId || undefined,
    active: typeof active === "boolean" ? (active ? 1 : 0) : undefined,
    include: withStock ? "stock" : undefined,
  };
  if (categoryId) params.category_id = categoryId;
  else if (category) params.category = category;

  const url = withQuery(`${BASE_URL}/products`, params);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: headers(false),
      signal,
    });
    return await handle(res);
  } catch (err) {
    if (err.name === "AbortError") return { data: [], meta: { total: 0 } };
    throw err;
  }
}

export async function getProduct(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/products/${id}`, {
    method: "GET",
    headers: headers(false),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

/* createProduct/updateProduct accept either FormData (file upload) or plain object */
export async function createProduct(payload, { signal } = {}) {
  const isFormData = payload instanceof FormData;
  const res = await fetch(`${BASE_URL}/products`, {
    method: "POST",
    headers: isFormData
      ? { Authorization: `Bearer ${localStorage.getItem("token")}` }
      : headers(true),
    body: isFormData ? payload : JSON.stringify(payload ?? {}),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

export async function updateProduct(id, payload, { signal } = {}) {
  const isFormData = payload instanceof FormData;
  let body;

  if (isFormData) {
    // Laravel requires _method=PUT for form uploads
    payload.append("_method", "PUT");
    body = payload;
  } else {
    body = JSON.stringify(payload ?? {});
  }

  const headersConfig = isFormData
    ? {
        Accept: "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      }
    : headers(true);

  try {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: isFormData ? "POST" : "PUT", // ✅ use POST if FormData
      headers: headersConfig,
      body,
      signal,
    });

    const data = await handle(res);
    return data?.data || data;
  } catch (err) {
    console.error("❌ updateProduct failed:", err);
    throw err;
  }
}


export async function deleteProduct(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/products/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });
  return handle(res);
}

/* convenience */
export function stockQtyOf(product) {
  return (
    product?.stock_qty ??
    product?.stock_quantity ??
    product?.stock?.available ??
    product?.available ??
    0
  );
}
