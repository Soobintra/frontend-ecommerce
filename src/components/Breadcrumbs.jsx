// src/components/Breadcrumbs.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Breadcrumbs() {
  const location = useLocation();

  // Split path into parts
  const parts = location.pathname.split("/").filter(Boolean);

  return (
    <nav className="text-sm text-gray-500 mt-2 mb-4">
      <ol className="flex items-center gap-2 flex-wrap">
        <li>
          <Link to="/dashboard" className="hover:text-gray-700 text-blue-600">
            Dashboard
          </Link>
        </li>

        {parts.map((part, idx) => {
          const path = "/" + parts.slice(0, idx + 1).join("/");
          const isLast = idx === parts.length - 1;
          const label = part.charAt(0).toUpperCase() + part.slice(1);

          return (
            <React.Fragment key={path}>
              <li>/</li>
              <li className={isLast ? "text-gray-600" : "text-blue-600"}>
                {isLast ? (
                  <span>{label}</span>
                ) : (
                  <Link to={path} className="hover:text-gray-700">
                    {label}
                  </Link>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
