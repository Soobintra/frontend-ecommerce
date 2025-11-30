// src/pages/profile/components/AvatarUploader.jsx
import React, { useRef, useState } from "react";

export default function AvatarUploader({ value, onChange }) {
  const [preview, setPreview] = useState(value);
  const fileRef = useRef(null);

  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    onChange(url); // in real app, upload & save URL from server
  }

  return (
    <div className="flex items-center gap-3">
      <img
        src={preview || value}
        alt="avatar"
        className="h-16 w-16 rounded-full object-cover ring-2 ring-gray-100"
      />
      <div className="flex items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFile}
        />
        <button
          type="button"
          className="px-3 py-2 rounded-lg border"
          onClick={() => fileRef.current?.click()}
        >
          Upload
        </button>
        <input
          className="border rounded-lg px-3 py-2"
          placeholder="Image URL"
          value={preview || ""}
          onChange={(e) => {
            setPreview(e.target.value);
            onChange(e.target.value);
          }}
        />
      </div>
    </div>
  );
}
