import { useState, useEffect, useMemo } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import menu from "../config/Menu";

export default function Sidebar({ collapsed, setCollapsed }) {
  const { pathname } = useLocation();
  const [openKey, setOpenKey] = useState(null);

  // Detect parent with active child
  useEffect(() => {
    const parentWithActiveChild = menu.find((item) =>
      item.children?.some((child) => pathname === `/admin${child.to}`)
    );
    if (parentWithActiveChild) {
      setOpenKey(parentWithActiveChild.key);
    }
  }, [pathname]);

  const handleToggle = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  const renderMenuItem = (item) => {
    const isOpen = openKey === item.key;
    const isActive =
      pathname === `/admin${item.to}` ||
      item.children?.some((child) => pathname === `/admin${child.to}`);

    // === Parent with children ===
    if (item.children) {
      return (
        <div key={item.key}>
          <button
            onClick={() => handleToggle(item.key)}
            className={`flex items-center justify-between w-full px-3 py-2 rounded-md transition-all duration-200 ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <div className="flex items-center gap-3">
              <item.icon size={18} />
              {/* ✅ hide label when collapsed */}
              {!collapsed && <span>{item.label}</span>}
            </div>
            {/* ✅ hide arrow when collapsed */}
            {!collapsed && (
              <span>{isOpen ? <FiChevronDown /> : <FiChevronRight />}</span>
            )}
          </button>

          {/* ✅ hide submenu when collapsed */}
          {!collapsed && isOpen && (
            <div className="ml-6 mt-1 space-y-1">
              {item.children.map((child) => (
                <NavLink
                  key={child.key}
                  to={`/admin${child.to}`}
                  className={({ isActive }) =>
                    `block px-4 py-2 rounded-md text-sm transition-all duration-200 ${
                      isActive
                        ? "bg-blue-500 text-white"
                        : "text-gray-700 hover:bg-blue-100"
                    }`
                  }
                >
                  {child.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      );
    }

    // === Single link item ===
    return (
      <NavLink
        key={item.key}
        to={`/admin${item.to}`}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 ${
            isActive
              ? "bg-blue-600 text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`
        }
        title={collapsed ? item.label : ""} // ✅ Tooltip when collapsed
      >
        <item.icon size={18} />
        {!collapsed && <span>{item.label}</span>}
      </NavLink>
    );
  };

  const renderedMenu = useMemo(
    () => menu.map((item) => renderMenuItem(item)),
    [menu, openKey, pathname, collapsed]
  );

  return (
    <div
      className={`h-full bg-white shadow-md transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Header / Logo */}
      <div className="p-4 text-lg font-bold text-blue-700 flex justify-center items-center">
        {/* ✅ Show only 'A' when collapsed */}
        {collapsed ? "A" : "Admin Panel"}
      </div>

      <nav
        className={`flex flex-col gap-1 ${
          collapsed ? "items-center" : "items-stretch"
        }`}
      >
        {renderedMenu}
      </nav>
    </div>
  );
}
