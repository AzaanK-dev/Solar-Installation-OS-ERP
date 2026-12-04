"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, CalendarDays, Pencil, Target, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { One, confirmRun, fmtDate, leadLabel, money, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { fadeUp, stagger } from "@/styles/theme";
import SurveyForm from "./SurveyForm";

export default function SurveyDetail({ id }: { id: number }) {
  const router = useRouter();
  const s = useFetch(() => api.surveys.get(id), [id]);
  const leads = useFetch(api.leads.list);
  const customers = useFetch(api.customers.list);
  const [edit, setEdit] = useState(false);
  const ls = leads.data ?? [], cs = customers.data ?? [];
  return (
    <One {...s} onRetry={s.reload}>
      {(sv) => {
        const l = ls.find((x) => x.id === sv.leadId);
        return (
          <>
            <PageHeader
              title={`Survey #${sv.id}`}
              crumbs={[{ label: "Site surveys", href: "/surveys" }]}
              action={
                <>
                  <Button variant="secondary" onClick={() => setEdit(true)}><Pencil className="size-4" aria-hidden />Edit</Button>
                  <Button variant="danger" onClick={() => confirmRun(`Delete survey #${id}?`, () => api.surveys.delete(id), () => router.push("/surveys"))}>
                    <Trash2 className="size-4" aria-hidden />Delete
                  </Button>
                </>
              }
            />
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid items-stretch gap-4 lg:grid-cols-5 lg:gap-6">
              <motion.section
                variants={fadeUp}
                className="flex min-h-72 flex-col items-center justify-center rounded-xl border bg-accent-soft bg-[linear-gradient(var(--color-surface)_1px,transparent_1px),linear-gradient(90deg,var(--color-surface)_1px,transparent_1px)] bg-size-[24px_24px] p-6 shadow-card lg:col-span-3"
              >
                <div className="w-full max-w-sm rounded-lg border-2 border-dashed border-primary bg-surface/80 px-4 py-10 text-center">
                  <p className="text-sm text-fg-muted">Measured site area</p>
                  <p className="mt-2 break-words text-3xl font-semibold tabular-nums tracking-tight">{Number(sv.area).toLocaleString()}</p>
                  <p className="text-sm text-fg-muted">sq ft</p>
                </div>
              </motion.section>

              <motion.div variants={fadeUp} className="space-y-4 lg:col-span-2">
                <Card
                  title="Linked lead"
                  action={<Link href={`/leads/${sv.leadId}`} className="inline-flex items-center gap-1 text-sm font-medium hover:underline">Open<ArrowUpRight className="size-4" aria-hidden /></Link>}
                >
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft"><Target className="size-4" aria-hidden /></span>
                    <p className="min-w-0 break-words font-medium">{l ? leadLabel(l, cs) : `Lead #${sv.leadId}`}</p>
                  </div>
                  {l && (
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-sm">
                      <div>
                        <dt className="text-fg-muted">Estimated bill</dt>
                        <dd className="mt-0.5 font-semibold tabular-nums">{money(l.estimatedBill)}</dd>
                      </div>
                      <div>
                        <dt className="text-fg-muted">Lead status</dt>
                        <dd className="mt-1"><StatusBadge status={l.status} /></dd>
                      </div>
                    </dl>
                  )}
                </Card>
                <Card>
                  <p className="inline-flex items-center gap-2 text-sm text-fg-muted"><CalendarDays className="size-4" aria-hidden />Record created</p>
                  <p className="mt-2 text-xl font-semibold">{fmtDate(sv.createdAt)}</p>
                </Card>
              </motion.div>
            </motion.div>
            {edit && <SurveyForm survey={sv} leads={ls} customers={cs} onClose={() => setEdit(false)} onSaved={s.reload} />}
          </>
        );
      }}
    </One>
  );
}