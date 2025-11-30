// src/pages/settings/sections/Receipts.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";

export default function Receipts() {
  const { settings, setSection } = useSettings();
  const [form, setForm] = useState(settings.receipts);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setSection("receipts", form);
    setTimeout(() => setSaving(false), 300);
  }

  return (
    <SectionCard
      title="Receipts"
      subtitle="Customize printed receipt header/footer and logo."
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
      <label className="inline-flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.showLogo}
          onChange={(e) => setForm({ ...form, showLogo: e.target.checked })}
        />
        <span className="text-sm">Show logo on receipt</span>
      </label>

      <div>
        <label className="block text-sm font-medium mb-1">Header</label>
        <textarea
          rows="2"
          className="w-full border rounded-lg px-3 py-2"
          value={form.header}
          onChange={(e) => setForm({ ...form, header: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Footer</label>
        <textarea
          rows="2"
          className="w-full border rounded-lg px-3 py-2"
          value={form.footer}
          onChange={(e) => setForm({ ...form, footer: e.target.value })}
        />
      </div>

      <label className="inline-flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.showQR}
          onChange={(e) => setForm({ ...form, showQR: e.target.checked })}
        />
        <span className="text-sm">Show QR code for feedback/loyalty</span>
      </label>
    </SectionCard>
  );
}
