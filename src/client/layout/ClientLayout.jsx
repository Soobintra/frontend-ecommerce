import React, { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { getCartCount, getWishlistCount } from "../pages/api/productService";
import { getBrands } from "../pages/api/brandService";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import { useLocation } from "react-router-dom";
const COUNT_EVENTS = {
  CART_UPDATED: "cart-updated",
  WISHLIST_UPDATED: "wishlist-updated",
};

export default function ClientLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loadingCounts, setLoadingCounts] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [brands, setBrands] = useState([]);
  const location = useLocation();
  const isShopPage = location.pathname === "/client/shop";
  // Load brands
  useEffect(() => {
    async function loadBrands() {
      const data = await getBrands();
      setBrands(data);
    }
    loadBrands();
  }, []);

  // Load user
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  // Fetch cart and wishlist counts
  const fetchCounts = async () => {
    const token = localStorage.getItem("token");
    if (!token || !user) {
      setCartCount(0);
      setWishlistCount(0);
      return;
    }
    try {
      setLoadingCounts(true);
      const [cart, wishlist] = await Promise.all([
        getCartCount(),
        getWishlistCount(),
      ]);
      setCartCount(cart || 0);
      setWishlistCount(wishlist || 0);
    } catch (err) {
      console.error("Failed to load counts:", err);
    } finally {
      setLoadingCounts(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchCounts();

    const updateCounts = () => fetchCounts();
    window.addEventListener(COUNT_EVENTS.CART_UPDATED, updateCounts);
    window.addEventListener(COUNT_EVENTS.WISHLIST_UPDATED, updateCounts);

    const interval = setInterval(fetchCounts, 30000);

    return () => {
      clearInterval(interval);
      window.removeEventListener(COUNT_EVENTS.CART_UPDATED, updateCounts);
      window.removeEventListener(COUNT_EVENTS.WISHLIST_UPDATED, updateCounts);
    };
  }, [user]);

  const confirmLogout = () => {
    setLoggingOut(true);
    setTimeout(() => {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
      setCartCount(0);
      setWishlistCount(0);
      setLoggingOut(false);
      setShowLogoutModal(false);
      navigate("/client/logged-out");
    }, 1500);
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* ---------- Header ---------- */}
      <header className="bg-pink-500 text-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center p-4 px-5 sm:px-8">
          <Link
            to="/client"
            className="text-xl sm:text-2xl font-bold tracking-wide"
          >
            Khmer 23 Shop
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link to="/client" className="hover:underline">
                  Home
                </Link>
                <Link to="/client/shop" className="hover:underline">
                  Shop
                </Link>
                <Link
                  to="/client/cart"
                  className="relative hover:underline flex items-center"
                >
                  Cart
                  {!loadingCounts && cartCount > 0 && (
                    <span className="ml-1 bg-blue-800 text-xs text-white px-2 py-0.5 rounded-full">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/client/wishlist"
                  className="relative hover:underline flex items-center"
                >
                  Wishlist
                  {!loadingCounts && wishlistCount > 0 && (
                    <span className="ml-1 bg-pink-800 text-xs text-white px-2 py-0.5 rounded-full">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link to="/client/account" className="hover:underline">
                  {user.name || "Profile"}
                </Link>
              </>
            ) : (
              <>
                <Link to="/auth/sign-in" className="hover:underline">
                  Sign In
                </Link>
                <Link to="/auth/sign-up" className="hover:underline">
                  Sign Up
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Toggle */}
          <button
            onClick={toggleMenu}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-pink-700 hover:bg-pink-800"
          >
            {menuOpen ? (
              <HiX className="text-2xl text-white" />
            ) : (
              <HiMenuAlt3 className="text-2xl text-white" />
            )}
          </button>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden bg-pink-700 text-white px-5 py-3 space-y-3">
            {user ? (
              <>
                <Link
                  to="/client"
                  onClick={toggleMenu}
                  className="block hover:bg-pink-800 px-3 py-2 rounded"
                >
                  Home
                </Link>
                <Link
                  to="/client/shop"
                  onClick={toggleMenu}
                  className="block hover:bg-pink-800 px-3 py-2 rounded"
                >
                  Shop
                </Link>
                <Link
                  to="/client/cart"
                  onClick={toggleMenu}
                  className="flex justify-between hover:bg-pink-800 px-3 py-2 rounded"
                >
                  Cart
                  {cartCount > 0 && (
                    <span className="bg-green-500 text-xs text-white px-2 py-0.5 rounded-full">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/client/wishlist"
                  onClick={toggleMenu}
                  className="flex justify-between hover:bg-pink-800 px-3 py-2 rounded"
                >
                  Wishlist
                  {wishlistCount > 0 && (
                    <span className="bg-pink-400 text-xs text-white px-2 py-0.5 rounded-full">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/client/account"
                  onClick={toggleMenu}
                  className="block hover:bg-pink-800 px-3 py-2 rounded"
                >
                  {user.name || "Profile"}
                </Link>
                <button
                  onClick={() => {
                    toggleMenu();
                    setShowLogoutModal(true);
                  }}
                  className="w-full bg-red-500 hover:bg-red-600 py-2 rounded-md mt-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth/sign-in"
                  className="block hover:bg-pink-800 px-3 py-2 rounded"
                  onClick={toggleMenu}
                >
                  Sign In
                </Link>
                <Link
                  to="/auth/sign-up"
                  className="block hover:bg-pink-800 px-3 py-2 rounded"
                  onClick={toggleMenu}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      {isShopPage && brands.length > 0 && (
        <div className="bg-pink-100 py-3 shadow-inner">
          {/* Mobile: scrollable row */}
          <div className="flex md:hidden overflow-x-auto px-4 space-x-6 no-scrollbar">
            {brands.map((brand) => (
              <button
                key={brand.id}
                onClick={() => navigate(`/client/shop?brand_id=${brand.id}`)}
                className="flex flex-col items-center text-center min-w-[90px] hover:scale-105 transition-transform duration-200"
              >
                {brand.symbol ? (
                  <div className="text-pink-700 text-xl font-bold mb-1">
                    {brand.symbol}
                  </div>
                ) : (
                  <div className="h-10 w-10 bg-pink-300 rounded-full mb-1"></div>
                )}
                <p className="text-sm text-pink-700 font-medium hover:text-pink-900">
                  {brand.name}
                </p>
              </button>
            ))}
          </div>

          {/* Laptop: grid layout */}
          <div className="hidden md:grid grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 px-10 py-3">
            {brands.map((brand) => (
              <button
                key={brand.id}
                onClick={() => navigate(`/client/shop?brand_id=${brand.id}`)}
                className="flex flex-col items-center text-center hover:scale-105 transition-transform duration-200 bg-white shadow-sm rounded-lg py-3"
              >
                {brand.symbol ? (
                  <div className="text-pink-700 text-2xl font-bold mb-1">
                    {brand.symbol}
                  </div>
                ) : (
                  <div className="h-10 w-10 bg-pink-300 rounded-full mb-1"></div>
                )}
                <p className="text-sm text-pink-700 font-medium">
                  {brand.name}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Main ---------- */}
      <main className="flex-grow bg-gray-50 p-4 sm:p-6 md:p-8">
        <Outlet />
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="bg-pink-400 text-pink-100 pt-10 pb-6 mt-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-3">
              Khmer 23 Shop
            </h2>
            <p className="text-pink-200 text-sm leading-relaxed">
              Designed with passion — your trusted Cambodian fashion shop
              offering style, comfort, and culture in every outfit.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">
              Contact Us
            </h3>
            <ul className="space-y-2 text-sm text-pink-200">
              <li>Phnom Penh, Cambodia</li>
              <li>+855 12 345 678</li>
              <li>
                <a
                  href="mailto:support@khmer23shop.com"
                  className="hover:text-pink-400"
                >
                  support@khmer23shop.com
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/client" className="hover:text-pink-400 transition">
                  Home
                </a>
              </li>
              <li>
                <a href="/client/shop" className="hover:text-pink-400">
                  Shop
                </a>
              </li>
              <li>
                <a href="/client/about" className="hover:text-pink-400">
                  About
                </a>
              </li>
              <li>
                <a href="/client/contact" className="hover:text-pink-400">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Follow Us</h3>
            <div className="flex space-x-4 text-pink-100">
              <a
                href="#"
                className="p-2 bg-pink-600 rounded-full hover:bg-pink-600 transition"
                title="Facebook"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href="#"
                className="p-2 bg-pink-600 rounded-full hover:bg-pink-600 transition"
                title="Instagram"
              >
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-pink-600 mt-10 mb-4"></div>
        <div className="text-center text-pink-300 text-xs sm:text-sm">
          © {new Date().getFullYear()} Khmer 23 Shop — Crafted with ❤️ in
          Cambodia.
        </div>
      </footer>

      {/* ---------- Logout Modal ---------- */}
      {showLogoutModal && (
        <div className="fixed w-full inset-0 bg-black bg-opacity-40 flex justify-center items-center z-[1000]">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-[90%] max-w-md text-center relative">
            {loggingOut ? (
              <>
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-pink-200 mx-auto mb-4"></div>
                <p className="text-gray-700 font-medium">
                  Logging out… Please wait
                </p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                  Confirm Logout
                </h3>
                <p className="text-gray-600 mb-5">
                  Are you sure you want to log out from your account?
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmLogout}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function triggerCartRefresh() {
  window.dispatchEvent(new Event(COUNT_EVENTS.CART_UPDATED));
}

export function triggerWishlistRefresh() {
  window.dispatchEvent(new Event(COUNT_EVENTS.WISHLIST_UPDATED));
}
