// src/pages/profile/sections/ConnectedAccounts.jsx
import React from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";

export default function ConnectedAccounts() {
  const { profile, update } = useProfile();

  function toggle(provider) {
    update({
      connected: {
        ...profile.connected,
        [provider]: !profile.connected[provider],
      },
    });
  }

  return (
    <SectionCard
      title="Connected Accounts"
      subtitle="Sign in faster with linked accounts."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border rounded-lg p-3 flex items-center justify-between">
          <div>
            <div className="font-medium">Google</div>
            <div className="text-xs text-gray-500">
              {profile.connected.google ? "Connected" : "Not connected"}
            </div>
          </div>
          <button
            className="px-3 py-2 rounded-lg border"
            onClick={() => toggle("google")}
          >
            {profile.connected.google ? "Disconnect" : "Connect"}
          </button>
        </div>
        <div className="border rounded-lg p-3 flex items-center justify-between">
          <div>
            <div className="font-medium">Apple</div>
            <div className="text-xs text-gray-500">
              {profile.connected.apple ? "Connected" : "Not connected"}
            </div>
          </div>
          <button
            className="px-3 py-2 rounded-lg border"
            onClick={() => toggle("apple")}
          >
            {profile.connected.apple ? "Disconnect" : "Connect"}
          </button>
        </div>
      </div>
    </SectionCard>
  );
}
