import React, { useState } from "react";
import Swal from "sweetalert2";

export default function VerifyResetCode() {
  const [code, setCode] = useState("");
  const [loadin, setLoading] = useState(false);
  const email = localStorage.getItem("resetEmail");
  const API_BASE_URL =
    window.location.hostname === "localhost"
      ? "http://localhost:8000/api"
      : "https://api.khmer23shop.store/api";
  const handleVerify = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify-reset-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      Swal.fire(
        "Verified",
        "Code is correct, please reset password.",
        "success"
      );
      window.location.href = "/client/reset-pass";
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };
  const resendCode = async () => {
    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        Swal.fire(data.message || "Failed to resend code");
      } else {
        Swal.fire("A new verification code has been sent!");
      }
    } catch (error) {
      Swal.fire("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-5xl w-full bg-white shadow-md rounded-2xl overflow-hidden border">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ✅ LEFT Illustration Section */}
          <div className="hidden md:flex items-center justify-center bg-blue-50 p-10 relative">
            <div className="absolute -left-10 -top-10 h-40 w-40 bg-white/40 rounded-full" />
            <div className="absolute -right-16 bottom-10 h-28 w-28 bg-blue-200/40 rounded-full" />

            <div className="relative text-center max-w-xs">
              <h3 className="text-2xl font-semibold text-blue-600 mb-2">
                Verify Your Code
              </h3>
              <p className="text-gray-600 mb-6 text-sm">
                Enter the verification code we sent to your email to continue.
              </p>

              {/* ✅ Illustration */}
              <svg viewBox="0 0 170 170" className="h-32 mx-auto opacity-95">
                {/* Clothing box */}
                <rect
                  x="25"
                  y="50"
                  width="120"
                  height="90"
                  rx="10"
                  fill="#3b82f6"
                />

                {/* Dots */}
                <circle cx="55" cy="80" r="5" fill="#bfdbfe" />
                <circle cx="85" cy="80" r="5" fill="#bfdbfe" />
                <circle cx="115" cy="80" r="5" fill="#bfdbfe" />

                {/* Shirt outline */}
                <path d="M65 35 L85 25 L105 35 L100 55 H70 Z" fill="#1e293b" />
              </svg>
            </div>
          </div>

          {/* ✅ RIGHT Form Section */}
          <div className="p-6 md:p-10">
            <h2 className="text-xl md:text-2xl font-semibold text-blue-600 mb-2 text-center md:text-left">
              Verify Your Code
            </h2>

            <p className="text-sm text-gray-500 mb-6 text-center md:text-left">
              Please enter the 6-digit verification code.
            </p>

            {/* ✅ Form */}
            <form onSubmit={handleVerify} className="space-y-4">
              <input
                type="text"
                placeholder="Verification Code"
                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-400 outline-none"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
              >
                Verify Code
              </button>
            </form>

            {/* ✅ Resend Code */}
            <p className="text-sm text-gray-500 mt-4 text-center md:text-left">
              Didn’t get the code?{" "}
              <button
                type="button"
                onClick={resendCode}
                className="text-blue-600 hover:underline font-medium"
              >
                Resend Code
              </button>
            </p>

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
