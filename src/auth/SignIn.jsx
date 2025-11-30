import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../admin/pages/api/authService";

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { user, token } = await login(email.trim(), password);

      if (user) {
        // Save token and user info
        if (token) localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        // Determine redirect by role
        switch (user.role) {
          case "admin":
            navigate("/admin/dashboard");
            break;
          case "cashier":
            navigate("/admin/orders"); // or another page for cashier
            break;
          case "customer":
            navigate("/client");
            break;
          default:
            navigate("/auth/sign-in");
        }
      } else {
        setError("Invalid login credentials.");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Login failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6 md:p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* ✅ Left Illustration – Clothing Shop */}
          <div className="hidden lg:flex items-center justify-center bg-blue-50 p-10 relative">
            <div className="absolute -left-10 -top-10 h-48 w-48 bg-white/50 rounded-full" />
            <div className="absolute -right-16 bottom-10 h-28 w-28 bg-blue-200/50 rounded-full" />
            <div className="relative text-center">
              <p className="text-2xl font-semibold text-blue-600 mb-1">
                Welcome Back
              </p>
              <p className="text-gray-500 mb-8">
                Sign in to continue your fashion shopping journey.
              </p>

              {/* Clothing Icon Illustration */}
              <div className="flex justify-center">
                <img
                  src="https://cdn-icons-png.flaticon.com/512/892/892458.png"
                  alt="Clothing Icon"
                  className="h-40 opacity-90"
                />
              </div>
            </div>
          </div>

          {/* ✅ Right Form (Sign In) */}
          <div className="p-6 md:p-10">
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              Sign In
            </h2>
            <p className="text-gray-500 mb-8">
              Enter your credentials to access Khmer23Shop.
            </p>

            {error && (
              <div className="p-3 mb-4 bg-red-100 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2.5"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2.5"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">Remember me</span>
                </label>

                <Link
                  to="/auth/forgot-password"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full h-11 rounded-lg text-white font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  loading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="text-sm text-gray-600 mt-8">
              Don’t have an account?{" "}
              <Link
                to="/auth/sign-up"
                className="text-blue-600 hover:underline"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>

        {/* ✅ Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-6 py-4 border-t text-xs text-gray-500 bg-gray-50">
          <p>© {new Date().getFullYear()} Khmer23Shop — All rights reserved</p>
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
