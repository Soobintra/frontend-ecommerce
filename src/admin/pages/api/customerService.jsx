const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api"
    : "https://api.khmer23shop.store/api";

/* -----------------------------
   Dynamic Headers + Token
------------------------------ */
function headers(json = true) {
  const h = { Accept: "application/json" };
  if (json) h["Content-Type"] = "application/json";

  const token = localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;

  return h;
}

/* -----------------------------
   Unified Response Handler
------------------------------ */
async function handle(res) {
  let data = null;
  const type = res.headers.get("content-type") || "";

  try {
    data = type.includes("application/json")
      ? await res.json()
      : await res.text();
  } catch {}

  if (!res.ok) {
    const errorMessage =
      (data && data.message) ||
      (data && data.error) ||
      `Request failed (${res.status})`;

    const err = new Error(errorMessage);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return typeof data === "object" ? data : {};
}

/* -----------------------------
   Build URL with Query Params
------------------------------ */
function query(url, params = {}) {
  const u = new URL(url);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      u.searchParams.set(key, value);
  });
  return u.toString();
}

/* -----------------------------
   📋 List Customers
------------------------------ */
export async function listCustomers({
  q = "",
  page = 1,
  perPage = 10,
  signal,
} = {}) {
  const url = query(`${BASE_URL}/customers`, {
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

/* -----------------------------
   🔍 Get Customer by ID
------------------------------ */
export async function getCustomer(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/customers/${id}`, {
    method: "GET",
    headers: headers(false),
    signal,
  });

  return handle(res);
}

/* -----------------------------
   ➕ Create Customer
------------------------------ */
export async function createCustomer(payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/customers`, {
    method: "POST",
    headers: headers(true),
    body: JSON.stringify(payload),
    signal,
  });

  return handle(res);
}

/* -----------------------------
   ✏️ Update Customer
------------------------------ */
export async function updateCustomer(id, payload, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/customers/${id}`, {
    method: "PUT",
    headers: headers(true),
    body: JSON.stringify(payload),
    signal,
  });

  return handle(res);
}

/* -----------------------------
   ❌ Delete Customer
------------------------------ */
export async function deleteCustomer(id, { signal } = {}) {
  const res = await fetch(`${BASE_URL}/customers/${id}`, {
    method: "DELETE",
    headers: headers(false),
    signal,
  });

  return handle(res);
}
