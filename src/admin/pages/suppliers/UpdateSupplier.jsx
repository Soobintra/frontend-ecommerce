import React from "react";
import SupplierForm from "./SupplierForm";

export default function UpdateSupplier({ initial, onCancel, onSave }) {
  return <SupplierForm initial={initial} onCancel={onCancel} onSave={onSave} />;
}
