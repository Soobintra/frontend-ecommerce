import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Not logged in
  if (!token || !user) {
    return <Navigate to="/auth/sign-in" replace />;
  }

  // Check if route starts with /admin
  const isAdminRoute = location.pathname.startsWith("/admin");

  // If not admin and tries to access admin page
  if (isAdminRoute && user.role !== "admin") {
    // cashier or customer gets sent to client area
    return <Navigate to="/client" replace />;
  }

  // Otherwise, allow access
  return children;
}
