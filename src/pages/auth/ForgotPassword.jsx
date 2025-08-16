import React from "react";
import { Link } from "react-router-dom";
import Breadcrumbs from "../../components/Breadcrumbs";
export default function ForgotPassword() {
  function handleSubmit(e) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    alert(`Password reset link sent to: ${email}`);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6 md:p-8">
      <Breadcrumbs />
      <div className="max-w-6xl mx-auto mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Forgot password
        </h1>
      </div>

      {/* Card */}
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left illustration panel */}
          <div className="hidden lg:flex items-center justify-center bg-indigo-50 p-10 relative">
            <div className="absolute inset-0 pointer-events-none">
              <div className="h-40 w-40 bg-white/50 rounded-full absolute -left-10 -top-10" />
              <div className="h-28 w-28 bg-indigo-200/50 rounded-full absolute right-10 bottom-10" />
            </div>

            <div className="relative max-w-md">
              <p className="text-2xl font-semibold text-indigo-600 mb-4">
                Trouble signing in?
              </p>
              <p className="text-gray-500 mb-8">
                Enter your email and we’ll send you instructions. If you are
                having problems recovering your password{" "}
                <a href="#" className="text-indigo-600 underline">
                  contact
                </a>
                .
              </p>

              {/* Simple illustration */}
              <div className="flex items-end gap-10">
                <svg viewBox="0 0 140 140" className="h-44" aria-hidden="true">
                  <circle cx="45" cy="40" r="22" fill="#94a3b8" />
                  <path
                    d="M20 110c0-20 17-36 38-36s38 16 38 36"
                    fill="#1f2937"
                  />
                  <rect
                    x="18"
                    y="114"
                    width="96"
                    height="8"
                    rx="4"
                    fill="#c7d2fe"
                  />
                </svg>

                <div className="rounded-full border-4 border-indigo-100 bg-white shadow-lg px-5 py-3">
                  <div className="flex gap-3">
                    <span className="h-3 w-3 rounded-full bg-indigo-500" />
                    <span className="h-3 w-3 rounded-full bg-indigo-500" />
                    <span className="h-3 w-3 rounded-full bg-indigo-500" />
                    <span className="h-3 w-3 rounded-full bg-indigo-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right form */}
          <div className="p-6 md:p-10">
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              Reset your password
            </h2>
            <p className="text-gray-500 mb-8">
              Enter the email address associated with your account and we’ll
              send you a link to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Email"
                  className="w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2.5"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Continue
              </button>

              <div className="flex items-center justify-between text-sm">
                <Link
                  to="/auth/sign-in"
                  className="text-indigo-600 hover:underline"
                >
                  Sign in
                </Link>
                <span className="text-gray-500">
                  Not a Member?{" "}
                  <Link
                    to="/auth/sign-up"
                    className="text-indigo-600 hover:underline"
                  >
                    Sign Up
                  </Link>
                </span>
              </div>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 px-6 py-4 border-t text-xs text-gray-500">
          <p>
            Designed and Developed by{" "}
            <a href="#" className="underline">
              PlainAdmin
            </a>
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-700">
              Term & Conditions
            </a>
            <a href="#" className="hover:text-gray-700">
              Privacy & Policy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
