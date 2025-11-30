// src/pages/settings/sections/ServiceCharges.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";

export default function ServiceCharges() {
  const { settings, setSection } = useSettings();
  const [form, setForm] = useState(settings.service);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setSection("service", form);
    setTimeout(() => setSaving(false), 300);
  }

  return (
    <SectionCard
      title="Service Charges"
      subtitle="Optional service percent applied to orders."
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
        <span className="text-sm">Enable service charge</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Percent (%)</label>
          <input
            type="number"
            step="0.1"
            className="w-full border rounded-lg px-3 py-2"
            value={form.percent}
            onChange={(e) =>
              setForm({ ...form, percent: Number(e.target.value) })
            }
            disabled={!form.enabled}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Auto apply</label>
          <select
            className="w-full border rounded-lg px-3 py-2"
            value={form.autoApply ? "yes" : "no"}
            onChange={(e) =>
              setForm({ ...form, autoApply: e.target.value === "yes" })
            }
            disabled={!form.enabled}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
      </div>
    </SectionCard>
  );
}
