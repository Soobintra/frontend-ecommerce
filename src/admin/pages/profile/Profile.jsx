// src/pages/profile/Profile.jsx
import React, { useMemo, useState } from "react";
import Breadcrumbs from "../../../components/Breadcrumbs";
import { ProfileProvider } from "./ProfileContext";
import Overview from "./sections/Overview";
import AccountSecurity from "./sections/AccountSecurity";
import Sessions from "./sections/Sessions";
import Notifications from "./sections/Notifications";
import ApiKeys from "./sections/ApiKeys";
import ConnectedAccounts from "./sections/ConnectedAccounts";
import ActivityLog from "./sections/ActivityLog";
import DangerZone from "./sections/DangerZone";

const PANELS = [
  { key: "overview", label: "Overview", component: Overview },
  { key: "security", label: "Security", component: AccountSecurity },
  { key: "sessions", label: "Sessions", component: Sessions },
  { key: "notifications", label: "Notifications", component: Notifications },
  { key: "api", label: "API Keys", component: ApiKeys },
  { key: "connected", label: "Connected", component: ConnectedAccounts },
  { key: "activity", label: "Activity", component: ActivityLog },
  { key: "danger", label: "Danger Zone", component: DangerZone },
];

export default function Profile() {
  const [active, setActive] = useState("overview");
  const Active = useMemo(
    () => PANELS.find((p) => p.key === active)?.component ?? Overview,
    [active]
  );

  return (
    <ProfileProvider>
      <div className="space-y-4">
        <Breadcrumbs />
        <div className="bg-white border rounded-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-5">
            <aside className="border-r p-3 md:col-span-1">
              <div className="text-sm font-semibold mb-2">Profile</div>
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
            <main className="p-4 md:col-span-4">
              <Active />
            </main>
          </div>
        </div>
      </div>
    </ProfileProvider>
  );
}
