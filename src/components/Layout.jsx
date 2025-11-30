// Layout.jsx
import { useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar collapsed={collapsed} />
      <div className="flex flex-col flex-1">
        <Navbar onToggleSidebar={() => setCollapsed((prev) => !prev)} />
        <main className="p-4 flex-1">{children}</main>
      </div>
    </div>
  );
}
