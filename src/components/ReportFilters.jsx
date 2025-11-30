import React from "react";

export default function ReportFilters({ filters, onChange, extra = null }) {
  // filters: { from, to, query, selectA?, selectB? }
  const set = (k, v) => onChange({ ...filters, [k]: v });

  return (
    <div className="bg-white border rounded-xl p-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 flex-1">
        <div>
          <label className="block text-xs text-gray-600 mb-1">From</label>
          <input
            type="date"
            className="w-full border rounded-lg px-3 py-2"
            value={filters.from}
            onChange={(e) => set("from", e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">To</label>
          <input
            type="date"
            className="w-full border rounded-lg px-3 py-2"
            value={filters.to}
            onChange={(e) => set("to", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-gray-600 mb-1">Search</label>
          <input
            placeholder="Search name/ref/notes…"
            className="w-full border rounded-lg px-3 py-2"
            value={filters.query}
            onChange={(e) => set("query", e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {extra}
        <button
          onClick={() =>
            onChange({
              from: "",
              to: "",
              query: "",
              selectA: "All",
              selectB: "All",
            })
          }
          className="px-3 py-2 rounded-lg border"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
