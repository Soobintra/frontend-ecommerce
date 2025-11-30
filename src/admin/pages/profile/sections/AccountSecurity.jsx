import React, { useState } from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";
import {
  updateEmail,
  updatePassword,
  toggleTwoFA,
} from "../../api/accountSecurityService";
import { useToast } from "../../../../components/ToastProvider";

export default function AccountSecurity() {
  const { profile, update } = useProfile();
  const toast = useToast();

  const [email, setEmail] = useState(profile.email || "");
  const [savingEmail, setSavingEmail] = useState(false);
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [savingPwd, setSavingPwd] = useState(false);
  const [twoFA, setTwoFA] = useState(Boolean(profile.two_fa_enabled));
  const [codes, setCodes] = useState(profile.backup_codes || []);
  const [toggling2FA, setToggling2FA] = useState(false);

  async function saveEmail() {
    try {
      setSavingEmail(true);
      const res = await updateEmail(email);
      update(res.data || res);
      toast.success(res.message || "Email updated");
    } catch (e) {
      toast.error(e.message || "Failed to update email");
    } finally {
      setSavingEmail(false);
    }
  }

  async function savePassword() {
    if (!pwd.next || pwd.next !== pwd.confirm) {
      toast.error("New password and confirmation must match");
      return;
    }
    try {
      setSavingPwd(true);
      const res = await updatePassword(pwd.current, pwd.next, pwd.confirm);
      toast.success(res.message || "Password updated");
      setPwd({ current: "", next: "", confirm: "" });
    } catch (e) {
      toast.error(e.message || "Failed to update password");
    } finally {
      setSavingPwd(false);
    }
  }

  async function toggle2FA() {
    try {
      setToggling2FA(true);
      const enabled = !twoFA;
      const res = await toggleTwoFA(enabled);
      setTwoFA(enabled);
      setCodes(res.backupCodes || []);
      // Optionally update profile in context
      update({
        two_fa_enabled: enabled,
        backup_codes: res.backupCodes || null,
      });
      toast.success(res.message || (enabled ? "2FA enabled" : "2FA disabled"));
    } catch (e) {
      toast.error(e.message || "Failed to toggle 2FA");
    } finally {
      setToggling2FA(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Email Section */}
      <SectionCard
        title="Login Email"
        subtitle="Used for authentication and alerts."
        actions={
          <button
            onClick={saveEmail}
            disabled={savingEmail}
            className="px-3 py-2 rounded-lg bg-indigo-600 text-white"
          >
            {savingEmail ? "Saving…" : "Save"}
          </button>
        }
      >
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
        />
      </SectionCard>

      {/* Password Section */}
      <SectionCard
        title="Password"
        subtitle="Choose a strong, unique password."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            placeholder="Current password"
            value={pwd.current}
            onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="password"
            placeholder="New password"
            value={pwd.next}
            onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="password"
            placeholder="Confirm"
            value={pwd.confirm}
            onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
            className="border rounded-lg px-3 py-2"
          />
        </div>
        <div className="flex justify-end mt-2">
          <button
            onClick={savePassword}
            disabled={savingPwd}
            className="px-3 py-2 rounded-lg border"
          >
            {savingPwd ? "Saving…" : "Update Password"}
          </button>
        </div>
      </SectionCard>

      {/* 2FA Section */}
      <SectionCard
        title="Two-Factor Authentication (2FA)"
        subtitle="Add a second layer of security."
      >
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={twoFA}
            onChange={toggle2FA}
            disabled={toggling2FA}
          />
          <span className="text-sm">Enable 2FA</span>
        </label>
        {twoFA && (
          <div className="mt-2">
            <div className="text-sm text-gray-600 mb-1">
              Backup codes (store safely):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(codes || []).map((c) => (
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
