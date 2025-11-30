// src/pages/settings/sections/Taxes.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";

export default function Taxes() {
  const { settings, setSection } = useSettings();
  const [form, setForm] = useState(settings.taxes);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setSection("taxes", form);
    setTimeout(() => setSaving(false), 300);
  }

  return (
    <SectionCard
      title="Taxes"
      subtitle="Configure VAT/GST rate and whether it’s included in prices."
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
      <label className="inline-flex items-center gap-2 mb-2">
        <input
          type="checkbox"
          checked={form.enabled}
          onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
        />
        <span className="text-sm">Enable tax</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Rate (%)</label>
          <input
            type="number"
            step="0.1"
            className="w-full border rounded-lg px-3 py-2"
            value={form.rate}
            onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })}
            disabled={!form.enabled}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Calculation</label>
          <select
            className="w-full border rounded-lg px-3 py-2"
            value={form.inclusive ? "inclusive" : "exclusive"}
            onChange={(e) =>
              setForm({ ...form, inclusive: e.target.value === "inclusive" })
            }
            disabled={!form.enabled}
          >
            <option value="exclusive">Exclusive (add on top)</option>
            <option value="inclusive">Inclusive (included in price)</option>
          </select>
        </div>
      </div>
    </SectionCard>
  );
}
