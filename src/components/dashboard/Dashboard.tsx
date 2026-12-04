"use client";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight, CalendarClock, CircleCheckBig, ClipboardList, FileText, PackageX,
  RefreshCw, Send, Target, Users, Wrench, type LucideIcon,
} from "lucide-react";
import { api } from "@/lib/api";
import { LOW_STOCK_THRESHOLD, type Quotation } from "@/types";
import { One, money, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { PageHeader } from "@/components/ui/page-header";
import { chart, fadeUp, hoverLift, stagger } from "@/styles/theme";
import AnimatedNumber from "./AnimatedNumber";
import { CategoryBars, Donut, ValueTrend, type Month, type Slice } from "./Charts";

/* eslint-disable @typescript-eslint/no-explicit-any */
const groups = (v: any): [string, number][] =>
  !v ? [] : Array.isArray(v)
    ? v.map((r: any) => [String(r.status), Number(r.count ?? r._count?.status ?? r._count?.id ?? r._count ?? 0)])
    : Object.entries(v).map(([k, n]) => [k, Number(n)]);

const sumGroups = (rows: [string, number][]) => rows.reduce((s, [, n]) => s + n, 0);
const countOf = (rows: [string, number][], status: string) => rows.find(([s]) => s === status)?.[1] ?? 0;
const pretty = (s: string) => s.charAt(0) + s.slice(1).replace(/_/g, " ").toLowerCase();

/** Fixed workflow order; any status not listed is kept at the end. */
const ordered = (rows: [string, number][], order: string[]): Slice[] => {
  const rest = rows.map(([s]) => s).filter((s) => !order.includes(s));
  return [...order, ...rest].map((s) => ({ name: pretty(s), value: countOf(rows, s) }));
};

const valueOf = (list: Quotation[], ...statuses: string[]) =>
  list.filter((q) => statuses.includes(q.status)).reduce((s, q) => s + Number(q.totalPrice), 0);

/** Last six months, bucketed by quotation creation date. */
const monthly = (list: Quotation[]): Month[] => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const inMonth = list.filter((q) => {
      const d = new Date(q.createdAt);
      return d.getFullYear() === start.getFullYear() && d.getMonth() === start.getMonth();
    });
    return {
      month: start.toLocaleString(undefined, { month: "short" }),
      quoted: inMonth.reduce((s, q) => s + Number(q.totalPrice), 0),
      accepted: valueOf(inMonth, "ACCEPTED"),
    };
  });
};

const formatMoney = (n: number) => money(Math.round(n));

function Kpi({ label, value, href, icon: Icon }: { label: string; value: number; href: string; icon: LucideIcon }) {
  return (
    <motion.div variants={fadeUp} whileHover={hoverLift} className="last:col-span-2 sm:last:col-span-1">
      <Link href={href} className="group block rounded-xl border bg-surface p-4 shadow-card transition-shadow hover:shadow-hover md:p-5">
        <span className="flex items-center justify-between">
          <span className="grid size-10 place-items-center rounded-lg bg-accent-soft"><Icon className="size-5" aria-hidden /></span>
          <ArrowUpRight className="size-4 text-fg-subtle transition group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
        </span>
        <span className="mt-4 block text-3xl font-semibold tabular-nums tracking-tight"><AnimatedNumber value={value} /></span>
        <span className="text-sm text-fg-muted">{label}</span>
      </Link>
    </motion.div>
  );
}

const Quiet = ({ children }: { children: string }) => (
  <p className="grid min-h-40 place-items-center text-center text-sm text-fg-muted">{children}</p>
);

