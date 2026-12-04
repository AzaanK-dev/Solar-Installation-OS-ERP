"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { ClipboardList, Hourglass, Info, Plus, Ruler, Scan, Search, SearchX } from "lucide-react";
import { api } from "@/lib/api";
import type { Survey } from "@/types";
import { Async, confirmRun, leadLabel, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { fadeUp, stagger } from "@/styles/theme";
import SurveyCard from "./SurveyCard";
import SurveyForm from "./SurveyForm";

const PAGE = 9;

const SORTS: Record<string, { label: string; compare: (a: Survey, b: Survey) => number }> = {
  newest: { label: "Newest first", compare: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) },
  oldest: { label: "Oldest first", compare: (a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) },
  largest: { label: "Largest area", compare: (a, b) => Number(b.area) - Number(a.area) },
  smallest: { label: "Smallest area", compare: (a, b) => Number(a.area) - Number(b.area) },
};

export default function SurveyList() {
  const { data, error, loading, reload } = useFetch(api.surveys.list);
  const leads = useFetch(api.leads.list);
  const customers = useFetch(api.customers.list);
  const ls = leads.data ?? [], cs = customers.data ?? [];
  const [edit, setEdit] = useState<Survey | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [limit, setLimit] = useState(PAGE);

  const label = (s: Survey) => {
    const l = ls.find((x) => x.id === s.leadId);
    return l ? leadLabel(l, cs) : `Lead #${s.leadId}`;
  };

  return (
    <>
      <PageHeader
        title="Site surveys"
        description="Measured sites, ready to be quoted."
        action={<Button onClick={() => setEdit("new")} disabled={!ls.length}><Plus className="size-4" aria-hidden />New survey</Button>}
      />
      {!leads.loading && !ls.length && (
        <p className="mb-4 flex items-start gap-2 rounded-lg border bg-accent-soft px-4 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Add a lead before creating a survey.
        </p>
      )}
      <Async loading={loading} error={error} data={data} onRetry={reload} empty="No site surveys yet. Create one from an existing lead.">
        {(rows) => {
          const totalArea = rows.reduce((sum, s) => sum + Number(s.area), 0);
          const largest = Math.max(0, ...rows.map((s) => Number(s.area)));
          const waiting = leads.data ? ls.filter((l) => !rows.some((s) => s.leadId === l.id)).length : "—";
          const matches = rows
            .filter((s) => `survey #${s.id} ${label(s)}`.toLowerCase().includes(query.trim().toLowerCase()))
            .sort(SORTS[sort].compare);
          const stats = [
            { name: "Surveys", value: rows.length, icon: ClipboardList },
            { name: "Total area (sq ft)", value: totalArea.toLocaleString(), icon: Ruler },
            { name: "Average area (sq ft)", value: Math.round(totalArea / rows.length).toLocaleString(), icon: Scan },
            { name: "Leads awaiting survey", value: waiting, icon: Hourglass },
          ];
          return (
            <div className="space-y-4 md:space-y-6">
              <motion.dl variants={stagger} initial="hidden" animate="show" className="grid gap-px overflow-hidden rounded-xl border bg-border shadow-card sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(({ name, value, icon: Icon }) => (
                  <motion.div key={name} variants={fadeUp} className="flex items-center gap-4 bg-surface p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft"><Icon className="size-5" aria-hidden /></span>
                    <div className="flex flex-col-reverse">
                      <dt className="text-sm text-fg-muted">{name}</dt>
                      <dd className="text-2xl font-semibold tabular-nums tracking-tight">{value}</dd>
                    </div>
                  </motion.div>
                ))}
              </motion.dl>

              <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
                <TextField label="Search" icon={Search} type="search" placeholder="Lead, customer or survey number…" value={query}
                  onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} />
                <SelectField label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
                  {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
                </SelectField>
              </div>

              {matches.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-12 text-sm text-fg-muted">
                  <SearchX className="size-6 text-fg-subtle" aria-hidden />
                  No surveys match your search.
                </div>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {matches.slice(0, limit).map((s, i) => (
                    <li key={s.id} className="animate-fade-up" style={{ animationDelay: `${(i % PAGE) * 40}ms` }}>
                      <SurveyCard
                        survey={s}
                        label={label(s)}
                        largest={largest}
                        onEdit={() => setEdit(s)}
                        onDelete={() => confirmRun(`Delete survey #${s.id}?`, () => api.surveys.delete(s.id), reload)}
                      />
                    </li>
                  ))}
                </ul>
              )}

              {matches.length > limit && (
                <div className="flex justify-center">
                  <Button variant="secondary" onClick={() => setLimit(limit + PAGE)}>Show more ({matches.length - limit})</Button>
                </div>
              )}
            </div>
          );
        }}
      </Async>
      {edit && <SurveyForm survey={edit === "new" ? null : edit} leads={ls} customers={cs} onClose={() => setEdit(null)} onSaved={reload} />}
    </>
  );
}