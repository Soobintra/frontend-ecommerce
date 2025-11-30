import { useState } from "react";
import { useLocation, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

export default function AppLayout() {
  // AppLayout owns collapsed state and passes setter down
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const authRoutes = [
    "/auth/sign-in",
    "/auth/sign-up",
    "/auth/forgot-password",
  ];
  const isAuthPage = authRoutes.includes(location.pathname);

  // If on an auth page, we don't render the admin layout
  if (isAuthPage) return <Outlet />;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* pass both collapsed boolean and setter */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="flex flex-col flex-1 overflow-hidden">
        {/* pass setter so Navbar can call setCollapsed(true/false) */}
        <Navbar collapsed={collapsed} onToggleSidebar={setCollapsed} />

        <main className="flex-1 overflow-y-auto p-4 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
