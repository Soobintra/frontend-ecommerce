// src/api/productService.js
import {
  triggerCartRefresh,
  triggerWishlistRefresh,
} from "../../layout/ClientLayout";

/* -----------------------------
   🌐 Base API Configuration
------------------------------ */
const API_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/client"
    : "https://api.khmer23shop.store/api/client";

/* -----------------------------
   🧾 Helper: Auth Headers
------------------------------ */
function authHeaders(json = true) {
  const headers = { Accept: "application/json" };
  if (json) headers["Content-Type"] = "application/json";

  const token = localStorage.getItem("token");
  if (token) headers["Authorization"] = `Bearer ${token}`;

  return headers;
}

/* -----------------------------
   📦 Fetch All Products
------------------------------ */
export async function getAllProducts() {
  try {
    const res = await fetch(`${API_BASE_URL}/products`, {
      headers: authHeaders(),
    });

    if (!res.ok) throw new Error(`Failed to fetch products (${res.status})`);

    const data = await res.json();
    // Adjust to match backend structure
    return data.products || data.data || [];
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
}

export async function getProductById(id) {
  const res = await fetch(`http://localhost:8000/api/client/products/${id}`, {
    headers: { Accept: "application/json" },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch product");
  return data.product || data;
}

/* -----------------------------
   🛒 Add Product to Cart
------------------------------ */
export async function addToCart(productId, quantity = 1) {
  if (!productId) throw new Error("Invalid product ID");

  try {
    const res = await fetch(`${API_BASE_URL}/cart`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ product_id: productId, quantity }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem("token");
        throw new Error("Please log in to add items to your cart.");
      }
      throw new Error(data.message || `Failed to add to cart (${res.status})`);
    }

    triggerCartRefresh();
    return data.cartItem || data.data || data;
  } catch (error) {
    console.error("Add to Cart Error:", error);
    throw error;
  }
}

/* -----------------------------
   🧮 Update Cart Quantity (by Product ID)
------------------------------ */
export async function updateCartQuantity(productId, quantity) {
  if (!productId || quantity < 1) {
    throw new Error("Invalid product or quantity");
  }

  const token = localStorage.getItem("token");
  if (!token) throw new Error("Please log in to update your cart.");

  const API_URL = `${API_BASE_URL}/cart/update-by-product/${productId}`;

  try {
    const res = await fetch(API_URL, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ quantity }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem("token");
        throw new Error("Session expired. Please log in again.");
      }

      throw new Error(
        data.message || `Failed to update quantity (${res.status})`
      );
    }

    triggerCartRefresh();
    return data.cartItem || data.data || data;
  } catch (error) {
    console.error("Update cart quantity error:", error);
    throw error;
  }
}

/* -----------------------------
   🧾 Get Cart Count
------------------------------ */
export async function getCartCount() {
  try {
    const res = await fetch(`${API_BASE_URL}/cart/count`, {
      headers: authHeaders(),
    });

    const data = await res.json().catch(() => ({ count: 0 }));

    if (!res.ok) {
      console.warn("Cart count fetch failed:", data);
      return 0;
    }

    return data.count || 0;
  } catch (error) {
    console.error("Error fetching cart count:", error);
    return 0;
  }
}

/* -----------------------------
   💖 Add Product to Wishlist
------------------------------ */
export async function addToWishlist(productId) {
  if (!productId) throw new Error("Invalid product ID");

  try {
    const res = await fetch(`${API_BASE_URL}/wishlist`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ product_id: productId }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem("token");
        throw new Error("Please log in to use wishlist.");
      }
      throw new Error(
        data.message || `Failed to add to wishlist (${res.status})`
      );
    }

    triggerWishlistRefresh();
    return data.wishlistItem || data.data || data;
  } catch (error) {
    console.error("Add to Wishlist Error:", error);
    throw error;
  }
}

/* -----------------------------
   💖 Get Wishlist Count
------------------------------ */
export async function getWishlistCount() {
  try {
    const res = await fetch(`${API_BASE_URL}/wishlist/count`, {
      headers: authHeaders(),
    });

    const data = await res.json().catch(() => ({ count: 0 }));

    if (!res.ok) {
      console.warn("Wishlist count fetch failed:", data);
      return 0;
    }

    return data.count || 0;
  } catch (error) {
    console.error("Error fetching wishlist count:", error);
    return 0;
  }
}
