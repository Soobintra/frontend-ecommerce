// src/pages/settings/sections/Printers.jsx
import React, { useState } from "react";
import { useSettings } from "../SettingsContext";
import SectionCard from "../components/SectionCard";

export default function Printers() {
  const { settings, setSection } = useSettings();
  const [list, setList] = useState(settings.printers.list);
  const [def, setDef] = useState(settings.printers.default);
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setSection("printers", { list, default: def });
    setTimeout(() => setSaving(false), 300);
  }

  function add() {
    setList((prev) => [
      ...prev,
      { id: `PRN-${Date.now()}`, name: "New Printer", ip: "", type: "Receipt" },
    ]);
  }

  return (
    <SectionCard
      title="Printers"
      subtitle="Manage receipt/kitchen printers."
      actions={
        <div className="flex items-center gap-2">
          <button onClick={add} className="px-3 py-2 rounded-lg border">
            Add Printer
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
        {list.map((p) => (
          <div
            key={p.id}
            className="border rounded-lg p-3 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              className="border rounded-lg px-3 py-2"
              value={p.name}
              onChange={(e) =>
                setList((prev) =>
                  prev.map((x) =>
                    x.id === p.id ? { ...x, name: e.target.value } : x
                  )
                )
              }
              placeholder="Printer name"
            />
            <input
              className="border rounded-lg px-3 py-2"
              value={p.ip}
              onChange={(e) =>
                setList((prev) =>
                  prev.map((x) =>
                    x.id === p.id ? { ...x, ip: e.target.value } : x
                  )
                )
              }
              placeholder="IP / USB path"
            />
            <select
              className="border rounded-lg px-3 py-2"
              value={p.type}
              onChange={(e) =>
                setList((prev) =>
                  prev.map((x) =>
                    x.id === p.id ? { ...x, type: e.target.value } : x
                  )
                )
              }
            >
              <option>Receipt</option>
              <option>Kitchen</option>
              <option>Label</option>
            </select>
            <div className="flex items-center gap-2">
              <input
                type="radio"
                name="default-printer"
                checked={def === p.id}
                onChange={() => setDef(p.id)}
              />
              <span className="text-sm">Default</span>
              <button
                className="ml-auto px-3 py-2 rounded-lg border text-red-600"
                onClick={() =>
                  setList((prev) => prev.filter((x) => x.id !== p.id))
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <div className="text-sm text-gray-500">No printers configured.</div>
        )}
      </div>
    </SectionCard>
  );
}
