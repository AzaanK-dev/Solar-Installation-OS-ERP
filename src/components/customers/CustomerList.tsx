"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { ColumnDef } from "@tanstack/react-table";
import { LayoutGrid, List, Mail, MapPin, Phone, Plus, Search, SearchX, Target, UserPlus, Users } from "lucide-react";
import { api } from "@/lib/api";
import type { Customer } from "@/types";
import { Async, confirmRun, fmtDate, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { RowButtons } from "@/components/ui/row-buttons";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { fadeUp, stagger } from "@/styles/theme";
import CustomerAvatar from "./CustomerAvatar";
import CustomerForm from "./CustomerForm";

const PAGE = 9;

const SORTS: Record<string, { label: string; compare: (a: Customer, b: Customer) => number }> = {
  newest: { label: "Newest first", compare: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) },
  oldest: { label: "Oldest first", compare: (a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) },
  name: { label: "Name (A to Z)", compare: (a, b) => a.name.localeCompare(b.name) },
};

const isThisMonth = (value: string) => {
  const d = new Date(value), now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

export default function CustomerList() {
  const { data, error, loading, reload } = useFetch(api.customers.list);
  const leads = useFetch(api.leads.list);
  const [edit, setEdit] = useState<Customer | "new" | null>(null);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [limit, setLimit] = useState(PAGE);

  const leadCount = (id: number) => (leads.data ?? []).filter((l) => l.customerId === id).length;
  const leadText = (id: number) => {
    if (!leads.data) return "—";
    const n = leadCount(id);
    return `${n} ${n === 1 ? "lead" : "leads"}`;
  };

  const actions = (c: Customer) => (
    <RowButtons
      href={`/customers/${c.id}`}
      name={c.name}
      onEdit={() => setEdit(c)}
      onDelete={() => confirmRun(`Delete ${c.name}?`, () => api.customers.delete(c.id), reload)}
    />
  );

  const columns: ColumnDef<Customer>[] = [
    {
      id: "name",
      header: "Name",
      accessorFn: (c) => c.name,
      cell: ({ row: { original: c } }) => (
        <Link href={`/customers/${c.id}`} className="inline-flex items-center gap-3 font-medium hover:underline">
          <CustomerAvatar name={c.name} className="size-9 text-xs" />{c.name}
        </Link>
      ),
    },
    { id: "email", header: "Email", accessorFn: (c) => c.email, cell: ({ row }) => row.original.email },
    { id: "contact", header: "Contact", accessorFn: (c) => c.contact, cell: ({ row }) => row.original.contact },
    { id: "address", header: "Address", accessorFn: (c) => c.address, cell: ({ row }) => row.original.address },
    { id: "actions", header: "", enableSorting: false, cell: ({ row }) => actions(row.original) },
  ];

  return (
    <>
      <PageHeader
        title="Customers"
        description="Your customer directory and their sales activity."
        action={<Button onClick={() => setEdit("new")}><Plus className="size-4" aria-hidden />New customer</Button>}
      />
      <Async loading={loading} error={error} data={data} onRetry={reload} empty="No customers yet. Add your first customer to start a lead.">
        {(rows) => {
          const q = query.trim().toLowerCase();
          const matches = rows
            .filter((c) => `${c.name} ${c.email} ${c.contact} ${c.address}`.toLowerCase().includes(q))
            .sort(SORTS[sort].compare);
          const stats = [
            { name: "Total customers", value: rows.length, icon: Users },
            { name: "Added this month", value: rows.filter((c) => isThisMonth(c.createdAt)).length, icon: UserPlus },
            { name: "With at least one lead", value: leads.data ? rows.filter((c) => leadCount(c.id) > 0).length : "—", icon: Target },
          ];
          return (
            <div className="space-y-4 md:space-y-6">
              <motion.dl variants={stagger} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-3 md:gap-4">
                {stats.map(({ name, value, icon: Icon }, i) => (
                  <motion.div
                    key={name}
                    variants={fadeUp}
                    className={cn("flex items-center justify-between gap-3 rounded-xl border p-5 shadow-card", i === 0 ? "bg-primary text-primary-fg" : "bg-surface")}
                  >
                    <div className="flex flex-col-reverse">
                      <dt className={cn("text-sm", i === 0 ? "text-stone" : "text-fg-muted")}>{name}</dt>
                      <dd className="text-3xl font-semibold tabular-nums tracking-tight">{value}</dd>
                    </div>
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-soft text-fg"><Icon className="size-5" aria-hidden /></span>
                  </motion.div>
                ))}
              </motion.dl>

              {view === "grid" && (
                <div className="grid gap-3 sm:grid-cols-[1fr_14rem_auto] sm:items-end">
                  <TextField label="Search" icon={Search} type="search" placeholder="Name, email, phone or address…" value={query}
                    onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} />
                  <SelectField label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
                    {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
                  </SelectField>
                  <ViewToggle view={view} onChange={setView} />
                </div>
              )}
              {view === "table" && <div className="flex justify-end"><ViewToggle view={view} onChange={setView} /></div>}

              {view === "table" ? (
                <DataTable data={rows} columns={columns} searchPlaceholder="Search customers…" />
              ) : matches.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-12 text-sm text-fg-muted">
                  <SearchX className="size-6 text-fg-subtle" aria-hidden />
                  No customers match your search.
                </div>
              ) : (
                <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {matches.slice(0, limit).map((c, i) => (
                    <li key={c.id} className="animate-fade-up" style={{ animationDelay: `${(i % PAGE) * 40}ms` }}>
                      <article className="flex h-full flex-col rounded-xl border bg-surface shadow-card transition hover:-translate-y-0.5 hover:shadow-hover">
                        <Link href={`/customers/${c.id}`} className="flex items-center gap-3 p-5 pb-4">
                          <CustomerAvatar name={c.name} />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold">{c.name}</span>
                            <span className="block text-xs text-fg-muted">Since {fmtDate(c.createdAt)}</span>
                          </span>
                          <span className="ml-auto shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium">{leadText(c.id)}</span>
                        </Link>
                        <ul className="space-y-2 px-5 pb-4 text-sm text-fg-muted">
                          <li><a href={`mailto:${c.email}`} className="flex items-center gap-2 hover:text-fg"><Mail className="size-4 shrink-0" aria-hidden /><span className="truncate">{c.email}</span></a></li>
                          <li><a href={`tel:${c.contact}`} className="flex items-center gap-2 hover:text-fg"><Phone className="size-4 shrink-0" aria-hidden />{c.contact}</a></li>
                          <li className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /><span className="line-clamp-2">{c.address}</span></li>
                        </ul>
                        <div className="mt-auto border-t px-5 py-3">{actions(c)}</div>
                      </article>
                    </li>
                  ))}
                </ul>
              )}

              {view === "grid" && matches.length > limit && (
                <div className="flex justify-center">
                  <Button variant="secondary" onClick={() => setLimit(limit + PAGE)}>Show more ({matches.length - limit})</Button>
                </div>
              )}
            </div>
          );
        }}
      </Async>
      {edit && <CustomerForm customer={edit === "new" ? null : edit} onClose={() => setEdit(null)} onSaved={reload} />}
    </>
  );
}

function ViewToggle({ view, onChange }: { view: "grid" | "table"; onChange: (v: "grid" | "table") => void }) {
  const options = [
    { key: "grid", label: "Card view", icon: LayoutGrid },
    { key: "table", label: "Table view", icon: List },
  ] as const;
  return (
    <div className="inline-flex gap-1 justify-self-start rounded-lg border bg-surface p-1" role="group" aria-label="View">
      {options.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          type="button"
          aria-label={label}
          aria-pressed={view === key}
          onClick={() => onChange(key)}
          className={cn("grid size-9 place-items-center rounded-md transition md:size-7", view === key ? "bg-primary text-primary-fg" : "text-fg-muted hover:bg-surface-muted")}
        >
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}