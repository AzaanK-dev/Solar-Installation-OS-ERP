"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { ColumnDef } from "@tanstack/react-table";
import { BadgeCheck, FileCheck2, FilePen, FileText, FileX2, Info, Layers, Plus, Send } from "lucide-react";
import { api } from "@/lib/api";
import { QUOTATION_STATUSES, type Quotation, type QuotationStatus } from "@/types";
import { Async, confirmRun, fmtDate, leadLabel, money, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { RowButtons } from "@/components/ui/row-buttons";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { fadeUp, stagger } from "@/styles/theme";
import QuotationForm from "./QuotationForm";

type Filter = QuotationStatus | "ALL";

const STYLE: Record<string, { icon: typeof Layers; tone: string }> = {
  ALL: { icon: Layers, tone: "bg-surface-muted text-fg" },
  DRAFT: { icon: FilePen, tone: "bg-surface-muted text-fg-muted" },
  SENT: { icon: Send, tone: "bg-info-soft text-info" },
  ACCEPTED: { icon: BadgeCheck, tone: "bg-success-soft text-success" },
  REJECTED: { icon: FileX2, tone: "bg-danger-soft text-danger" },
  CONVERTED: { icon: FileCheck2, tone: "bg-accent-soft text-fg" },
};

const sum = (list: Quotation[]) => list.reduce((s, q) => s + Number(q.totalPrice), 0);

export default function QuotationList() {
  const { data, error, loading, reload } = useFetch(api.quotations.list);
  const leads = useFetch(api.leads.list);
  const customers = useFetch(api.customers.list);
  const equipment = useFetch(api.equipment.list);
  const ls = leads.data ?? [], cs = customers.data ?? [], eq = equipment.data ?? [];
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("ALL");
  // Memoised so the table keeps its page between renders.
  const visible = useMemo(() => (data ?? []).filter((q) => filter === "ALL" || q.status === filter), [data, filter]);
  const filters: Filter[] = ["ALL", ...QUOTATION_STATUSES];

  const label = (q: Quotation) => {
    const l = ls.find((x) => x.id === q.leadId);
    return l ? String(leadLabel(l, cs)) : `Lead #${q.leadId}`;
  };

  const columns: ColumnDef<Quotation>[] = [
    {
      id: "quotation",
      header: "Quotation",
      accessorFn: (q) => `#${q.id} ${label(q)}`,
      cell: ({ row: { original: q } }) => (
        <Link href={`/quotations/${q.id}`} className="inline-flex items-center gap-3 text-left hover:underline">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft" aria-hidden><FileText className="size-4" /></span>
          <span>
            <span className="block font-medium">Quotation #{q.id}</span>
            <span className="block text-xs text-fg-muted">{label(q)}</span>
          </span>
        </Link>
      ),
    },
    { id: "total", header: "Total", accessorFn: (q) => Number(q.totalPrice), cell: ({ row }) => <span className="font-semibold tabular-nums">{money(row.original.totalPrice)}</span> },
    { id: "status", header: "Status", accessorFn: (q) => q.status, cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    { id: "created", header: "Created", accessorFn: (q) => String(q.createdAt), cell: ({ row }) => <span className="text-fg-muted">{fmtDate(row.original.createdAt)}</span> },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row: { original: q } }) => (
        <RowButtons
          href={`/quotations/${q.id}`}
          name={`quotation #${q.id}`}
          onDelete={() => confirmRun(`Delete quotation #${q.id}?`, () => api.quotations.delete(q.id), reload)}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Quotations"
        description="Price proposals, their status and value."
        action={<Button onClick={() => setOpen(true)} disabled={!ls.length || !eq.length}><Plus className="size-4" aria-hidden />New quotation</Button>}
      />
      {!leads.loading && !equipment.loading && (!ls.length || !eq.length) && (
        <p className="mb-4 flex items-start gap-2 rounded-lg border bg-accent-soft px-4 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          You need at least one lead and one equipment item to create a quotation.
        </p>
      )}
      <Async loading={loading} error={error} data={data} onRetry={reload} empty="No quotations yet.">
        {(rows) => {
          const total = sum(rows);
          const accepted = sum(rows.filter((q) => q.status === "ACCEPTED"));
          const share = total ? Math.round((accepted / total) * 100) : 0;
          return (
            <div className="space-y-4 md:space-y-6">
              <motion.section variants={fadeUp} initial="hidden" animate="show" className="rounded-xl bg-primary p-5 text-primary-fg shadow-card md:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-stone">Total quoted value</p>
                    <p className="mt-1 break-words text-3xl font-semibold tabular-nums tracking-tight">{money(total)}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-sm text-stone">Accepted value</p>
                    <p className="mt-1 break-words text-3xl font-semibold tabular-nums tracking-tight text-accent">{money(accepted)}</p>
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-canvas/15">
                  <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${share}%` }} />
                </div>
                <p className="mt-2 text-xs text-stone">{share}% of quoted value accepted</p>
              </motion.section>

              <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
                {filters.map((key) => (
                  <StatCard
                    key={key}
                    noun="quotations"
                    label={key === "ALL" ? "All quotations" : key.charAt(0) + key.slice(1).toLowerCase()}
                    icon={STYLE[key]?.icon ?? FileText}
                    tone={STYLE[key]?.tone ?? "bg-accent-soft text-fg"}
                    value={key === "ALL" ? rows.length : rows.filter((q) => q.status === key).length}
                    total={rows.length}
                    active={filter === key}
                    onClick={() => setFilter(key)}
                  />
                ))}
              </motion.div>
              <DataTable data={visible} columns={columns} searchPlaceholder="Search quotations…" />
            </div>
          );
        }}
      </Async>
      {open && <QuotationForm leads={ls} customers={cs} equipment={eq} onClose={() => setOpen(false)} onSaved={reload} />}
    </>
  );
}