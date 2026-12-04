"use client";
import { useState } from "react";
import { Ruler, Target } from "lucide-react";
import { api } from "@/lib/api";
import type { Customer, Lead, Survey } from "@/types";
import { FormModal, leadLabel } from "@/components/layout/ui";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";

export default function SurveyForm({ survey, leads, customers, onClose, onSaved }: {
  survey: Survey | null;
  leads: Lead[];
  customers: Customer[];
  onClose: () => void;
  onSaved: () => void;
}) {

  const [leadId, setLeadId] = useState(String(survey?.leadId ?? ""));
  const [area, setArea] = useState(String(survey?.area ?? ""));
  return (
    <FormModal title={survey ? "Edit site survey" : "New site survey"} onClose={onClose} onSubmit={async () => {
      if (!leadId) throw new Error("Select a lead.");
      const a = Number(area);
      if (area === "" || isNaN(a) || a <= 0) throw new Error("Enter a site area greater than 0.");
      console.log("SURVEY FORM SUBMITTED", { leadId: Number(leadId), area: a });

      if (survey) await api.surveys.update(survey.id, { area: a });
      else await api.surveys.create({ leadId: Number(leadId), area: a });

      console.log("SURVEY CREATED SUCCESSFULLY");

      onSaved();
    }}>
      <SelectField label="Lead" icon={Target} value={leadId} disabled={!!survey} className="disabled:opacity-60" onChange={(e) => setLeadId(e.target.value)}>
        <option value="">Select lead…</option>
        {leads.map((l) => <option key={l.id} value={l.id}>{leadLabel(l, customers)}</option>)}
      </SelectField>
      <TextField label="Site area (sq ft)" icon={Ruler} type="number" min="0" step="any" value={area} onChange={(e) => setArea(e.target.value)} />
    </FormModal>
  );
}