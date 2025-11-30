import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiShoppingBag, FiLogIn, FiHome } from "react-icons/fi";
import { motion } from "framer-motion";

export default function LoggedOut() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Logged Out - Khmer 23 Shop";
  }, []);

  const isAdmin = location.pathname.includes("admin");

  const handleNavigate = (path) => {
    setLoading(true);
    setTimeout(() => {
      navigate(path);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row items-center justify-center bg-gradient-to-br from-pink-50 to-white">
      {/* ---------- Left Side: Illustration & Quote ---------- */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="hidden lg:flex flex-col justify-center items-center w-1/2 bg-pink-100 h-full py-16 px-10 shadow-inner relative"
      >
        <div className="absolute top-6 left-6">
          <h1 className="text-3xl font-bold text-pink-800">👕 Khmer 23 Shop</h1>
        </div>

        <img
          src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80"
          alt="Fashion clothing"
          className="rounded-3xl shadow-lg mb-8 w-4/5 max-w-md"
        />

        <h2 className="text-2xl font-semibold text-pink-800 mb-3">
          Style Never Sleeps
        </h2>
        <p className="text-pink-700 text-base leading-relaxed max-w-md text-center">
          Thanks for shopping with us! Fashion is ever-changing, but your style
          is timeless. Come back soon — new trends await at Khmer 23 Shop.
        </p>

        <div className="mt-10 text-sm text-pink-600 italic">
          “Fashion fades, style is eternal.”
          <br />– Yves Saint Laurent
        </div>
      </motion.div>

      {/* ---------- Right Side: Logout Card ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex-1 w-full flex justify-center items-center py-20 px-6"
      >
        <div className="bg-white rounded-3xl shadow-lg p-10 w-full max-w-md text-center relative overflow-hidden">
          {/* Floating shopping bag icon */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="flex justify-center"
          >
            <FiShoppingBag className="text-pink-700 text-6xl mb-6 drop-shadow-md" />
          </motion.div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-pink-800">
            You’re Logged Out
          </h1>
          <p className="text-gray-600 text-base sm:text-lg mb-8">
            Thanks for visiting{" "}
            <span className="font-semibold text-pink-700">Khmer 23 Shop</span>.{" "}
            {isAdmin
              ? "Your admin session has ended securely."
              : "We can’t wait to help you find your next favorite outfit!"}
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() =>
                handleNavigate(isAdmin ? "/admin/login" : "/auth/sign-in")
              }
              disabled={loading}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-white font-semibold shadow-md transition-all ${
                loading
                  ? "bg-pink-400 cursor-not-allowed"
                  : "bg-pink-600 hover:bg-pink-700"
              }`}
            >
              {loading ? (
                <span className="animate-spin h-5 w-5 border-t-2 border-white rounded-full"></span>
              ) : (
                <>
                  <FiLogIn className="text-lg" />
                  Sign In Again
                </>
              )}
            </button>

            <button
              onClick={() =>
                handleNavigate(isAdmin ? "/admin/dashboard" : "/client")
              }
              disabled={loading}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-pink-600 text-pink-700 font-medium hover:bg-pink-50 transition-all ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading ? (
                <span className="animate-spin h-5 w-5 border-t-2 border-pink-700 rounded-full"></span>
              ) : (
                <>
                  <FiHome className="text-lg" />
                  Back to Home
                </>
              )}
            </button>
          </div>

          {/* Quote */}
          <p className="mt-10 text-sm italic text-gray-500">
            “Dress well, feel amazing.” 👗
          </p>

          {/* Footer */}
          <div className="mt-10 text-xs text-gray-400">
            © {new Date().getFullYear()} Khmer 23 Shop — Designed with Style 👚
          </div>
        </div>
      </motion.div>
    </div>
  );
}
