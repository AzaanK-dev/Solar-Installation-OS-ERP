"use client";
import { useState } from "react";
import { Package, Plus, Trash2, User } from "lucide-react";
import { api } from "@/lib/api";
import type { Customer, Equipment, Lead } from "@/types";
import { FormModal, leadLabel, money } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

type Row = { equipmentId: string; quantity: string };

export default function QuotationForm({ leads, customers, equipment, onClose, onSaved }: {
  leads: Lead[]; customers: Customer[]; equipment: Equipment[]; onClose: () => void; onSaved: () => void;
}) {
  const [leadId, setLeadId] = useState("");
  const [rows, setRows] = useState<Row[]>([{ equipmentId: "", quantity: "1" }]);
  const upd = (i: number, p: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const lineTotal = (r: Row) => (equipment.find((e) => e.id === Number(r.equipmentId))?.unitPrice ?? 0) * (Number(r.quantity) || 0);
  // Preview only — the backend calculates the real totalPrice.
  const preview = rows.reduce((s, r) => s + lineTotal(r), 0);
  return (
    <FormModal title="New quotation" label="Create quotation" onClose={onClose} onSubmit={async () => {
      if (!leadId) throw new Error("Select a lead.");
      const items = rows.map((r) => ({ equipmentId: Number(r.equipmentId), quantity: Number(r.quantity) }));
      if (items.some((i) => !i.equipmentId)) throw new Error("Select equipment for every row.");
      if (items.some((i) => !Number.isInteger(i.quantity) || i.quantity < 1)) throw new Error("Quantities must be whole numbers of 1 or more.");
      if (new Set(items.map((i) => i.equipmentId)).size !== items.length) throw new Error("Each equipment item can only be added once.");
      await api.quotations.create({ leadId: Number(leadId), items });
      onSaved();
    }}>
      <SelectField label="Lead" icon={User} value={leadId} onChange={(e) => setLeadId(e.target.value)}>
        <option value="">Select lead…</option>
        {leads.map((l) => <option key={l.id} value={l.id}>{leadLabel(l, customers)}</option>)}
      </SelectField>

      <div className="space-y-3">
        <span className="block text-sm font-medium">Items</span>
        <div className="max-h-72 space-y-3 overflow-y-auto p-1">
          {rows.map((r, i) => (
            <div key={i} className="space-y-3 rounded-lg border bg-canvas p-3">
              <SelectField label={`Item ${i + 1}`} icon={Package} value={r.equipmentId} onChange={(e) => upd(i, { equipmentId: e.target.value })}>
                <option value="">Select equipment…</option>
                {equipment.map((e) => <option key={e.id} value={e.id}>{e.name} — {money(e.unitPrice)} ({e.quantity} in stock)</option>)}
              </SelectField>
              <div className="flex items-end gap-3">
                <div className="w-24">
                  <TextField label="Quantity" type="number" min="1" step="1" value={r.quantity} onChange={(e) => upd(i, { quantity: e.target.value })} />
                </div>
                <p className="ml-auto self-center text-right text-sm font-semibold tabular-nums">{money(lineTotal(r))}</p>
                <Button variant="danger" className="px-3" aria-label={`Remove item ${i + 1}`} disabled={rows.length === 1} onClick={() => setRows(rows.filter((_, j) => j !== i))}>
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button variant="secondary" className="w-full border-dashed" onClick={() => setRows([...rows, { equipmentId: "", quantity: "1" }])}>
          <Plus className="size-4" aria-hidden />Add item
        </Button>
      </div>

      <div className="rounded-lg bg-primary p-4 text-primary-fg" aria-live="polite">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-stone">Estimated total</span>
          <span className="text-xl font-semibold tabular-nums">{money(preview)}</span>
        </div>
        <p className="mt-1 text-xs text-stone">Final price is calculated by the server.</p>
      </div>
    </FormModal>
  );
}