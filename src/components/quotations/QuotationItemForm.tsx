"use client";
import { useState } from "react";
import { Hash, Package } from "lucide-react";
import { api } from "@/lib/api";
import type { Equipment, QuotationItem } from "@/types";
import { FormModal, money } from "@/components/layout/ui";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

export default function QuotationItemForm({ quotationId, item, equipment, usedIds, onClose, onSaved }: {
  quotationId: number; item: QuotationItem | null; equipment: Equipment[]; usedIds: number[]; onClose: () => void; onSaved: () => void;
}) {
  const [equipmentId, setEquipmentId] = useState(String(item?.equipmentId ?? ""));
  const [quantity, setQuantity] = useState(String(item?.quantity ?? "1"));
  const selected = equipment.find((e) => e.id === Number(equipmentId));
  return (
    <FormModal title={item ? "Edit item quantity" : "Add item"} onClose={onClose} onSubmit={async () => {
      const q = Number(quantity);
      if (!equipmentId) throw new Error("Select equipment.");
      if (!Number.isInteger(q) || q < 1) throw new Error("Quantity must be a whole number of 1 or more.");
      if (item) await api.quotations.updateItem(quotationId, item.id, { quantity: q });
      else await api.quotations.addItem(quotationId, { equipmentId: Number(equipmentId), quantity: q });
      onSaved();
    }}>
      <SelectField label="Equipment" icon={Package} value={equipmentId} disabled={!!item} className="disabled:opacity-60" onChange={(e) => setEquipmentId(e.target.value)}>
        <option value="">Select equipment…</option>
        {equipment.filter((e) => !usedIds.includes(e.id) || e.id === item?.equipmentId).map((e) => (
          <option key={e.id} value={e.id}>{e.name} — {money(e.unitPrice)} ({e.quantity} in stock)</option>
        ))}
      </SelectField>
      <TextField label="Quantity" icon={Hash} type="number" min="1" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      {selected && (
        <dl className="grid grid-cols-2 gap-3 rounded-lg bg-canvas p-3 text-sm">
          <div><dt className="text-fg-muted">Unit price</dt><dd className="font-semibold tabular-nums">{money(selected.unitPrice)}</dd></div>
          <div><dt className="text-fg-muted">In stock</dt><dd className="font-semibold tabular-nums">{selected.quantity}</dd></div>
        </dl>
      )}
    </FormModal>
  );
}