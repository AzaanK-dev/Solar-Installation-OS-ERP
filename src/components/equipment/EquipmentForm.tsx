"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { EQUIPMENT_TYPES, type Equipment } from "@/types";
import { Field, FormModal, inputCls } from "@/components/layout/ui";

export default function EquipmentForm({ item, onClose, onSaved }: {
  item: Equipment | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [type, setType] = useState(item?.type ?? EQUIPMENT_TYPES[0]);
  const [quantity, setQuantity] = useState(String(item?.quantity ?? ""));
  const [unitPrice, setUnitPrice] = useState(String(item?.unitPrice ?? ""));

  return (
    <FormModal title={item ? "Edit equipment" : "New equipment"} onClose={onClose} onSubmit={async () => {
      const parsedQuantity = Number(quantity);
      const parsedUnitPrice = Number(unitPrice);
      if (!name.trim()) throw new Error("Name is required.");
      if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) throw new Error("Enter a valid non-negative quantity.");
      if (unitPrice === "" || !Number.isFinite(parsedUnitPrice) || parsedUnitPrice < 0) throw new Error("Enter a valid non-negative unit price.");

      const data = { name: name.trim(), type, quantity: parsedQuantity, unitPrice: parsedUnitPrice };
      if (item) await api.equipment.update(item.id, data);
      else await api.equipment.create(data);
      onSaved();
    }}>
      <Field label="Name">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      </Field>
      <Field label="Type">
        <select className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
          {EQUIPMENT_TYPES.map((equipmentType) => <option key={equipmentType} value={equipmentType}>{equipmentType}</option>)}
        </select>
      </Field>
      <Field label="Quantity">
        <input type="number" min="0" step="1" className={inputCls} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      </Field>
      <Field label="Unit price">
        <input type="number" min="0" step="any" className={inputCls} value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
      </Field>
    </FormModal>
  );
}
