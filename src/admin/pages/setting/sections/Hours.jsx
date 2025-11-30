// src/pages/settings/sections/Hours.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Hours() {
  const { settings, setSection } = useSettings();
  const [days, setDays] = useState(settings.hours.days);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setSection("hours", { days });
    setTimeout(() => setSaving(false), 300);
  }

  return (
    <SectionCard
      title="Store Hours"
      subtitle="Set opening and closing times by day."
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
      <div className="space-y-2">
        {days
          .slice()
          .sort((a, b) => a.d - b.d)
          .map((row) => (
            <div
              key={row.d}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center border rounded-lg p-3"
            >
              <div className="font-medium">{DAY_LABELS[row.d]}</div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Open</label>
                <input
                  type="time"
                  className="border rounded-lg px-3 py-2"
                  value={row.open}
                  onChange={(e) =>
                    setDays((prev) =>
                      prev.map((x) =>
                        x.d === row.d ? { ...x, open: e.target.value } : x
                      )
                    )
                  }
                  disabled={row.closed}
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Close</label>
                <input
                  type="time"
                  className="border rounded-lg px-3 py-2"
                  value={row.close}
                  onChange={(e) =>
                    setDays((prev) =>
                      prev.map((x) =>
                        x.d === row.d ? { ...x, close: e.target.value } : x
                      )
                    )
                  }
                  disabled={row.closed}
                />
              </div>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={row.closed}
                  onChange={(e) =>
                    setDays((prev) =>
                      prev.map((x) =>
                        x.d === row.d ? { ...x, closed: e.target.checked } : x
                      )
                    )
                  }
                />
                <span className="text-sm">Closed</span>
              </label>
            </div>
          ))}
      </div>
    </SectionCard>
  );
}
