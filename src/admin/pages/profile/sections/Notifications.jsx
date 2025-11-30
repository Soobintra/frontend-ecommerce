// src/pages/profile/sections/Notifications.jsx
import React, { useState } from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";

export default function Notifications() {
  const { profile, update } = useProfile();
  const [form, setForm] = useState(profile.notify);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    update({ notify: form });
    setTimeout(() => setSaving(false), 300);
  }

  return (
    <SectionCard
      title="Notifications"
      subtitle="Pick your channels and topics."
      actions={
        <button
          onClick={save}
          disabled={saving}
          className="px-3 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      }
    >
      <div className="flex items-center gap-4">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.checked })}
          />
          <span className="text-sm">Email</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.sms}
            onChange={(e) => setForm({ ...form, sms: e.target.checked })}
          />
          <span className="text-sm">SMS</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.push}
            onChange={(e) => setForm({ ...form, push: e.target.checked })}
          />
          <span className="text-sm">App Push</span>
        </label>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {Object.entries(form.topics).map(([k, v]) => (
          <label key={k} className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={v}
              onChange={(e) =>
                setForm({
                  ...form,
                  topics: { ...form.topics, [k]: e.target.checked },
                })
              }
            />
            <span className="text-sm capitalize">
              {k.replace(/([A-Z])/g, " $1")}
            </span>
          </label>
        ))}
      </div>
    </SectionCard>
  );
}
