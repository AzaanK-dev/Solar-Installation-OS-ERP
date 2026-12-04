"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpRight, CalendarClock, CalendarDays, CircleCheckBig, Info, Layers, Plus, Trash2, Wrench } from "lucide-react";
import { api } from "@/lib/api";
import type { Job, JobStatus } from "@/types";
import { Async, confirmRun, fmtDate, money, useFetch } from "@/components/layout/ui";
import { Button, buttonVariants } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { stagger } from "@/styles/theme";
import JobForm from "./JobForm";
import JobStatusControl from "./JobStatusControl";

type Filter = JobStatus | "ALL";

const STATS = [
  { key: "ALL", label: "All jobs", icon: Layers, tone: "bg-surface-muted text-fg" },
  { key: "SCHEDULED", label: "Scheduled", icon: CalendarClock, tone: "bg-info-soft text-info" },
  { key: "IN_PROGRESS", label: "In progress", icon: Wrench, tone: "bg-warning-soft text-warning" },
  { key: "COMPLETED", label: "Completed", icon: CircleCheckBig, tone: "bg-success-soft text-success" },
] as const;

export default function JobList() {
  const { data, error, loading, reload } = useFetch(api.jobs.list);
  const quotes = useFetch(api.quotations.list);
  const qs = quotes.data ?? [];
  const usable = qs.filter((q) => q.status === "ACCEPTED" && !(data ?? []).some((j) => j.quotationId === q.id));
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("ALL");
  // Memoised so the table keeps its page between renders.
  const visible = useMemo(() => (data ?? []).filter((j) => filter === "ALL" || j.status === filter), [data, filter]);

  const quoteLabel = (j: Job) => {
    const q = qs.find((x) => x.id === j.quotationId);
    return `#${j.quotationId}${q ? ` — ${money(q.totalPrice)}` : ""}`;
  };

  const columns: ColumnDef<Job>[] = [
    {
      id: "id",
      header: "Job",
      accessorFn: (j) => `#${j.id}`,
      cell: ({ row: { original: j } }) => (
        <Link href={`/jobs/${j.id}`} className="inline-flex items-center gap-3 font-medium hover:underline">
          <span className="grid size-9 place-items-center rounded-lg bg-accent-soft" aria-hidden><Wrench className="size-4" /></span>
          Job #{j.id}
        </Link>
      ),
    },
    { id: "quotation", header: "Quotation", accessorFn: quoteLabel, cell: ({ row }) => <span className="tabular-nums">{quoteLabel(row.original)}</span> },
    {
      id: "scheduled",
      header: "Scheduled",
      accessorFn: (j) => String(j.scheduledDate),
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-2 text-fg-muted">
          <CalendarDays className="size-4" aria-hidden />{fmtDate(row.original.scheduledDate)}
        </span>
      ),
    },
    { id: "status", header: "Status", accessorFn: (j) => j.status, cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row: { original: j } }) => (
        <div className="flex items-center justify-end gap-2">
          {j.status !== "COMPLETED" && <JobStatusControl job={j} onChanged={reload} />}
          <Link href={`/jobs/${j.id}`} aria-label={`View job #${j.id}`} className={buttonVariants({ variant: "secondary", className: "px-3" })}>
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <Button variant="danger" className="px-3" aria-label={`Delete job #${j.id}`}
            onClick={() => confirmRun(`Delete job #${j.id}?`, () => api.jobs.delete(j.id), reload)}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Installation jobs"
        description="Schedule installations and follow each one to completion."
        action={<Button onClick={() => setOpen(true)} disabled={!usable.length}><Plus className="size-4" aria-hidden />New job</Button>}
      />
      {!quotes.loading && !usable.length && (
        <p className="mb-4 flex items-start gap-2 rounded-lg border bg-accent-soft px-4 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Jobs can be created from accepted quotations that don&apos;t have a job yet.
        </p>
      )}
      <Async loading={loading} error={error} data={data} onRetry={reload} empty="No installation jobs yet.">
        {(rows) => (
          <div className="space-y-4 md:space-y-6">
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {STATS.map((s) => (
                <StatCard
                  key={s.key}
                  label={s.label}
                  icon={s.icon}
                  tone={s.tone}
                  value={s.key === "ALL" ? rows.length : rows.filter((j) => j.status === s.key).length}
                  total={rows.length}
                  active={filter === s.key}
                  onClick={() => setFilter(s.key)}
                />
              ))}
            </motion.div>
            <DataTable data={visible} columns={columns} searchPlaceholder="Search jobs…" />
          </div>
        )}
      </Async>
      {open && <JobForm quotations={usable} onClose={() => setOpen(false)} onSaved={reload} />}
    </>
  );
}