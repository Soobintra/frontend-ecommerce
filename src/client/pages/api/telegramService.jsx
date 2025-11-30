import axios from "axios";
const API_BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:8000/api/client"
    : "https://api.khmer23shop.store/api/client";

// Optional: token auth (if your backend needs it)
function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 🧩 Send Telegram Message via Laravel
export async function sendTelegramNotification(message) {
  try {
    console.log("📤 Sending message to:", `${API_BASE_URL}/send-telegram`);
    console.log("📦 Payload:", { message });

    const response = await axios.post(
      `${API_BASE_URL}/send-telegram`,
      { message },
      { headers: authHeaders() }
    );

    console.log("✅ Laravel Response:", response.data);
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("❌ Laravel Error:", error.response.data);
      throw new Error(error.response.data.message || "Telegram failed");
    } else {
      console.error("💥 Network Error:", error.message);
      throw new Error("Cannot connect to Laravel backend");
    }
  }
}
