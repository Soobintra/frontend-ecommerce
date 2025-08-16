import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";
import { menu } from "../config/Menu";

export default function Sidebar({ collapsed }) {
  const { pathname } = useLocation();
  const [openKey, setOpenKey] = useState(null);

  useEffect(() => {
    const parentWithActiveChild = menu.find((m) =>
      m.children?.some((c) => pathname.startsWith(c.to))
    );
    setOpenKey(parentWithActiveChild?.key ?? null);
  }, [pathname]);

  return (
    <aside
      style={{ width: collapsed ? 90 : 220 }}
      className="hidden lg:flex flex-col z-50 h-screen flex-shrink-0
                 overflow-y-hidden overflow-x-visible
                 border-r bg-gray-50 transition-[width] duration-300 ease-in-out"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 p-4">
        <img src="1.5M-logo_Color.png" className="w-10 ml-1" alt="1.5M" />
        <div
          className={`whitespace-nowrap transition-all duration-200 ease-out
            ${collapsed ? "opacity-0 max-w-0" : "opacity-100 max-w-[160px]"}`}
        >
          <div className="text-sm text-[#4300FF] font-semibold">NPIC 1.5M Shop</div>
          <div className="text-xs text-[#4300FF]">Admin Management</div>
        </div>
      </div>

      {/* Menu */}
      <nav className="bg-[#4300FF] p-3 flex-1 space-y-1 overflow-y-auto overflow-x-hidden relative">
        {menu.map((item) =>
          item.children ? (
            <SubMenu
              key={item.key}
              item={item}
              collapsed={collapsed}
              open={openKey === item.key}
              onToggle={() =>
                setOpenKey((k) => (k === item.key ? null : item.key))
              }
            />
          ) : (
            <SimpleLink key={item.key} item={item} collapsed={collapsed} />
          )
        )}
      </nav>
    </aside>
  );
}

function SimpleLink({ item, collapsed }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 px-3 py-3 rounded-lg transition-colors
         ${
           isActive
             ? "bg-[#6B8BFF] text-[#F3F3E0]"
             : "hover:bg-[#4E71FF] hover:text-[#F3F3E0]"
         }`
      }
    >
      <span className="shrink-0 text-[#EAEBD0]">
        {Icon && <Icon className="w-6 h-6" />}
      </span>
      <span
        className={`overflow-hidden text-[#EAEBD0] whitespace-nowrap transition-all duration-200
          ${collapsed ? "opacity-0 max-w-0" : "opacity-100 max-w-[160px]"}`}
      >
        {item.label}
      </span>

      {collapsed && (
        <span
          role="tooltip"
          className="absolute left-full top-1/2 -translate-y-1/2 ml-2
                     rounded-md bg-[#8DD8FF] text-[#5409DA] text-xs px-2 py-2 shadow-lg
                     z-[9999] opacity-0 translate-x-1 transition-all duration-150
                     group-hover:opacity-100 group-hover:translate-x-0 whitespace-nowrap max-w-[200px] truncate"
          style={{ pointerEvents: "none" }}
        >
          {item.label}
        </span>
      )}
    </NavLink>
  );
}

function SubMenu({ item, collapsed, open, onToggle }) {
  const Icon = item.icon;
  const { pathname } = useLocation();

  const parentActive = useMemo(
    () => item.children?.some((c) => pathname.startsWith(c.to)),
    [pathname, item.children]
  );

  const Parent = (
    <button
      type="button"
      onClick={!collapsed ? onToggle : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={`group relative w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors
        ${
          parentActive
            ? "bg-[#6B8BFF] text-[#F3F3E0]"
            : "hover:bg-[#4E71FF] hover:text-[#F3F3E0]"
        }`}
    >
      <span className="shrink-0 text-[#EAEBD0]">
        {Icon && <Icon className="w-6 h-6" />}
      </span>
      <span
        className={`overflow-hidden text-[#EAEBD0] whitespace-nowrap transition-all duration-200 flex-1 text-left
          ${collapsed ? "opacity-0 max-w-0" : "opacity-100 max-w-[140px]"}`}
      >
        {item.label}
      </span>

      {!collapsed && (
        <span className="text-[#EAEBD0]">
          {open ? <FiChevronDown /> : <FiChevronRight />}
        </span>
      )}

      {collapsed && (
        <span
          role="tooltip"
          className="absolute left-full top-1/2 -translate-y-1/2 ml-2
                     rounded-md bg-[#8DD8FF] text-[#5409DA] text-xs px-2 py-2 shadow-lg
                     z-[9999] opacity-0 translate-x-1 transition-all duration-150
                     group-hover:opacity-100 group-hover:translate-x-0 whitespace-nowrap max-w-[200px] truncate"
          style={{ pointerEvents: "none" }}
        >
          {item.label}
        </span>
      )}
    </button>
  );

  return (
    <div className="relative">
      {Parent}

      {!collapsed && (
        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ml-9
            ${open ? "max-h-72 opacity-100" : "max-h-0 opacity-0"}`}
        >
          <ul className="py-1 space-y-1">
            {item.children.map((c) => (
              <li key={c.to}>
                <NavLink
                  to={c.to}
                  end
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-md text-sm ${
                      isActive
                        ? "bg-[#6B8BFF] text-[#F3F3E0]"
                        : "hover:bg-[#6B8BFF] text-[#F3F3E0]"
                    }`
                  }
                >
                  {c.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {collapsed && (
        <div
          className="pointer-events-none absolute left-full top-0 ml-2 w-44
                     opacity-0 translate-x-1 transition-all duration-150
                     group-hover:opacity-100 group-hover:translate-x-0 z-[9999]"
        >
          <div className="rounded-md bg-white shadow-lg border">
            <div className="px-3 py-2 text-xs font-semibold text-gray-600 border-b">
              {item.label}
            </div>
            <ul className="py-1">
              {item.children.map((c) => (
                <li key={c.to}>
                  <NavLink
                    to={c.to}
                    className={({ isActive }) =>
                      `block px-3 py-2 text-sm ${
                        isActive
                          ? "bg-gray-100 font-medium"
                          : "hover:bg-gray-100"
                      }`
                    }
                  >
                    {c.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
