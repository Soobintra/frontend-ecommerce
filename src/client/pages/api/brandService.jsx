const API_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/client"
    : "https://api.khmer23shop.store/api/client";

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * 🧾 Fetch all brands
 */
export async function getBrands() {
  try {
    const response = await fetch(`${API_BASE_URL}/brands`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch brands");
    const data = await response.json();
    return data.brands || data; // adapt if your Laravel returns differently
  } catch (error) {
    console.error("Error fetching brands:", error);
    return [];
  }
}

/**
 * 🧾 Fetch a single brand by ID
 */
export async function getBrandById(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/brands/${id}`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch brand");
    return await response.json();
  } catch (error) {
    console.error("Error fetching brand:", error);
    return null;
  }
}
