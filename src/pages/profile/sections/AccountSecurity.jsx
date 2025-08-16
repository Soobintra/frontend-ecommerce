// src/pages/profile/sections/AccountSecurity.jsx
import React, { useState } from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";

export default function AccountSecurity() {
  const { profile, update } = useProfile();
  const [email, setEmail] = useState(profile.email);
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [twoFA, setTwoFA] = useState(profile.twoFA);
  const [codes, setCodes] = useState(profile.backupCodes);
  const [saving, setSaving] = useState(false);

  function saveEmail() {
    setSaving(true);
    update({ email });
    setTimeout(() => setSaving(false), 300);
  }
  function savePassword() {
    if (!pwd.next || pwd.next !== pwd.confirm) return;
    // simulate success
    setPwd({ current: "", next: "", confirm: "" });
    // In real app: call API
  }
  function toggle2FA() {
    const enabled = !twoFA;
    setTwoFA(enabled);
    const newCodes = enabled
      ? Array.from({ length: 6 }, () =>
          Math.random().toString(36).slice(2, 8).toUpperCase()
        )
      : [];
    setCodes(newCodes);
    update({ twoFA: enabled, backupCodes: newCodes });
  }

  return (
    <div className="space-y-4">
      <SectionCard
        title="Login Email"
        subtitle="Used for authentication and alerts."
        actions={
          <button
            onClick={saveEmail}
            disabled={saving}
            className="px-3 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        }
      >
        <input
          className="w-full border rounded-lg px-3 py-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </SectionCard>

      <SectionCard
        title="Password"
        subtitle="Choose a strong, unique password."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            className="border rounded-lg px-3 py-2"
            placeholder="Current password"
            value={pwd.current}
            onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
          />
          <input
            type="password"
            className="border rounded-lg px-3 py-2"
            placeholder="New password"
            value={pwd.next}
            onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
          />
          <input
            type="password"
            className="border rounded-lg px-3 py-2"
            placeholder="Confirm new password"
            value={pwd.confirm}
            onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
          />
        </div>
        <div className="flex justify-end">
          <button
            onClick={savePassword}
            className="px-3 py-2 rounded-lg border"
          >
            Update Password
          </button>
        </div>
      </SectionCard>

      <SectionCard
        title="Two-Factor Authentication (2FA)"
        subtitle="Add a second layer of security."
      >
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={twoFA} onChange={toggle2FA} />
          <span className="text-sm">Enable 2FA</span>
        </label>
        {twoFA && (
          <div className="mt-2">
            <div className="text-sm text-gray-600 mb-1">
              Backup codes (store safely):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {codes.map((c) => (
                <code
                  key={c}
                  className="px-3 py-2 rounded-lg bg-gray-50 border text-sm"
                >
                  {c}
                </code>
              ))}
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
