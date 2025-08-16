import { useState, useEffect, useRef } from "react";
import { FiMenu, FiX, FiUser, FiSearch, FiMoon, FiGlobe } from "react-icons/fi";
import en from "../locales/english.json";
import kh from "../locales/khmer.json";
const languages = { en, kh };

export default function Navbar({ collapsed, onToggleSidebar }) {
  const [language, setLanguage] = useState("en");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef(null);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    setLangMenuOpen(false);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
    }
    if (langMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [langMenuOpen]);

  const t = languages[language];

  return (
    <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
      <div className="flex items-center justify-between gap-2 p-3 relative">
        <div className="flex gap-3">
          <button
            onClick={onToggleSidebar}
            className="flex items-center justify-center w-10 h-10 hover:bg-gray-100"
          >
            {collapsed ? (
              <FiMenu className="h-5 w-5 text-[#4300FF]" />
            ) : (
              <FiX className="h-5 w-5 text-[#4300FF]" />
            )}
          </button>

          <div className="relative w-full max-w-xl">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4300FF]" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              className="pl-9 pr-4 text-[#4300FF] py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring focus:ring-blue-300"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <button className="flex items-center justify-center bg-[#4E71FF] text-[#FBF3D5] rounded-lg w-10 h-10 hover:bg-[#58A0C8]">
            <FiUser className="h-5 w-5" />
          </button>

          <button className="flex items-center justify-center bg-[#4E71FF] text-[#FBF3D5] rounded-lg w-10 h-10 hover:bg-[#58A0C8]">
            <FiMoon className="h-4 w-4" />
          </button>

          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setLangMenuOpen((prev) => !prev)}
              className="flex items-center justify-center bg-[#4E71FF] text-[#FBF3D5] rounded-lg w-10 h-10 hover:bg-[#58A0C8]"
              title={t.languageLabel}
            >
              <FiGlobe className="h-5 w-5" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-28 bg-white border border-gray-200 rounded-lg shadow-md z-50">
                <button
                  onClick={() => changeLanguage("en")}
                  className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                    language === "en" ? "font-bold text-[#4300FF]" : ""
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => changeLanguage("kh")}
                  className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                    language === "kh" ? "font-bold text-[#4300FF]" : ""
                  }`}
                >
                  ភាសាខ្មែរ
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
