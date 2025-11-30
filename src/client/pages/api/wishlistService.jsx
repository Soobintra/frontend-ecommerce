// src/api/wishlistService.js

import { triggerWishlistRefresh } from "../../layout/ClientLayout";

/* -----------------------------
   🌐 API Base URL
------------------------------ */
const API_BASE =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/client/wishlist"
    : "https://api.khmer23shop.store/api/client/wishlist";

/* -----------------------------
   🧾 Authorization Headers
------------------------------ */
function authHeader() {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

/* -----------------------------
   ❤️ Wishlist APIs
------------------------------ */

// ✅ Get all wishlist items
export async function getWishlist() {
  try {
    const res = await fetch(API_BASE, { headers: authHeader() });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || "Failed to fetch wishlist");
    return data.wishlist || [];
  } catch (error) {
    console.error("❌ Error fetching wishlist:", error);
    throw error;
  }
}

// ✅ Add to wishlist
export async function addToWishlist(productId) {
  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Please log in to use wishlist.");

    const res = await fetch(API_BASE, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify({ product_id: productId }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to add to wishlist");

    triggerWishlistRefresh();
    return data.wishlist || [];
  } catch (error) {
    console.error("❌ Error adding wishlist item:", error);
    throw error;
  }
}

// ✅ Remove item from wishlist
export async function removeFromWishlist(wishlistId) {
  try {
    const res = await fetch(`${API_BASE}/${wishlistId}`, {
      method: "DELETE",
      headers: authHeader(),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok)
      throw new Error(data.message || "Failed to remove wishlist item");

    triggerWishlistRefresh();
    return true;
  } catch (error) {
    console.error("❌ Error removing wishlist item:", error);
    throw error;
  }
}

// ✅ Get wishlist count
export async function getWishlistCount() {
  try {
    const res = await fetch(`${API_BASE}/count`, { headers: authHeader() });
    const data = await res.json().catch(() => ({ count: 0 }));

    if (!res.ok) {
      console.warn("⚠️ Wishlist count fetch failed:", data);
      return 0;
    }

    return data.count || 0;
  } catch (error) {
    console.error("❌ Error fetching wishlist count:", error);
    return 0;
  }
}
