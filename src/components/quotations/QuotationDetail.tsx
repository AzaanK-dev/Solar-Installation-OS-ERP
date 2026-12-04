"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, CalendarDays, Lock, Package, Plus, Trash2, User, Wrench } from "lucide-react";
import { api } from "@/lib/api";
import { QUOTATION_STATUSES, type Quotation, type QuotationItem, type QuotationStatus } from "@/types";
import { One, confirmRun, fmtDate, leadLabel, money, useFetch } from "@/components/layout/ui";
import JobForm from "@/components/jobs/JobForm";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { RowButtons } from "@/components/ui/row-buttons";
import { StatusBadge } from "@/components/ui/status-badge";
import { fadeUp, stagger } from "@/styles/theme";
import QuotationItemForm from "./QuotationItemForm";
import QuotationProgress from "./QuotationProgress";

// const NEXT: Record<QuotationStatus, QuotationStatus[]> = {
//   DRAFT: ["SENT"], SENT: ["ACCEPTED", "REJECTED"], ACCEPTED: ["CONVERTED"], REJECTED: [], CONVERTED: [],
// };

export default function QuotationDetail({ id }: { id: number }) {
  const router = useRouter();
  const q = useFetch(() => api.quotations.get(id), [id]);
  const leads = useFetch(api.leads.list);
  const customers = useFetch(api.customers.list);
  const equipment = useFetch(api.equipment.list);
  const [itemEdit, setItemEdit] = useState<QuotationItem | "new" | null>(null);
  const [job, setJob] = useState(false);
  const [busy, setBusy] = useState(false);
  const eq = equipment.data ?? [];

  async function setStatus(newStatus: QuotationStatus) {
    setBusy(true);
    try {
      await api.quotations.changeStatus(id, newStatus);
      await q.reload();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <One {...q} onRetry={q.reload}>
      {(qt: Quotation) => {
        const items = qt.quotationItem ?? [];
        const lead = (leads.data ?? []).find((l) => l.id === qt.leadId);
        const locked = qt.status === "ACCEPTED";
        const status = qt.status;
        const itemsTotal = items.reduce((s, i) => s + Number(i.subtotal), 0);
        return (
          <>
            <PageHeader
              title={`Quotation #${qt.id}`}
              crumbs={[{ label: "Quotations", href: "/quotations" }]}
              action={
                <>
                  {qt.status === "ACCEPTED" && <Button onClick={() => setJob(true)}><Wrench className="size-4" aria-hidden />Create installation job</Button>}
                  <Button variant="danger" onClick={() => confirmRun(`Delete quotation #${id}?`, () => api.quotations.delete(id), () => router.push("/quotations"))}>
                    <Trash2 className="size-4" aria-hidden />Delete
                  </Button>
                </>
              }
            />
            <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4 md:space-y-6">
              <motion.div variants={fadeUp} className="grid gap-4 md:grid-cols-3 md:gap-6">
                <div className="rounded-xl bg-primary p-5 text-primary-fg shadow-card md:p-6">
                  <p className="text-sm text-stone">Total price</p>
                  <p className="mt-3 break-words text-3xl font-semibold tabular-nums tracking-tight">{money(qt.totalPrice)}</p>
                  <p className="mt-1 text-xs text-stone">{items.length} {items.length === 1 ? "item" : "items"}</p>
                </div>
                <Link href={`/leads/${qt.leadId}`} className="group rounded-xl border bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-hover md:p-6">
                  <span className="flex items-center justify-between text-sm text-fg-muted">
                    <span className="inline-flex items-center gap-2"><User className="size-4" aria-hidden />Lead</span>
                    <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                  </span>
                  <span className="mt-3 block break-words text-xl font-semibold">{lead ? leadLabel(lead, customers.data ?? []) : `Lead #${qt.leadId}`}</span>
                </Link>
                <div className="rounded-xl border bg-surface p-5 shadow-card md:p-6">
                  <p className="inline-flex items-center gap-2 text-sm text-fg-muted"><CalendarDays className="size-4" aria-hidden />Created</p>
                  <p className="mt-3 text-xl font-semibold">{fmtDate(qt.createdAt)}</p>
                </div>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card title="Status" action={<StatusBadge status={status} />}>
                  <div className="py-2"><QuotationProgress status={status} /></div>
                  <div className="mt-5 flex flex-wrap justify-center gap-2 border-t pt-4">
                    {QUOTATION_STATUSES
                      .filter((s) => s !== status)
                      .map((s) => (
                        <Button
                          key={s}
                          variant={s === "REJECTED" ? "danger" : "secondary"}
                          disabled={busy}
                          onClick={() => setStatus(s)}
                        >
                          Mark as {s.toLowerCase()}
                        </Button>
                      ))}
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card
                  title="Items"
                  action={locked
                    ? <span className="inline-flex items-center gap-1.5 text-xs text-fg-muted"><Lock className="size-3.5" aria-hidden />Locked</span>
                    : <Button variant="secondary" onClick={() => setItemEdit("new")}><Plus className="size-4" aria-hidden />Add item</Button>}
                >
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-sm text-fg-muted">
                      <Package className="size-6 text-fg-subtle" aria-hidden />
                      No items on this quotation.
                    </div>
                  ) : (
                    <ul className="divide-y">
                      {items.map((i) => {
                        const name = i.equipment?.name ?? eq.find((e) => e.id === i.equipmentId)?.name ?? `#${i.equipmentId}`;
                        const share = itemsTotal ? (Number(i.subtotal) / itemsTotal) * 100 : 0;
                        return (
                          <li key={i.id} className="grid gap-3 py-4 text-sm first:pt-0 last:pb-0 md:grid-cols-[1fr_auto_auto] md:items-center md:gap-6">
                            <div className="min-w-0">
                              <p className="font-medium">{name}</p>
                              <p className="text-fg-muted tabular-nums">{i.quantity} × {money(i.unitPrice)}</p>
                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted" title={`${Math.round(share)}% of item total`}>
                                <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${share}%` }} />
                              </div>
                            </div>
                            <p className="text-base font-semibold tabular-nums md:min-w-32 md:text-right">{money(i.subtotal)}</p>
                            {!locked && (
                              <RowButtons
                                name={String(name)}
                                onEdit={() => setItemEdit(i)}
                                onDelete={() => confirmRun("Remove this item?", () => api.quotations.deleteItem(id, i.id), q.reload)}
                              />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>
              </motion.div>
            </motion.div>

            {itemEdit && <QuotationItemForm quotationId={id} item={itemEdit === "new" ? null : itemEdit} equipment={eq}
              usedIds={items.map((i) => i.equipmentId)} onClose={() => setItemEdit(null)} onSaved={q.reload} />}
            {job && <JobForm quotations={[qt]} presetId={qt.id} onClose={() => setJob(false)} onSaved={() => router.push("/jobs")} />}
          </>
        );
      }}
    </One>
  );
}