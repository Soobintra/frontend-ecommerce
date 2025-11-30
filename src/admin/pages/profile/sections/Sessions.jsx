// src/pages/profile/sections/Sessions.jsx
import React from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";

export default function Sessions() {
  const { profile, setField } = useProfile();

  function revoke(id) {
    setField(
      "sessions",
      profile.sessions.filter((s) => s.id !== id)
    );
  }

  function revokeAll() {
    setField("sessions", []);
  }

  return (
    <SectionCard
      title="Active Sessions"
      subtitle="Devices currently logged in to your account."
      actions={
        <button className="px-3 py-2 rounded-lg border" onClick={revokeAll}>
          Sign out all
        </button>
      }
    >
      <div className="divide-y">
        {profile.sessions.map((s) => (
          <div key={s.id} className="py-3 flex items-center gap-3">
            <div className="flex-1">
              <div className="font-medium">
                {s.device} · {s.ua}
              </div>
              <div className="text-xs text-gray-500">
                {s.ip} · Last active {s.lastActive}
              </div>
            </div>
            <button
              className="px-3 py-2 rounded-lg border text-red-600"
              onClick={() => revoke(s.id)}
            >
              Revoke
            </button>
          </div>
        ))}
        {profile.sessions.length === 0 && (
          <div className="py-6 text-sm text-gray-500">No active sessions.</div>
        )}
      </div>
    </SectionCard>
  );
}
