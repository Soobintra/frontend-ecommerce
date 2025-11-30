const API_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api/client"
    : "https://api.khmer23shop.store/api/client";

/**
 * ✅ Generate headers with token
 */
function authHeaders() {
  const token = localStorage.getItem("token");
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

/**
 * ✅ Generic API wrapper
 */
async function request(url, options = {}) {
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));

    // Token expired
    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/auth/sign-in";
      throw new Error("Session expired. Please sign in again.");
    }

    if (!res.ok) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }

    return data;
  } catch (error) {
    console.error("❌ API Error:", error.message);
    throw error;
  }
}

/**
 * ✅ Get profile
 */
export async function getUserProfile() {
  const data = await request(`${API_BASE_URL}/profile`, {
    headers: authHeaders(),
  });
  return data.user || data;
}

export async function updateUserProfile(payload) {
  const data = await request(`${API_BASE_URL}/profile/update`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return data.user || data;
}

export async function toggleTwoFA() {
  return await request(`${API_BASE_URL}/profile/two-fa-toggle`, {
    method: "POST",
    headers: authHeaders(),
  });
}

export async function regenerateBackupCodes() {
  return await request(`${API_BASE_URL}/profile/regenerate-backup-codes`, {
    method: "POST",
    headers: authHeaders(),
  });
}
