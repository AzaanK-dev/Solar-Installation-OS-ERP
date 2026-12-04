"use client";

import { useState } from "react";
import {
  flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel,
  useReactTable, type ColumnDef, type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, SearchX } from "lucide-react";
import { Button } from "./button";

type Props<T> = { data: T[]; columns: ColumnDef<T>[]; searchPlaceholder?: string; pageSize?: number };

export function DataTable<T>({ data, columns, searchPlaceholder = "Search…", pageSize = 10 }: Props<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [query, setQuery] = useState("");
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter: query },
    initialState: { pagination: { pageSize } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setQuery,
    globalFilterFn: "includesString",
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const rows = table.getRowModel().rows;
  const total = table.getFilteredRowModel().rows.length;
  const { pageIndex } = table.getState().pagination;

  return (
    <div className="animate-fade-up overflow-hidden rounded-xl border bg-surface shadow-card">
      <div className="border-b p-3 md:p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => table.setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-control w-full rounded-md border bg-canvas pl-9 pr-3 text-base transition placeholder:text-fg-subtle focus:border-ring focus:outline-none focus:ring-3 focus:ring-accent-soft md:h-control-sm md:text-sm"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-sm text-fg-muted">
          <SearchX className="size-6 text-fg-subtle" aria-hidden />
          No results match your search.
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-canvas/60">
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id} className="border-b">
                    {group.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
                      const label = flexRender(header.column.columnDef.header, header.getContext());
                      return (
                        <th
                          key={header.id}
                          aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                          className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-fg-muted"
                        >
                          {header.column.getCanSort() ? (
                            <button type="button" onClick={header.column.getToggleSortingHandler()} className="inline-flex items-center gap-1.5 uppercase transition hover:text-fg">
                              {label}
                              <Icon className="size-3.5" aria-hidden />
                            </button>
                          ) : label}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={row.id} className="transition hover:bg-canvas">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <ul className="divide-y md:hidden">
            {rows.map((row) => (
              <li key={row.id} className="space-y-2 p-4 text-sm">
                {row.getVisibleCells().map((cell) => {
                  const header = cell.column.columnDef.header;
                  return (
                    <div key={cell.id} className="flex items-start justify-between gap-4">
                      {typeof header === "string" && header && <span className="shrink-0 text-fg-muted">{header}</span>}
                      <div className="ml-auto min-w-0 break-words text-right">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    </div>
                  );
                })}
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm text-fg-muted">
        <span>{total} {total === 1 ? "record" : "records"}</span>
        <div className="flex items-center gap-2">
          <Button variant="secondary" aria-label="Previous page" className="px-3" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="tabular-nums">{total ? pageIndex + 1 : 0} / {table.getPageCount()}</span>
          <Button variant="secondary" aria-label="Next page" className="px-3" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
