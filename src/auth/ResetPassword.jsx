import React, { useState } from "react";
import Swal from "sweetalert2";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const email = localStorage.getItem("resetEmail");
  const [code, setCode] = useState("");
  const API_BASE_URL =
    window.location.hostname === "localhost"
      ? "http://localhost:8000/api"
      : "https://api.khmer23shop.store/api";
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      Swal.fire("Error", "Passwords do not match.", "error");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code,
          password,
          password_confirmation: confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      Swal.fire("Success", "Password reset successfully.", "success");
      localStorage.removeItem("resetEmail");
      window.location.href = "/auth/sign-in";
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-5xl w-full bg-white shadow-md rounded-2xl overflow-hidden border">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ✅ LEFT Illustration Section (Desktop/Tablet Only) */}
          <div className="hidden md:flex items-center justify-center bg-blue-50 p-10 relative">
            <div className="absolute -left-10 -top-10 h-40 w-40 bg-white/40 rounded-full" />
            <div className="absolute -right-16 bottom-10 h-28 w-28 bg-blue-200/40 rounded-full" />

            <div className="relative text-center max-w-xs">
              <h3 className="text-2xl font-semibold text-blue-600 mb-2">
                Reset Your Password
              </h3>
              <p className="text-gray-600 mb-6 text-sm">
                Enter the verification code we emailed you, then create a new
                password.
              </p>

              {/* ✅ Clothing Illustration */}
              <img
                src="https://cdn-icons-png.flaticon.com/512/892/892458.png"
                alt="Clothing icon"
                className="h-32 mx-auto opacity-90"
              />
            </div>
          </div>

          {/* ✅ RIGHT: Form Section */}
          <div className="p-6 md:p-10">
            <h2 className="text-xl md:text-2xl font-semibold text-blue-600 mb-2 text-center md:text-left">
              Reset Password
            </h2>
            <p className="text-sm text-gray-500 mb-6 text-center md:text-left">
              Enter the code and your new password.
            </p>

            {/* ✅ Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Verification Code"
                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-400 outline-none"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="New Password"
                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-400 outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Confirm New Password"
                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-400 outline-none"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
              >
                Reset Password
              </button>
            </form>

            {/* ✅ Footer */}
            <p className="text-xs text-gray-500 mt-6 text-center">
              © {new Date().getFullYear()} Khmer23Shop — All rights reserved
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
