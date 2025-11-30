// src/pages/settings/sections/Payments.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";
import ConfirmDialog from "../components/ConfirmDialog";

export default function Payments() {
  const { settings, setSection } = useSettings();
  const [list, setList] = useState(settings.payments.methods);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);

  function save() {
    setSaving(true);
    setSection("payments", { methods: list });
    setTimeout(() => setSaving(false), 300);
  }

  function addMethod() {
    setList((prev) => [
      ...prev,
      { key: `custom-${Date.now()}`, label: "Custom", enabled: true },
    ]);
  }

  function removeMethod(key) {
    setConfirm({ key });
  }

  return (
    <>
      <SectionCard
        title="Payments"
        subtitle="Enable payment methods and customize labels."
        actions={
          <div className="flex items-center gap-2">
            <button onClick={addMethod} className="px-3 py-2 rounded-lg border">
              Add Method
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="px-3 py-2 rounded-lg bg-indigo-600 text-white disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          {list.map((m) => (
            <div
              key={m.key}
              className="flex items-center gap-3 border rounded-lg p-3"
            >
              <input
                type="checkbox"
                checked={m.enabled}
                onChange={(e) =>
                  setList((prev) =>
                    prev.map((x) =>
                      x.key === m.key ? { ...x, enabled: e.target.checked } : x
                    )
                  )
                }
              />
              <input
                className="flex-1 border rounded-lg px-3 py-2"
                value={m.label}
                onChange={(e) =>
                  setList((prev) =>
                    prev.map((x) =>
                      x.key === m.key ? { ...x, label: e.target.value } : x
                    )
                  )
                }
              />
              <button
                onClick={() => removeMethod(m.key)}
                className="px-3 py-2 rounded-lg border text-red-600"
              >
                Remove
              </button>
            </div>
          ))}
          {list.length === 0 && (
            <div className="text-sm text-gray-500">
              No payment methods. Click “Add Method”.
            </div>
          )}
        </div>
      </SectionCard>

      <ConfirmDialog
        open={!!confirm}
        title="Remove payment method?"
        message="This will remove the payment option from checkout."
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          setList((prev) => prev.filter((x) => x.key !== confirm.key));
          setConfirm(null);
        }}
      />
    </>
  );
}
