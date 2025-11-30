import React from "react";

function exportToCSV(rows, filename = "report.csv") {
  if (!rows?.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportButtons({ rows, filename }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => exportToCSV(rows, filename)}
        className="px-3 py-2 rounded-lg border"
      >
        Export CSV
      </button>
      <button
        onClick={() => window.print()}
        className="px-3 py-2 rounded-lg border"
      >
        Print
      </button>
    </div>
  );
}
