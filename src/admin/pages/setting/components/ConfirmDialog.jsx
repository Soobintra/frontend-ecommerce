// src/pages/settings/components/ConfirmDialog.jsx
import React from "react";

export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onClose,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-[95vw] max-w-md rounded-2xl shadow-xl border p-5">
        <div className="text-lg font-semibold mb-2">{title}</div>
        <p className="text-gray-600 text-sm">{message}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button className="px-3 py-2 rounded-lg border" onClick={onClose}>
            Cancel
          </button>
          <button
            className="px-3 py-2 rounded-lg bg-red-600 text-white"
            onClick={onConfirm}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
