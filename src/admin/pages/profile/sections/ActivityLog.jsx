// src/pages/profile/sections/ActivityLog.jsx
import React, { useMemo, useState } from "react";
import { useProfile } from "../ProfileContext";
import SectionCard from "../../setting/components/SectionCard";

export default function ActivityLog() {
  const { profile } = useProfile();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return profile.activity.filter(
      (a) =>
        !s ||
        a.detail.toLowerCase().includes(s) ||
        a.type.toLowerCase().includes(s)
    );
  }, [profile.activity, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <SectionCard
      title="Activity Log"
      subtitle="Recent actions performed by this account."
    >
      <div className="flex gap-2">
        <input
          className="border rounded-lg px-3 py-2"
          placeholder="Search by type or detail…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <div className="text-sm text-gray-500 self-center">
          Total: {filtered.length}
        </div>
      </div>

      <div className="mt-2 border rounded-lg divide-y">
        {paged.map((a) => (
          <div key={a.id} className="p-3">
            <div className="text-xs text-gray-500">
              {a.ts} · {a.type}
            </div>
            <div className="font-medium">{a.detail}</div>
          </div>
        ))}
        {paged.length === 0 && (
          <div className="p-3 text-sm text-gray-500">No results.</div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 mt-3">
        <button
          className="px-3 py-2 rounded-lg border"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>
        <div className="text-sm">
          Page {page} / {totalPages}
        </div>
        <button
          className="px-3 py-2 rounded-lg border"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </SectionCard>
  );
}
