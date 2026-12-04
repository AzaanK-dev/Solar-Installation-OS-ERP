"use client";
import { useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus, TriangleAlert } from "lucide-react";
import { api } from "@/lib/api";
import { LOW_STOCK_THRESHOLD, type Equipment } from "@/types";
import { Async, RowActions, confirmRun, money, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import EquipmentForm from "./EquipmentForm";

export const StockCell = ({ qty }: { qty: number }) =>
  qty < LOW_STOCK_THRESHOLD ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium tabular-nums text-warning">
      <TriangleAlert className="size-3" aria-hidden />
      {qty} (low)
    </span>
  ) : (
    <span className="tabular-nums">{qty}</span>
  );

export default function EquipmentList() {
  const { data, error, loading, reload } = useFetch(api.equipment.list);
  const [edit, setEdit] = useState<Equipment | "new" | null>(null);

  const columns: ColumnDef<Equipment>[] = [
    {
      id: "name",
      header: "Name",
      accessorFn: (e) => e.name,
      cell: ({ row: { original: e } }) => (
        <Link href={`/equipment/${e.id}`} className="font-medium hover:underline">{e.name}</Link>
      ),
    },
    { id: "type", header: "Type", accessorFn: (e) => e.type, cell: ({ row }) => row.original.type },
    { id: "quantity", header: "Stock", accessorFn: (e) => e.quantity, cell: ({ row }) => <StockCell qty={row.original.quantity} /> },
    {
      id: "unitPrice",
      header: "Unit price",
      accessorFn: (e) => Number(e.unitPrice),
      cell: ({ row }) => <span className="tabular-nums">{money(row.original.unitPrice)}</span>,
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row: { original: e } }) => (
        <RowActions
          href={`/equipment/${e.id}`}
          onEdit={() => setEdit(e)}
          onDelete={() => confirmRun(`Delete ${e.name}?`, () => api.equipment.delete(e.id), reload)}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Equipment"
        description="Track panels, inverters, batteries and stock levels."
        action={<Button onClick={() => setEdit("new")}><Plus className="size-4" aria-hidden />New equipment</Button>}
      />
      <Async loading={loading} error={error} data={data} onRetry={reload} empty="No equipment yet. Add panels, inverters and batteries to quote with.">
        {(rows) => <DataTable data={rows} columns={columns} searchPlaceholder="Search equipment…" />}
      </Async>
      {edit && <EquipmentForm item={edit === "new" ? null : edit} onClose={() => setEdit(null)} onSaved={reload} />}
    </>
  );
}