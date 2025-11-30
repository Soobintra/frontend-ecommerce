// src/pages/settings/sections/General.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";

export default function General() {
  const { settings, setSection } = useSettings();
  const [form, setForm] = useState(settings.general);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setSection("general", form);
    setTimeout(() => setSaving(false), 300);
  }

  return (
    <SectionCard
      title="General"
      subtitle="Basic shop info used across receipts, invoices, and emails."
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Cafe Name</label>
          <input
            className="w-full border rounded-lg px-3 py-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your Cafe"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            className="w-full border rounded-lg px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="hello@yourcafe.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            className="w-full border rounded-lg px-3 py-2"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="(xxx) xxx-xxxx"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Logo URL</label>
          <input
            className="w-full border rounded-lg px-3 py-2"
            value={form.logo}
            onChange={(e) => setForm({ ...form, logo: e.target.value })}
            placeholder="https://…"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium mb-1">Address</label>
          <textarea
            rows="2"
            className="w-full border rounded-lg px-3 py-2"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Street, City, Country"
          />
        </div>
      </div>
    </SectionCard>
  );
}