export default function Dashboard() {
  const d = useFetch(api.dashboard);
  const quotes = useFetch(api.quotations.list);
  const refreshing = d.loading || quotes.loading;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Sales, installations and stock at a glance."
        action={
          <Button variant="secondary" disabled={refreshing} onClick={() => { d.reload(); quotes.reload(); }}>
            <RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden />Refresh
          </Button>
        }
      />
      <One {...d} onRetry={d.reload}>
        {(r: any) => {
          const low: any[] = r.lowStockEquipments ?? [];
          const leads = groups(r.leadsCount);
          const quotations = groups(r.quotationsCount);
          const jobs = groups(r.jobsCount);

          const list = quotes.data ?? [];
          const accepted = valueOf(list, "ACCEPTED");
          const open = valueOf(list, "DRAFT", "SENT");
          const won = countOf(quotations, "ACCEPTED");
          const decided = won + countOf(quotations, "REJECTED");
          const winRate = decided ? Math.round((won / decided) * 100) : 0;
          const ready = !!quotes.data;
          const trend = monthly(list);

          const jobSlices: Slice[] = ordered(jobs, ["SCHEDULED", "IN_PROGRESS", "COMPLETED"]).map((s, i) => ({ ...s, color: chart.series[i + 1] }));

          const attention = [
            { label: "New leads to follow up", value: countOf(leads, "NEW"), href: "/leads", icon: Target },
            { label: "Quotations awaiting reply", value: countOf(quotations, "SENT"), href: "/quotations", icon: Send },
            { label: "Jobs scheduled", value: countOf(jobs, "SCHEDULED"), href: "/jobs", icon: CalendarClock },
            { label: "Low-stock items", value: low.length, href: "/equipment", icon: PackageX },
          ];

          return (
            <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4 md:space-y-6">
              {/* Revenue summary */}
              <motion.section variants={fadeUp} aria-label="Quotation value" className="relative overflow-hidden rounded-xl bg-primary p-6 text-primary-fg shadow-card md:p-8">
                <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-accent/20 blur-3xl" aria-hidden />
                {quotes.error ? (
                  <div role="alert" className="relative flex flex-wrap items-center justify-between gap-3 text-sm">
                    Could not load quotation values.
                    <Button variant="secondary" onClick={() => quotes.reload()}>Retry</Button>
                  </div>
                ) : (
                  <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr_1fr] md:items-end">
                    <div>
                      <p className="text-sm text-stone">Accepted quotation value</p>
                      <p className="mt-2 break-words text-3xl font-semibold tabular-nums tracking-tight md:text-5xl">
                        {ready ? <AnimatedNumber value={accepted} format={formatMoney} /> : "—"}
                      </p>
                    </div>
                    <div className="md:border-l md:border-canvas/15 md:pl-6">
                      <p className="text-sm text-stone">Open pipeline (draft + sent)</p>
                      <p className="mt-2 break-words text-2xl font-semibold tabular-nums text-accent">
                        {ready ? <AnimatedNumber value={open} format={formatMoney} /> : "—"}
                      </p>
                    </div>
                    <div className="md:border-l md:border-canvas/15 md:pl-6">
                      <p className="text-sm text-stone">Win rate</p>
                      <p className="mt-2 text-2xl font-semibold tabular-nums">{decided ? `${winRate}%` : "—"}</p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas/15">
                        <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${winRate}%` }} />
                      </div>
                      <p className="mt-1 text-xs text-stone">{won} of {decided} decided quotations</p>
                    </div>
                  </div>
                )}
              </motion.section>

              {/* Main numbers */}
              <motion.div variants={stagger} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-5">
                <Kpi label="Customers" href="/customers" icon={Users} value={Number(r.customersCount ?? 0)} />
                <Kpi label="Leads" href="/leads" icon={Target} value={sumGroups(leads)} />
                <Kpi label="Site surveys" href="/surveys" icon={ClipboardList} value={Number(r.siteSurveysCount ?? 0)} />
                <Kpi label="Quotations" href="/quotations" icon={FileText} value={sumGroups(quotations)} />
                <Kpi label="Installation jobs" href="/jobs" icon={Wrench} value={sumGroups(jobs)} />
              </motion.div>

              <motion.div variants={fadeUp} className="grid gap-4 md:gap-6 xl:grid-cols-3">
                <Card title="Quotation value, last 6 months" className="min-w-0 xl:col-span-2">
                  {quotes.error ? <Quiet>Chart unavailable.</Quiet>
                    : !ready ? <div className="skeleton h-72" />
                    : trend.every((m) => !m.quoted) ? <Quiet>No quotations in the last six months.</Quiet>
                    : (
                      <>
                        <ValueTrend data={trend} />
                        <details className="mt-3 text-sm">
                          <summary className="cursor-pointer text-fg-muted hover:text-fg">View as table</summary>
                          <table className="mt-2 w-full text-left tabular-nums">
                            <thead className="text-fg-muted"><tr><th>Month</th><th>Quoted</th><th>Accepted</th></tr></thead>
                            <tbody>{trend.map((m) => <tr key={m.month} className="border-t"><td className="py-1">{m.month}</td><td>{money(m.quoted)}</td><td>{money(m.accepted)}</td></tr>)}</tbody>
                          </table>
                        </details>
                      </>
                    )}
                </Card>
                <Card title="Needs attention">
                  <ul className="space-y-2">
                    {attention.map(({ label, value, href, icon: Icon }) => (
                      <li key={label}>
                        <Link href={href} className="flex items-center gap-3 rounded-lg bg-canvas p-3 text-sm transition hover:bg-surface-muted">
                          <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", value ? "bg-warning-soft text-warning" : "bg-success-soft text-success")}>
                            {value ? <Icon className="size-4" aria-hidden /> : <CircleCheckBig className="size-4" aria-hidden />}
                          </span>
                          <span className="min-w-0">{label}</span>
                          <span className="ml-auto text-lg font-semibold tabular-nums">{value}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card>
              </motion.div>

              {/* Status breakdowns */}
              <motion.div variants={fadeUp} className="grid gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
                <Card title="Lead pipeline" className="min-w-0">
                  {sumGroups(leads) ? <CategoryBars unit="Leads" data={ordered(leads, ["NEW", "SURVEYED", "QUOTED", "CONVERTED"])} /> : <Quiet>No leads yet.</Quiet>}
                </Card>
                <Card title="Quotations by status" className="min-w-0">
                  {sumGroups(quotations) ? <CategoryBars unit="Quotations" data={ordered(quotations, ["DRAFT", "SENT", "ACCEPTED", "REJECTED"])} /> : <Quiet>No quotations yet.</Quiet>}
                </Card>
                <Card title="Installation jobs" className="min-w-0 md:col-span-2 xl:col-span-1">
                  {sumGroups(jobs) ? <Donut caption="jobs" data={jobSlices} /> : <Quiet>No jobs yet.</Quiet>}
                </Card>
              </motion.div>

              {/* Low stock */}
              <motion.div variants={fadeUp}>
                <Card title={`Low-stock equipment (under ${LOW_STOCK_THRESHOLD} in stock)`}>
                  {low.length === 0 ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-success">
                      <CircleCheckBig className="size-5" aria-hidden />Stock levels look healthy.
                    </div>
                  ) : (
                    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {low.map((e) => {
                        const level = Math.min(100, (Number(e.quantity) / LOW_STOCK_THRESHOLD) * 100);
                        const empty = Number(e.quantity) <= 0;
                        return (
                          <li key={e.id}>
                            <Link href={`/equipment/${e.id}`} className="block rounded-lg border p-4 text-sm transition hover:border-border-strong hover:shadow-card">
                              <span className="flex items-start justify-between gap-3">
                                <span className="min-w-0 break-words font-medium">{e.name}</span>
                                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", empty ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning")}>
                                  {empty ? "Out of stock" : `${e.quantity} left`}
                                </span>
                              </span>
                              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-surface-muted">
                                <span className={cn("block h-full rounded-full", empty ? "bg-danger" : "bg-warning")} style={{ width: `${level}%` }} />
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Card>
              </motion.div>
            </motion.div>
          );
        }}
      </One>
    </>
  );
}