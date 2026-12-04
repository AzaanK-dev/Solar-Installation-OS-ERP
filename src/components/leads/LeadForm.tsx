"use client";
import { useState } from "react";
import { Banknote, User } from "lucide-react";
import { api } from "@/lib/api";
import { LEAD_STATUSES, type Customer, type Lead, type LeadStatus } from "@/types";
import { FormModal } from "@/components/layout/ui";
import { cn } from "@/components/ui/cn";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

export default function LeadForm({ lead, customers, onClose, onSaved }: { lead: Lead | null; customers: Customer[]; onClose: () => void; onSaved: () => void }) {
  const [customerId, setCustomerId] = useState(String(lead?.customerId ?? ""));
  const [bill, setBill] = useState(String(lead?.estimatedBill ?? ""));
  const [status, setStatus] = useState<LeadStatus>(lead?.status ?? "NEW");

  return (
    <FormModal title={lead ? "Edit lead" : "New lead"} onClose={onClose} onSubmit={async () => {
      if (!customerId) throw new Error("Select a customer.");
      const estimatedBill = Number(bill);
      if (bill === "" || isNaN(estimatedBill) || estimatedBill < 0) throw new Error("Enter a valid estimated bill.");

      if (lead) await api.leads.update(lead.id, { customerId: Number(customerId), estimatedBill, status });
      else await api.leads.create({ customerId: Number(customerId), estimatedBill, status });

      onSaved();
    }}>
      <SelectField label="Customer" icon={User} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
        <option value="">Select customer…</option>
        {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </SelectField>
      <TextField label="Estimated monthly bill" icon={Banknote} type="number" min="0" step="any" value={bill} onChange={(e) => setBill(e.target.value)} />
      {lead && (
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Status</legend>
          <div className="flex flex-wrap gap-2">
            {LEAD_STATUSES.map((s) => (
              <label
                key={s}
                className={cn(
                  "inline-flex h-control cursor-pointer items-center rounded-full border bg-surface px-4 text-sm capitalize transition hover:border-border-strong has-focus-visible:ring-2 has-focus-visible:ring-ring md:h-control-sm",
                  status === s && "border-primary bg-primary text-primary-fg",
                )}
              >
                <input type="radio" name="status" className="sr-only" value={s} checked={status === s} onChange={() => setStatus(s)} />
                {s.replace(/_/g, " ").toLowerCase()}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </FormModal>
  );
}