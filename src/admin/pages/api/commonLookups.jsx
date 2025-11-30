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

async function handle(res) {
  let data = null;
  try {
    const ct = res.headers.get("content-type") || "";
    data = ct.includes("application/json")
      ? await res.json()
      : await res.text();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = data?.message || data?.error || `HTTP ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

/* -------------------------
   Suppliers
-------------------------- */
export async function fetchSuppliers({ signal } = {}) {
  const res = await fetch(`${BASE_URL}/suppliers`, {
    method: "GET",
    headers: headers(),
    signal,
  });
  return handle(res);
}

/* -------------------------
   Products
-------------------------- */
export async function fetchProducts({ signal } = {}) {
  const res = await fetch(`${BASE_URL}/products`, {
    method: "GET",
    headers: headers(),
    signal,
  });
  return handle(res);
}
