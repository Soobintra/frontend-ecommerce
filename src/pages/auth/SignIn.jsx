import React from "react";
import { Link } from "react-router-dom";
import Breadcrumbs from "../../components/Breadcrumbs";
export default function SignIn() {
  function handleSubmit(e) {
    e.preventDefault();
    // demo only
    alert("Signed in!");
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6 md:p-8">
      <Breadcrumbs />
      <div className="max-w-6xl mx-auto mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Sign in</h1>
        
      </div>

      {/* Card */}
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left illustration panel */}
          <div className="hidden lg:flex items-center justify-center bg-indigo-50 p-10 relative">
            {/* simple shapes in bg */}
            <div className="absolute -left-10 -top-10 h-48 w-48 bg-white/50 rounded-full" />
            <div className="absolute -right-16 bottom-10 h-28 w-28 bg-indigo-200/50 rounded-full" />
            <div className="relative">
              <p className="text-2xl font-semibold text-indigo-600 text-center mb-1">
                Welcome Back
              </p>
              <p className="text-gray-500 text-center mb-8">
                Sign in to your Existing account to continue
              </p>

              {/* phone + character illustration (pure CSS/SVG) */}
              <div className="flex items-end gap-10">
                {/* tiny character */}
                <svg viewBox="0 0 120 160" className="h-56" aria-hidden="true">
                  <circle cx="60" cy="34" r="18" fill="#3b82f6" />
                  <circle cx="72" cy="28" r="5" fill="#e0e7ff" />
                  <rect
                    x="35"
                    y="60"
                    width="50"
                    height="65"
                    rx="8"
                    fill="#111827"
                  />
                  <rect
                    x="25"
                    y="120"
                    width="70"
                    height="8"
                    rx="4"
                    fill="#c7d2fe"
                  />
                  <circle cx="50" cy="34" r="3" fill="#111827" />
                  <rect
                    x="40"
                    y="80"
                    width="40"
                    height="10"
                    rx="5"
                    fill="#3b82f6"
                  />
                </svg>

                {/* phone */}
                <div className="h-80 w-44 rounded-[24px] border-[6px] border-gray-800 bg-white shadow-lg relative overflow-hidden">
                  <div className="absolute inset-0">
                    <div className="h-16 w-16 bg-indigo-100 rounded-br-[48px]" />
                    <div className="absolute right-0 bottom-0 h-16 w-16 bg-indigo-200 rounded-tl-[48px]" />
                  </div>
                  <div className="absolute inset-0 flex flex-col gap-3 justify-center px-5">
                    <div className="h-5 rounded-full bg-gray-200" />
                    <div className="h-5 rounded-full bg-gray-200 w-3/4" />
                    <div className="h-7 rounded-full bg-indigo-500 w-1/2" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right form */}
          <div className="p-6 md:p-10">
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              Sign In Form
            </h2>
            <p className="text-gray-500 mb-8">
              Start creating the best possible user experience for your
              customers.
            </p>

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
                  placeholder="Email"
                  className="w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2.5"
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
                <div className="relative">
                  <input
                    id="password"
                    type="password"
                    placeholder="Password"
                    className="w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2.5 pr-12"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-1.5 top-1.5 inline-flex items-center justify-center h-9 w-9 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600"
                    title="Settings"
                  >
                    {/* simple gear icon */}
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                      <path d="M19.14 12.94a7.49 7.49 0 0 0 .05-.94 7.49 7.49 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.46 7.46 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 12.45 1h-3.9a.5.5 0 0 0-.5.43l-.36 2.54c-.57.22-1.12.52-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L.16 7.03a.5.5 0 0 0 .12.64L2.31 9.25c-.03.31-.05.62-.05.94s.02.63.05.94L.28 12.7a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.5.41 1.06.72 1.63.94l.36 2.54c.05.24.26.43.5.43h3.9c.24 0 .45-.19.5-.43l.36-2.54c.57-.22 1.12-.52 1.63-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM10.5 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-600">
                    Remember me next time
                  </span>
                </label>
                <Link
                  to="/auth/forgot-password"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Sign In
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="h-px bg-gray-200 flex-1" />
              <span className="text-gray-400 text-sm">Easy Sign In With</span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            {/* Social buttons */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="flex items-center justify-center gap-2 w-full border border-gray-300 rounded-lg h-11 hover:bg-gray-50"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#1877F2]">
                  <path d="M22 12.07C22 6.48 17.52 2 11.93 2S2 6.48 2 12.07C2 17.1 5.66 21.24 10.44 22v-7.01H7.9v-2.92h2.54V9.41c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.45h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.92h-2.34V22C18.34 21.24 22 17.1 22 12.07Z" />
                </svg>
                Facebook
              </button>
              <button
                type="button"
                className="flex items-center justify-center gap-2 w-full border border-red-300 rounded-lg h-11 hover:bg-red-50"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.46c-.24 1.25-1.47 3.66-5.46 3.66-3.29 0-5.97-2.72-5.97-6.06S8.71 5.64 12 5.64c1.88 0 3.16.8 3.89 1.49l2.65-2.56C17.04 2.65 14.72 1.8 12 1.8 6.92 1.8 2.76 5.97 2.76 11.04S6.92 20.28 12 20.28c6.48 0 8.61-4.51 8.61-6.77 0-.46-.05-.74-.11-.94H12Z"
                  />
                </svg>
                Google
              </button>
            </div>

            {/* Bottom hint */}
            <p className="text-sm text-gray-600 mt-8">
              Don’t have any account yet?{" "}
              <Link
                to="/auth/sign-up"
                className="text-indigo-600 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        {/* footer */}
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
