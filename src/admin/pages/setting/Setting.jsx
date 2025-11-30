// src/pages/settings/Settings.jsx
import React, { useMemo, useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import { SettingsProvider } from "./SettingsContext";
import General from "./sections/General";
import Localization from "./sections/Localization";
import Taxes from "./sections/Taxes";
import ServiceCharges from "./sections/ServiceCharges";
import Payments from "./sections/Payments";
import Printers from "./sections/Printers";
import Receipts from "./sections/Receipts";
import Hours from "./sections/Hours";

const PANELS = [
  { key: "general", label: "General", component: General },
  { key: "localization", label: "Localization", component: Localization },
  { key: "taxes", label: "Taxes", component: Taxes },
  { key: "service", label: "Service Charges", component: ServiceCharges },
  { key: "payments", label: "Payments", component: Payments },
  { key: "printers", label: "Printers", component: Printers },
  { key: "receipts", label: "Receipts", component: Receipts },
  { key: "hours", label: "Store Hours", component: Hours },
];

export default function Settings() {
  const [active, setActive] = useState("general");
  const ActiveComp = useMemo(
    () => PANELS.find((p) => p.key === active)?.component ?? General,
    [active]
  );

  return (
    <SettingsProvider>
      <div className="space-y-4">
        <Breadcrumbs />
        <div className="bg-white border rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-5">
            {/* Left nav */}
            <aside className="border-r p-3 md:col-span-1">
              <div className="text-sm font-semibold mb-2">Settings</div>
              <nav className="flex md:flex-col gap-2 flex-wrap">
                {PANELS.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => setActive(p.key)}
                    className={`px-3 py-2 rounded-lg text-sm text-left border ${
                      active === p.key
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </nav>
            </aside>

            {/* Panel */}
            <main className="p-4 md:col-span-4">
              <ActiveComp />
            </main>
          </div>
        </div>
      </div>
    </SettingsProvider>
  );
}
