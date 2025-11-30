import axios from "axios";

/* -------------------------
   Base API Configuration
------------------------- */
const API_BASE =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api"
    : "https://api.khmer23shop.store/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000, // optional: 15s timeout for safety
});

/* -------------------------
   Auto Attach Token on Requests
------------------------- */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* -------------------------
   Auto Handle Unauthorized (401)
------------------------- */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("🔒 Token expired or unauthorized. Auto logging out...");
      clearAuthData();
      window.location.href = "/auth/sign-in";
    }
    return Promise.reject(error);
  }
);

/* -------------------------
   REGISTER
------------------------- */
export const register = async (payload) => {
  try {
    const res = await api.post("/register", payload);
    return res.data;
  } catch (error) {
    handleAxiosError(error, "Registration failed");
    throw error;
  }
};

/* -------------------------
   LOGIN (JWT-based)
------------------------- */
export const login = async (email, password) => {
  try {
    const response = await api.post("/login", { email, password });
    console.log("✅ Login API response:", response.data);

    // Match Laravel's respondWithToken structure
    const { access_token, token_type, user, expires_in, status, message } =
      response.data;

    // Validate presence of token
    if (!access_token) {
      throw new Error("No access token returned from server");
    }

    // Save auth data
    const expirationTime =
      Date.now() + (expires_in ? expires_in * 1000 : 60 * 60 * 1000); // default 1hr
    localStorage.setItem("token", access_token);
    localStorage.setItem("auth_user", JSON.stringify(user));
    localStorage.setItem("token_expires_at", expirationTime.toString());
    api.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;

    return {
      token: access_token,
      user,
      message: message || "Login successful",
      status: status ?? true,
    };
  } catch (error) {
    handleAxiosError(error, "Login failed");
    throw error;
  }
};

/* -------------------------
   LOGOUT
------------------------- */
export const logout = async () => {
  try {
    await api.post("/logout");
  } catch (error) {
    console.warn("Logout warning:", error.response?.data || error.message);
  } finally {
    clearAuthData();
  }
};

/* -------------------------
   AUTO-LOGOUT if token expired
------------------------- */
export const isTokenExpired = () => {
  const expiresAt = localStorage.getItem("token_expires_at");
  return !expiresAt || Date.now() > parseInt(expiresAt, 10);
};

/* -------------------------
   GET CURRENT USER (cached)
------------------------- */
export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem("auth_user");
    return user ? JSON.parse(user) : null;
  } catch (e) {
    console.warn("Failed to parse auth_user:", e);
    return null;
  }
};

/* -------------------------
   SETUP AUTH HEADER (on app reload)
------------------------- */
export const setupAuthHeader = () => {
  const token = localStorage.getItem("token");
  if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
};

/* -------------------------
   CLEAR AUTH DATA
------------------------- */
export const clearAuthData = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("auth_user");
  localStorage.removeItem("token_expires_at");
  delete api.defaults.headers.common["Authorization"];
};

/* -------------------------
   UNIFIED ERROR HANDLER
------------------------- */
const handleAxiosError = (error, defaultMsg = "Request failed") => {
  const message =
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    defaultMsg;

  console.error(`${defaultMsg}:`, message);
  throw new Error(message);
};

export default api;
