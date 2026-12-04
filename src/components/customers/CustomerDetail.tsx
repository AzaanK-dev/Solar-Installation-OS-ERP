"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { CalendarDays, ChevronRight, Inbox, Mail, MapPin, Pencil, Phone, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { One, confirmRun, fmtDate, money, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { fadeUp, stagger } from "@/styles/theme";
import CustomerAvatar from "./CustomerAvatar";
import CustomerForm from "./CustomerForm";

const STAGES = ["NEW", "SURVEYED", "QUOTED", "CONVERTED"];

export default function CustomerDetail({ id }: { id: number }) {
  const router = useRouter();
  const c = useFetch(() => api.customers.get(id), [id]);
  const leads = useFetch(api.leads.list);
  const [edit, setEdit] = useState(false);
  return (
    <One {...c} onRetry={c.reload}>
      {(cu) => {
        const mine = (leads.data ?? []).filter((l) => l.customerId === cu.id);
        const ready = !!leads.data;
        const stats = [
          { label: "Leads", value: mine.length },
          { label: "Converted", value: mine.filter((l) => l.status === "CONVERTED").length },
          { label: "Total est. bill", value: money(mine.reduce((s, l) => s + Number(l.estimatedBill), 0)) },
        ];
        const contacts = [
          { label: "Email", value: cu.email, href: `mailto:${cu.email}`, icon: Mail },
          { label: "Contact", value: cu.contact, href: `tel:${cu.contact}`, icon: Phone },
          { label: "Address", value: cu.address, icon: MapPin },
          { label: "Created", value: fmtDate(cu.createdAt), icon: CalendarDays },
        ];
        return (
          <>
            <PageHeader
              title="Customer profile"
              crumbs={[{ label: "Customers", href: "/customers" }]}
              action={
                <>
                  <Button variant="secondary" onClick={() => setEdit(true)}><Pencil className="size-4" aria-hidden />Edit</Button>
                  <Button variant="danger" onClick={() => confirmRun(`Delete ${cu.name}?`, () => api.customers.delete(id), () => router.push("/customers"))}>
                    <Trash2 className="size-4" aria-hidden />Delete
                  </Button>
                </>
              }
            />
            <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4 md:space-y-6">
              <motion.section variants={fadeUp} className="rounded-xl bg-primary p-5 text-primary-fg shadow-card md:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <CustomerAvatar name={cu.name} className="size-16 text-xl" />
                    <div className="min-w-0">
                      <h2 className="break-words text-2xl font-semibold tracking-tight">{cu.name}</h2>
                      <p className="text-sm text-stone">Customer since {fmtDate(cu.createdAt)}</p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-3 gap-4 border-t border-canvas/15 pt-4 lg:border-t-0 lg:pt-0">
                    {stats.map((s) => (
                      <div key={s.label} className="flex min-w-0 flex-col-reverse lg:min-w-28">
                        <dt className="text-xs text-stone">{s.label}</dt>
                        <dd className="break-words text-xl font-semibold tabular-nums md:text-2xl">{ready ? s.value : "—"}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </motion.section>

              <div className="grid items-start gap-4 lg:grid-cols-3 lg:gap-6">
                <motion.div variants={fadeUp}>
                  <Card title="Contact details">
                    <ul className="space-y-4 text-sm">
                      {contacts.map(({ label, value, href, icon: Icon }) => (
                        <li key={label} className="flex items-start gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft"><Icon className="size-4" aria-hidden /></span>
                          <div className="min-w-0">
                            <p className="text-fg-muted">{label}</p>
                            {href
                              ? <a href={href} className="break-words font-medium hover:underline">{value}</a>
                              : <p className="break-words font-medium">{value}</p>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </motion.div>

                <motion.div variants={fadeUp} className="lg:col-span-2">
                  <Card title="Leads">
                    {leads.loading ? (
                      <div className="space-y-3" aria-busy="true" aria-label="Loading leads">
                        <div className="skeleton h-20" />
                        <div className="skeleton h-20" />
                      </div>
                    ) : leads.error ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-danger" role="alert">
                        Could not load leads.
                        <Button variant="secondary" onClick={() => leads.reload()}>Retry</Button>
                      </div>
                    ) : mine.length === 0 ? (
                      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-sm text-fg-muted">
                        <Inbox className="size-6 text-fg-subtle" aria-hidden />
                        No leads for this customer.
                      </div>
                    ) : (
                      <ul className="space-y-3 text-sm">
                        {mine.map((l) => {
                          const stage = STAGES.indexOf(l.status);
                          return (
                            <li key={l.id}>
                              <Link href={`/leads/${l.id}`} className="block rounded-lg border p-4 transition hover:border-border-strong hover:shadow-card">
                                <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                  <span className="font-semibold">Lead #{l.id}</span>
                                  <StatusBadge status={l.status} />
                                  <span className="ml-auto tabular-nums text-fg-muted">Est. bill <span className="font-semibold text-fg">{money(l.estimatedBill)}</span></span>
                                  <ChevronRight className="size-4 text-fg-subtle" aria-hidden />
                                </span>
                                <span className="mt-3 grid grid-cols-4 gap-1" aria-hidden>
                                  {STAGES.map((s, i) => <span key={s} className={cn("h-1.5 rounded-full", i <= stage ? "bg-accent" : "bg-surface-muted")} />)}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </Card>
                </motion.div>
              </div>
            </motion.div>
            {edit && <CustomerForm customer={cu} onClose={() => setEdit(false)} onSaved={c.reload} />}
          </>
        );
      }}
    </One>
  );
}