// src/api/categoryService.jsx
const API_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/client"
    : "https://api.khmer23shop.store/api/client";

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
   Get All Categories
------------------------------ */
export async function getAllCategories() {
  try {
    const res = await fetch(`${API_BASE_URL}/categories`, {
      headers: authHeaders(),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch categories");

    return data.categories || data.data || [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}

/* -----------------------------
   Get Single Category by ID
------------------------------ */
export async function getCategoryById(id) {
  try {
    const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
      headers: authHeaders(),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch category");

    return data.category || data.data || null;
  } catch (error) {
    console.error("Error fetching category:", error);
    throw error;
  }
}
