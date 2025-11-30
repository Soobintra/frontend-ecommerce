import { useState, useEffect, useRef, useMemo, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiMenu,
  FiX,
  FiUser,
  FiSearch,
  FiMoon,
  FiGlobe,
  FiLogOut,
  FiSettings,
  FiShoppingBag,
} from "react-icons/fi";

import en from "../locales/english.json";
import kh from "../locales/khmer.json";
import { logout } from "../admin/pages/api/authService";
import { AuthContext } from "../context/AuthContext";

const languages = { en, kh };

export default function Navbar({ collapsed, onToggleSidebar }) {
  const [language, setLanguage] = useState("en");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { login } = useContext(AuthContext);
  const langMenuRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  const t = languages[language] || languages.en;

  const user = useMemo(() => {
    try {
      const raw = localStorage.getItem("auth_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const initials = (user?.name || user?.email || "?")
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase())
    .slice(0, 2)
    .join("");

  // Click outside closing
  useEffect(() => {
    function handleClickOutside(e) {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Responsive auto-collapse/expand
  useEffect(() => {
    // If onToggleSidebar is not a function, bail
    if (typeof onToggleSidebar !== "function") return;

    const handleResize = () => {
      // below 1024px => collapsed = true
      if (window.innerWidth < 1024) {
        onToggleSidebar(true); // setCollapsed(true)
      } else {
        onToggleSidebar(false); // setCollapsed(false)
      }
    };

    handleResize(); // run on mount
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [onToggleSidebar]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate("/auth/sign-in");
    } catch (err) {
      toast.error(err?.message || "Logout failed");
    }
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
    setLangMenuOpen(false);
  };

  return (
    <div className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-sm shadow-sm">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              // use setter toggle
              onToggleSidebar((prev) => !prev);
            }}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
            aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
          >
            {collapsed ? (
              <FiMenu className="h-5 w-5 text-[#4300FF]" />
            ) : (
              <FiX className="h-5 w-5 text-[#4300FF]" />
            )}
          </button>

          <div className="flex items-center gap-2">
            <FiShoppingBag className="text-[#4300FF] h-6 w-6" />
            <span className="font-semibold text-gray-800 text-lg">
              Clothing Admin
            </span>
          </div>

          <div className="hidden sm:flex relative w-72 ml-4">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4300FF]" />
            <input
              type="text"
              placeholder={t.searchPlaceholder || "Search products, orders..."}
              className="pl-9 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4300FF] text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 text-[#4300FF]"
            title="Toggle dark mode"
          >
            <FiMoon className="h-4 w-4" />
          </button>

          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setLangMenuOpen((p) => !p)}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 text-[#4300FF]"
              title="Language"
            >
              <FiGlobe className="h-5 w-5" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-28 bg-white border border-gray-200 rounded-lg shadow-md z-50">
                <button
                  onClick={() => changeLanguage("en")}
                  className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                    language === "en" ? "font-semibold text-[#4300FF]" : ""
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => changeLanguage("kh")}
                  className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                    language === "kh" ? "font-semibold text-[#4300FF]" : ""
                  }`}
                >
                  ភាសាខ្មែរ
                </button>
              </div>
            )}
          </div>

          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen((p) => !p)}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 text-[#4300FF]"
              title="Profile"
            >
              {user ? (
                <span className="h-8 w-8 rounded-full bg-white border border-[#4300FF] text-[#4300FF] grid place-items-center text-xs font-semibold">
                  {initials}
                </span>
              ) : (
                <FiUser className="h-5 w-5" />
              )}
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-gray-200 rounded-xl shadow-lg p-3">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 grid place-items-center font-semibold">
                    {initials || <FiUser className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      {user?.name || "Guest User"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user?.email || "Not signed in"}
                    </p>
                    {user?.role && (
                      <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded">
                        {user.role}
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t my-2" />

                <Link
                  to="/admin/profile"
                  className="flex items-center gap-2 px-2 py-1.5 text-sm rounded hover:bg-gray-50"
                  onClick={() => setProfileOpen(false)}
                >
                  <FiUser className="h-4 w-4 text-gray-600" /> View Profile
                </Link>
                <Link
                  to="/admin/settings/account"
                  className="flex items-center gap-2 px-2 py-1.5 text-sm rounded hover:bg-gray-50"
                  onClick={() => setProfileOpen(false)}
                >
                  <FiSettings className="h-4 w-4 text-gray-600" /> Account
                  Settings
                </Link>

                <div className="border-t my-2" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded text-red-600 hover:bg-red-50"
                >
                  <FiLogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
