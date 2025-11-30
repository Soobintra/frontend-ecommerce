// src/pages/settings/components/SectionCard.jsx
import React from "react";

export default function SectionCard({ title, subtitle, actions, children }) {
  return (
    <div className="border rounded-xl p-4 bg-white">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
