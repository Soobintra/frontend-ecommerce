// src/admin/pages/api/batchService.js

const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/admin"
    : "https://api.khmer23shop.store/api/admin";

/* -----------------------------
   🧾 Build headers
------------------------------ */
function headers(json = true) {
  const h = { Accept: "application/json" };
  const token = localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;
  if (json) h["Content-Type"] = "application/json";
  return h;
}

/* -----------------------------
   👕 List Expiring Products (Clothing)
------------------------------ */
export async function listBatches(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });

  // ✅ Call Laravel ProductExpiryController@index
  const res = await fetch(`${BASE_URL}/expiring-products?${query.toString()}`, {
    headers: headers(),
    signal: params.signal,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Failed to load expiring products (${res.status}): ${text}`
    );
  }

  return await res.json();
}

/* -----------------------------
   📅 Update Product Expiry Date
------------------------------ */
export async function updateBatchExpiry(id, newDate) {
  const res = await fetch(`${BASE_URL}/products/${id}/expiry`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ exp_date: newDate }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to update expiry (${res.status}): ${text}`);
  }

  return await res.json();
}

/* -----------------------------
   🗑️ Discard Product (Mark as Discarded)
------------------------------ */
export async function discardBatchQty(id, qty) {
  const res = await fetch(`${BASE_URL}/products/${id}/discard`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ qty }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to discard product (${res.status}): ${text}`);
  }

  return await res.json();
}

/* -----------------------------
   🚫 Set Product Status (Quarantined / OK / Expired)
------------------------------ */
export async function setBatchStatus(id, status) {
  const res = await fetch(`${BASE_URL}/products/${id}/status`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to update product status (${res.status}): ${text}`);
  }

  return await res.json();
}
