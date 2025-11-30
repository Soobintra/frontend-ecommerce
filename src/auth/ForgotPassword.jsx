import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const API_BASE_URL =
    window.location.hostname === "localhost"
      ? "http://localhost:8000/api"
      : "https://api.khmer23shop.store/api";
  async function handleSubmit(e) {
    e.preventDefault();

    if (!email) {
      Swal.fire("Warning", "Please enter your email.", "warning");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to send reset code");

      Swal.fire({
        icon: "success",
        title: "Reset Code Sent!",
        text: "Please check your email for the verification code.",
        timer: 2500,
        showConfirmButton: false,
      });

      // Save email locally for next step
      localStorage.setItem("resetEmail", email);

      // Redirect to OTP verification
      navigate("/client/verify");
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6 md:p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Forgot Password
        </h1>
      </div>

      {/* Card */}
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* ✅ Left clothing illustration panel */}
          <div className="hidden lg:flex items-center justify-center bg-blue-50 p-10 relative">
            <div className="absolute inset-0 pointer-events-none">
              <div className="h-40 w-40 bg-white/50 rounded-full absolute -left-10 -top-10" />
              <div className="h-28 w-28 bg-blue-200/50 rounded-full absolute right-10 bottom-10" />
            </div>

            <div className="relative max-w-md">
              <p className="text-2xl font-semibold text-blue-600 mb-4">
                Need help?
              </p>

              <p className="text-gray-500 mb-8">
                Enter your email and we’ll send you a reset code. If you have
                trouble, please{" "}
                <a href="#" className="text-blue-600 underline">
                  contact support
                </a>
                .
              </p>

              {/* ✅ Clothing Illustration */}
              <div className="flex justify-center">
                <svg viewBox="0 0 160 160" className="h-44" aria-hidden="true">
                  {/* T-shirt */}
                  <path
                    d="M40 40 L60 30 L100 30 L120 40 L110 60 L110 120 L50 120 L50 60 Z"
                    fill="#3b82f6"
                  />
                  {/* Neck area */}
                  <circle cx="80" cy="35" r="10" fill="#1e293b" />
                </svg>
              </div>
            </div>
          </div>

          {/* ✅ Right form */}
          <div className="p-6 md:p-10">
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              Reset your password
            </h2>
            <p className="text-gray-500 mb-8">
              Enter the email associated with your account and we’ll send you a
              reset code.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2.5"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full h-11 rounded-lg text-white font-medium transition-colors ${
                  loading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {loading ? "Sending..." : "Continue"}
              </button>

              <div className="flex items-center justify-between text-sm">
                <Link
                  to="/auth/sign-in"
                  className="text-blue-600 hover:underline"
                >
                  Sign in
                </Link>
                <span className="text-gray-500">
                  New here?{" "}
                  <Link
                    to="/auth/sign-up"
                    className="text-blue-600 hover:underline"
                  >
                    Create account
                  </Link>
                </span>
              </div>
            </form>
          </div>
        </div>

        {/* ✅ Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-6 py-4 border-t text-xs text-gray-500 bg-gray-50">
          <p>
            Designed & Developed by{" "}
            <a href="#" className="underline">
              Khmer23 Shop
            </a>
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-700">
              Terms
            </a>
            <a href="#" className="hover:text-gray-700">
              Privacy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
