import React from "react";
import SupplierForm from "./SupplierForm";

export default function CreateSupplier({ onCancel, onSave }) {
  return (
    <div className="z-[999]">
      <SupplierForm onCancel={onCancel} onSave={onSave} />
    </div>
  );
}
