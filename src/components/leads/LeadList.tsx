"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { ColumnDef } from "@tanstack/react-table";
import { CircleDot, Info, Layers, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/types";
import { Async, confirmRun, fmtDate, money, nameOf, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { RowButtons } from "@/components/ui/row-buttons";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { stagger } from "@/styles/theme";
import LeadForm from "./LeadForm";

type Filter = LeadStatus | "ALL";

export default function LeadList() {
  const { data, error, loading, reload } = useFetch(api.leads.list);
  const customers = useFetch(api.customers.list);
  const cs = customers.data ?? [];
  const [edit, setEdit] = useState<Lead | "new" | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  // Memoised so the table keeps its page between renders.
  const visible = useMemo(() => (data ?? []).filter((l) => filter === "ALL" || l.status === filter), [data, filter]);
  const filters: Filter[] = ["ALL", ...LEAD_STATUSES];

  const columns: ColumnDef<Lead>[] = [
    {
      id: "customer",
      header: "Lead",
      accessorFn: (l) => `${nameOf(cs, l.customerId)} #${l.id}`,
      cell: ({ row: { original: l } }) => {
        const name = String(nameOf(cs, l.customerId));
        return (
          <Link href={`/leads/${l.id}`} className="inline-flex items-center gap-3 text-left hover:underline">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold uppercase" aria-hidden>
              {name.charAt(0)}
            </span>
            <span>
              <span className="block font-medium">{name}</span>
              <span className="block text-xs text-fg-muted">Lead #{l.id}</span>
            </span>
          </Link>
        );
      },
    },
    { id: "bill", header: "Est. bill", accessorFn: (l) => Number(l.estimatedBill), cell: ({ row }) => <span className="font-medium tabular-nums">{money(row.original.estimatedBill)}</span> },
    { id: "status", header: "Status", accessorFn: (l) => l.status, cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    { id: "created", header: "Created", accessorFn: (l) => String(l.createdAt), cell: ({ row }) => <span className="text-fg-muted">{fmtDate(row.original.createdAt)}</span> },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row: { original: l } }) => (
        <RowButtons
          href={`/leads/${l.id}`}
          name={`lead #${l.id}`}
          onEdit={() => setEdit(l)}
          onDelete={() => confirmRun(`Delete lead #${l.id}?`, () => api.leads.delete(l.id), reload)}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Leads"
        description="Track every opportunity from first contact to quotation."
        action={<Button onClick={() => setEdit("new")} disabled={!cs.length}><Plus className="size-4" aria-hidden />New lead</Button>}
      />
      {!customers.loading && !cs.length && (
        <p className="mb-4 flex items-start gap-2 rounded-lg border bg-accent-soft px-4 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          Add a customer before creating a lead.
        </p>
      )}
      <Async loading={loading} error={error} data={data} onRetry={reload} empty="No leads yet.">
        {(rows) => (
          <div className="space-y-4 md:space-y-6">
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
              {filters.map((key) => (
                <StatCard
                  key={key}
                  noun="leads"
                  label={key === "ALL" ? "All leads" : key.charAt(0) + key.slice(1).replace(/_/g, " ").toLowerCase()}
                  icon={key === "ALL" ? Layers : CircleDot}
                  tone={key === "ALL" ? "bg-surface-muted text-fg" : "bg-accent-soft text-fg"}
                  value={key === "ALL" ? rows.length : rows.filter((l) => l.status === key).length}
                  total={rows.length}
                  active={filter === key}
                  onClick={() => setFilter(key)}
                />
              ))}
            </motion.div>
            <DataTable data={visible} columns={columns} searchPlaceholder="Search leads…" />
          </div>
        )}
      </Async>
      {edit && <LeadForm lead={edit === "new" ? null : edit} customers={cs} onClose={() => setEdit(null)} onSaved={reload} />}
    </>
  );
}