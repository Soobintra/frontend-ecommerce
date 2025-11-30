// ✅ Complete Category Service API
const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/admin"
    : "https://api.khmer23shop.store/api/admin";

/** Build headers */
function headers(json = true) {
  const h = { Accept: "application/json" };
  const token = localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;
  if (json) h["Content-Type"] = "application/json";
  return h;
}

/** Handle response */
async function handle(res) {
  const contentType = res.headers.get("content-type") || "";
  let body = null;
  try {
    body = contentType.includes("application/json")
      ? await res.json()
      : await res.text();
  } catch {}

  if (!res.ok) {
    const msg =
      body?.message ||
      body?.error ||
      `HTTP ${res.status}: ${typeof body === "string" ? body : ""}`;
    throw new Error(msg);
  }
  return body && typeof body === "object" ? body : {};
}

/** Add query params */
function withQuery(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).length)
      u.searchParams.set(key, value);
  });
  return u.toString();
}

/** === GET: List categories === */
export async function listCategories({
  q = "",
  page = 1,
  perPage = 10,
  signal,
} = {}) {
  const url = withQuery(`${BASE_URL}/categories`, {
    q: q || undefined,
    page,
    per_page: perPage,
  });
  const res = await fetch(url, { headers: headers(false), signal });
  return handle(res);
}

/** === POST: Create category === */
export async function createCategory(payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/categories`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

/** === PUT: Update category === */
export async function updateCategory(id, payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/categories/${id}`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(payload ?? {}),
    signal,
  });
  const data = await handle(res);
  return data?.data || data;
}

/** === DELETE: Delete category === */
export async function deleteCategory(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/categories/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });
  return handle(res);
}
