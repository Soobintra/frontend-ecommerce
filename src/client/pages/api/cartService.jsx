import { triggerCartRefresh } from "../../layout/ClientLayout";

/* -----------------------------
   API Base URL
------------------------------ */
const API_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/client/cart"
    : "https://api.khmer23shop.store/api/client/cart";

/* -----------------------------
   Build Headers
------------------------------ */
function authHeaders(json = true) {
  const headers = { Accept: "application/json" };

  if (json) headers["Content-Type"] = "application/json";

  const token = localStorage.getItem("token");
  if (token) headers["Authorization"] = `Bearer ${token}`;

  return headers;
}

/* -----------------------------
   🛒 Cart API Functions
------------------------------ */

// ✅ Get all cart items
export async function getCart() {
  const res = await fetch(API_URL, { headers: authHeaders() });
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || "Failed to fetch cart");
  return data.cart || [];
}

// ✅ Add item to cart
export async function addToCart(productId, quantity = 1) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ product_id: productId, quantity }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to add to cart");

  triggerCartRefresh();
  return data.cartItem;
}

// ✅ Update cart item quantity
export async function updateCartItem(cartId, quantity) {
  const res = await fetch(`${API_URL}/${cartId}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ quantity }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to update quantity");

  triggerCartRefresh();
  return data.cartItem;
}

// ✅ Remove item from cart
export async function removeCartItem(cartId) {
  const res = await fetch(`${API_URL}/${cartId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to remove item");

  triggerCartRefresh();
  return true;
}

// ✅ Get total number of cart items
export async function getCartCount() {
  const res = await fetch(`${API_URL}/count`, { headers: authHeaders() });
  const data = await res.json();

  if (!res.ok) return 0;
  return data.count || 0;
}
