"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, CalendarDays, ChevronRight, ClipboardList, FileText, Pencil, Trash2, User } from "lucide-react";
import { api } from "@/lib/api";
import { One, confirmRun, fmtDate, money, nameOf, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { fadeUp, stagger } from "@/styles/theme";
import LeadForm from "./LeadForm";
import LeadProgress from "./LeadProgress";

const Loading = () => <div className="skeleton h-16" aria-busy="true" aria-label="Loading" />;

const Failed = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex items-center justify-between gap-3 text-sm text-danger" role="alert">
    Could not load.
    <Button variant="secondary" onClick={onRetry}>Retry</Button>
  </div>
);

const Empty = ({ text, href, cta }: { text: string; href: string; cta: string }) => (
  <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-8 text-sm text-fg-muted">
    {text}
    <Link href={href} className="font-medium text-fg underline">{cta}</Link>
  </div>
);

export default function LeadDetail({ id }: { id: number }) {
  const router = useRouter();
  const l = useFetch(() => api.leads.get(id), [id]);
  const customers = useFetch(api.customers.list);
  const surveys = useFetch(api.surveys.list);
  const quotes = useFetch(api.quotations.list);
  const [edit, setEdit] = useState(false);
  const cs = customers.data ?? [];
  return (
    <One {...l} onRetry={l.reload}>
      {(lead) => {
        const sv = (surveys.data ?? []).filter((s) => s.leadId === id);
        const qs = (quotes.data ?? []).filter((q) => q.leadId === id);
        return (
          <>
            <PageHeader
              title={`Lead #${lead.id}`}
              crumbs={[{ label: "Leads", href: "/leads" }]}
              action={
                <>
                  <Button variant="secondary" onClick={() => setEdit(true)}><Pencil className="size-4" aria-hidden />Edit</Button>
                  <Button variant="danger" onClick={() => confirmRun(`Delete lead #${id}?`, () => api.leads.delete(id), () => router.push("/leads"))}>
                    <Trash2 className="size-4" aria-hidden />Delete
                  </Button>
                </>
              }
            />
            <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4 md:space-y-6">
              <motion.div variants={fadeUp}>
                <Card title="Sales progress" action={<StatusBadge status={lead.status} />}>
                  <div className="py-2">
                    <LeadProgress surveyed={sv.length > 0} quoted={qs.length > 0} accepted={qs.some((q) => q.status === "ACCEPTED")} />
                  </div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp} className="grid gap-4 md:grid-cols-3 md:gap-6">
                <div className="rounded-xl bg-primary p-5 text-primary-fg shadow-card md:p-6">
                  <p className="text-sm text-stone">Estimated bill</p>
                  <p className="mt-3 break-words text-3xl font-semibold tabular-nums tracking-tight">{money(lead.estimatedBill)}</p>
                </div>
                <Link href={`/customers/${lead.customerId}`} className="group rounded-xl border bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-hover md:p-6">
                  <span className="flex items-center justify-between text-sm text-fg-muted">
                    <span className="inline-flex items-center gap-2"><User className="size-4" aria-hidden />Customer</span>
                    <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                  </span>
                  <span className="mt-3 block break-words text-xl font-semibold">{nameOf(cs, lead.customerId)}</span>
                </Link>
                <div className="rounded-xl border bg-surface p-5 shadow-card md:p-6">
                  <p className="inline-flex items-center gap-2 text-sm text-fg-muted"><CalendarDays className="size-4" aria-hidden />Created</p>
                  <p className="mt-3 text-xl font-semibold">{fmtDate(lead.createdAt)}</p>
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
                <Card title="Site survey">
                  {surveys.loading ? <Loading /> : surveys.error ? <Failed onRetry={() => surveys.reload()} />
                    : sv.length === 0 ? <Empty text="No survey yet." href="/surveys" cta="Add one" /> : (
                      <ul className="space-y-2 text-sm">
                        {sv.map((s) => (
                          <li key={s.id}>
                            <Link href={`/surveys/${s.id}`} className="flex items-center gap-3 rounded-lg bg-canvas p-3 transition hover:bg-surface-muted">
                              <ClipboardList className="size-4 text-fg-subtle" aria-hidden />
                              <span className="font-medium">Survey #{s.id}</span>
                              <span className="ml-auto text-fg-muted">{s.area} area</span>
                              <ChevronRight className="size-4 text-fg-subtle" aria-hidden />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                </Card>
                <Card title="Quotations">
                  {quotes.loading ? <Loading /> : quotes.error ? <Failed onRetry={() => quotes.reload()} />
                    : qs.length === 0 ? <Empty text="No quotation yet." href="/quotations" cta="Create one" /> : (
                      <ul className="space-y-2 text-sm">
                        {qs.map((q) => (
                          <li key={q.id}>
                            <Link href={`/quotations/${q.id}`} className="flex flex-wrap items-center gap-3 rounded-lg bg-canvas p-3 transition hover:bg-surface-muted">
                              <FileText className="size-4 text-fg-subtle" aria-hidden />
                              <span className="font-medium">Quotation #{q.id}</span>
                              <span className="ml-auto tabular-nums">{money(q.totalPrice)}</span>
                              <StatusBadge status={q.status} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                </Card>
              </motion.div>
            </motion.div>
            {edit && <LeadForm lead={lead} customers={cs} onClose={() => setEdit(false)} onSaved={l.reload} />}
          </>
        );
      }}
    </One>
  );
}