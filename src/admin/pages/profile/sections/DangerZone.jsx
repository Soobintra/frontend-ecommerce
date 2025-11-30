// src/pages/profile/sections/DangerZone.jsx
import React, { useState } from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";

export default function DangerZone() {
  const { profile, update } = useProfile();
  const [confirming, setConfirming] = useState(false);

  function deactivate() {
    update({ deactivatedAt: new Date().toISOString() });
    setConfirming(false);
    alert("Account deactivated (demo).");
  }
  function deleteAcc() {
    localStorage.removeItem("cafe.profile.v1");
    alert("Account deleted (demo). Reload the app to re-seed.");
  }

  return (
    <SectionCard
      title="Danger Zone"
      subtitle="Irreversible actions. Be careful."
    >
      <div className="border rounded-lg p-3">
        <div className="font-medium mb-1">Deactivate Account</div>
        <p className="text-sm text-gray-600">
          Temporarily disable login and access.
        </p>
        <button
          className="mt-2 px-3 py-2 rounded-lg border"
          onClick={() => setConfirming(true)}
        >
          Deactivate
        </button>
      </div>

      <div className="border rounded-lg p-3">
        <div className="font-medium mb-1 text-red-600">Delete Account</div>
        <p className="text-sm text-gray-600">
          Permanently remove profile and data (demo only).
        </p>
        <button
          className="mt-2 px-3 py-2 rounded-lg border text-red-600"
          onClick={deleteAcc}
        >
          Delete Account
        </button>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-50 grid place-items-center">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setConfirming(false)}
          />
          <div className="relative bg-white w-[95vw] max-w-md rounded-2xl shadow-xl border p-5">
            <div className="text-lg font-semibold mb-2">
              Deactivate account?
            </div>
            <p className="text-sm text-gray-600">
              You can re-enable later by contacting an admin.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="px-3 py-2 rounded-lg border"
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                className="px-3 py-2 rounded-lg bg-red-600 text-white"
                onClick={deactivate}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
