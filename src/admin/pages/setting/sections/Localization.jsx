// src/pages/settings/sections/Localization.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";

const currencies = ["USD", "EUR", "KHR", "THB", "VND"];
const locales = ["en-US", "km-KH", "th-TH", "vi-VN"];
const timezones = ["Asia/Phnom_Penh", "Asia/Bangkok", "Asia/Ho_Chi_Minh"];

export default function Localization() {
  const { settings, setSection } = useSettings();
  const [form, setForm] = useState(settings.localization);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setSection("localization", form);
    setTimeout(() => setSaving(false), 300);
  }

  return (
    <SectionCard
      title="Localization"
      subtitle="Currency, locale and timezone for formatting and reports."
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Currency</label>
          <select
            className="w-full border rounded-lg px-3 py-2"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
          >
            {currencies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Locale</label>
          <select
            className="w-full border rounded-lg px-3 py-2"
            value={form.locale}
            onChange={(e) => setForm({ ...form, locale: e.target.value })}
          >
            {locales.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Timezone</label>
          <select
            className="w-full border rounded-lg px-3 py-2"
            value={form.timezone}
            onChange={(e) => setForm({ ...form, timezone: e.target.value })}
          >
            {timezones.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
    </SectionCard>
  );
}
