// src/pages/profile/sections/ApiKeys.jsx
import React, { useState } from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";

function mask(key) {
  if (!key) return "";
  return key.slice(0, 8) + "****" + key.slice(-4);
}

export default function ApiKeys() {
  const { profile, updateArray } = useProfile();
  const [label, setLabel] = useState("");

  function createKey() {
    if (!label.trim()) return;
    const raw =
      "sk_live_" +
      Math.random().toString(36).slice(2) +
      Math.random().toString(36).slice(2);
    const rec = {
      id: "KEY-" + Date.now(),
      label,
      lastUsed: "-",
      created: new Date().toISOString().slice(0, 10),
      masked: mask(raw),
    };
    updateArray("keys", [rec, ...profile.keys]);
    setLabel("");
    alert(
      `Copy your new API key now:\n\n${raw}\n\nYou won't be able to see it again.`
    );
  }
  function revoke(id) {
    updateArray(
      "keys",
      profile.keys.filter((k) => k.id !== id)
    );
  }

  return (
    <SectionCard
      title="API Keys"
      subtitle="For integrations and automation. Keep keys secret."
    >
      <div className="flex gap-2">
        <input
          className="border rounded-lg px-3 py-2 flex-1"
          placeholder="Label (e.g., Kiosk App)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <button className="px-3 py-2 rounded-lg border" onClick={createKey}>
          Create
        </button>
      </div>

      <div className="mt-3 border rounded-lg divide-y">
        {profile.keys.map((k) => (
          <div key={k.id} className="p-3 flex items-center gap-3">
            <div className="flex-1">
              <div className="font-medium">{k.label}</div>
              <div className="text-xs text-gray-500">
                Created {k.created} · Last used {k.lastUsed} · {k.masked}
              </div>
            </div>
            <button
              className="px-3 py-2 rounded-lg border text-red-600"
              onClick={() => revoke(k.id)}
            >
              Revoke
            </button>
          </div>
        ))}
        {profile.keys.length === 0 && (
          <div className="p-3 text-sm text-gray-500">No API keys yet.</div>
        )}
      </div>
    </SectionCard>
  );
}
