"use client";
import Link from "next/link";
import { ReactNode, useCallback, useEffect, useState } from "react";
import { Dialog } from "radix-ui";
import { ArrowLeft, CircleAlert, Eye, Inbox, LoaderCircle, Pencil, RotateCcw, SearchX, Trash2, X } from "lucide-react";
import type { Customer, Lead } from "@/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card as Surface } from "@/components/ui/card";
import { cn } from "@/components/ui/cn";
import { openConfirm } from "@/components/ui/confirm-dialog";
import { StatusBadge } from "@/components/ui/status-badge";

export const money = (n: unknown) => Number(n ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
export const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString() : "—");
export const nameOf = (cs: Customer[], id: number) => cs.find((c) => c.id === id)?.name ?? `#${id}`;
export const leadLabel = (l: Lead, cs: Customer[]) => `Lead #${l.id} — ${nameOf(cs, l.customerId)}`;

export function useFetch<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setData(await fn()); } catch (e) { setError((e as Error).message); } finally { setLoading(false); }
    // `deps` lets callers control when the fetch callback is refreshed.
    // eslint-disable-next-line react-hooks/use-memo, react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, error, loading, reload: load };
}

export async function confirmRun(msg: string, fn: () => Promise<unknown>, after: () => void) {
  await openConfirm({ message: msg, run: async () => { await fn(); after(); } });
}

export const Badge = ({ s }: { s: string }) => <StatusBadge status={s} />;

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" };
// No default `type`: inside a form this must still submit.
export function Btn({ variant = "primary", className, ...p }: BtnProps) {
  return <button {...p} className={cn(buttonVariants({ variant: variant === "ghost" ? "secondary" : variant }), className)} />;
}

export const inputCls =
  "min-h-control w-full rounded-md border bg-surface px-3 py-2 text-base text-fg shadow-xs transition placeholder:text-fg-subtle hover:border-border-strong focus:border-ring focus:outline-none focus:ring-3 focus:ring-accent-soft disabled:bg-surface-muted disabled:opacity-70 md:min-h-control-sm md:py-1.5 md:text-sm";

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block text-sm">
    <span className="mb-1.5 block font-medium">{label}</span>
    {children}
  </label>
);

export function PageHeader({ title, back, action }: { title: string; back?: string; action?: ReactNode }) {
  return (
    <header className="mb-6 flex animate-fade-up flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link href={back} className="mb-2 inline-flex items-center gap-1.5 text-sm text-fg-muted transition hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden />Back
          </Link>
        )}
        <h1 className="break-words text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      {action}
    </header>
  );
}

export const Card = ({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) => (
  <Surface title={title} action={action} className="mt-4 md:mt-6">{children}</Surface>
);

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-sm sm:items-center sm:p-4">
          <Dialog.Content aria-describedby={undefined} className="flex max-h-[92dvh] w-full max-w-lg animate-fade-up flex-col rounded-t-xl border bg-surface shadow-overlay sm:rounded-xl">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-4 md:px-6">
              <Dialog.Title className="text-lg font-semibold tracking-tight">{title}</Dialog.Title>
              <Dialog.Close className="grid size-9 place-items-center rounded-md text-fg-muted transition hover:bg-surface-muted hover:text-fg" aria-label="Close">
                <X className="size-4" aria-hidden />
              </Dialog.Close>
            </div>
            <div className="overflow-y-auto px-5 py-5 md:px-6">{children}</div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function FormModal({ title, onClose, onSubmit, children, label = "Save" }: {
  title: string; onClose: () => void; onSubmit: () => Promise<void>; children: ReactNode; label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <Modal title={title} onClose={onClose}>
      <form className="space-y-4" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setErr("");
        try { await onSubmit(); onClose(); } catch (x) { setErr((x as Error).message); setBusy(false); }
      }}>
        {children}
        {err && (
          <p role="alert" className="flex animate-fade-up items-start gap-2 rounded-md bg-danger-soft p-3 text-sm text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />{err}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t pt-4">
          <Btn type="button" variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn disabled={busy}>
            {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
            {busy ? "Saving…" : label}
          </Btn>
        </div>
      </form>
    </Modal>
  );
}

const ErrorBox = ({ error, onRetry }: { error: string; onRetry: () => void }) => (
  <div role="alert" className="flex animate-fade-up flex-col items-center gap-3 rounded-xl border bg-surface px-4 py-12 text-center shadow-card">
    <span className="grid size-12 place-items-center rounded-full bg-danger-soft text-danger"><CircleAlert className="size-5" aria-hidden /></span>
    <p className="text-sm">{error}</p>
    <Button variant="secondary" onClick={onRetry}><RotateCcw className="size-4" aria-hidden />Retry</Button>
  </div>
);

const Loading = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading">
    <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((n) => <div key={n} className="skeleton h-28" />)}
    </div>
    <div className="space-y-3 rounded-xl border bg-surface p-4 shadow-card">
      {[0, 1, 2, 3, 4].map((n) => <div key={n} className="skeleton h-10" />)}
    </div>
  </div>
);

const Blank = ({ icon: Icon, text }: { icon: typeof Inbox; text: string }) => (
  <div className="flex animate-fade-up flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong bg-surface px-4 py-16 text-center">
    <span className="grid size-12 place-items-center rounded-full bg-accent-soft"><Icon className="size-5" aria-hidden /></span>
    <p className="max-w-sm text-sm text-fg-muted">{text}</p>
  </div>
);

export function Async<T>({ loading, error, data, onRetry, empty, children }: {
  loading: boolean; error: string; data: T[] | null; onRetry: () => void; empty: string; children: (d: T[]) => ReactNode;
}) {
  if (error) return <ErrorBox error={error} onRetry={onRetry} />;
  if (loading && !data) return <Loading />;
  if (!Array.isArray(data) || !data.length) return <Blank icon={Inbox} text={empty} />;
  return <>{children(data)}</>;
}

export function One<T>({ loading, error, data, onRetry, children }: {
  loading: boolean; error: string; data: T | null; onRetry: () => void; children: (d: T) => ReactNode;
}) {
  if (error) return <ErrorBox error={error} onRetry={onRetry} />;
  if (loading && !data) return <Loading />;
  if (!data) return <Blank icon={SearchX} text="Not found." />;
  return <>{children(data)}</>;
}

export function Table<T extends { id: number }>({ rows, cols }: { rows: T[]; cols: [string, (r: T) => ReactNode][] }) {
  return (
    <div className="animate-fade-up overflow-hidden rounded-xl border bg-surface shadow-card">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-canvas/60 text-xs uppercase tracking-wide text-fg-muted">
            <tr>{cols.map(([h]) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.id} className="transition hover:bg-canvas">
                {cols.map(([h, f]) => <td key={h} className="px-4 py-3">{f(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y md:hidden">
        {rows.map((r) => (
          <li key={r.id} className="space-y-2 p-4 text-sm">
            {cols.map(([h, f]) => (
              <div key={h} className="flex items-start justify-between gap-4">
                {h && <span className="text-fg-muted">{h}</span>}
                <div className="ml-auto min-w-0 break-words text-right">{f(r)}</div>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RowActions({ href, onEdit, onDelete }: { href?: string; onEdit?: () => void; onDelete?: () => void }) {
  return (
    <div className="flex justify-end gap-2">
      {href && <Link href={href} aria-label="View" className={buttonVariants({ variant: "secondary", className: "px-3" })}><Eye className="size-4" aria-hidden /></Link>}
      {onEdit && <Button variant="secondary" className="px-3" aria-label="Edit" onClick={onEdit}><Pencil className="size-4" aria-hidden /></Button>}
      {onDelete && <Button variant="danger" className="px-3" aria-label="Delete" onClick={onDelete}><Trash2 className="size-4" aria-hidden /></Button>}
    </div>
  );
}

export function Detail({ title, back, items, onEdit, onDelete, actions, children }: {
  title: string; back: string; items: [string, ReactNode][]; onEdit?: () => void; onDelete?: () => void; actions?: ReactNode; children?: ReactNode;
}) {
  return (
    <>
      <PageHeader title={title} back={back} action={
        <div className="flex flex-wrap gap-2">
          {actions}
          {onEdit && <Btn variant="ghost" onClick={onEdit}><Pencil className="size-4" aria-hidden />Edit</Btn>}
          {onDelete && <Btn variant="danger" onClick={onDelete}><Trash2 className="size-4" aria-hidden />Delete</Btn>}
        </div>} />
      <dl className="grid animate-fade-up gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-surface p-4 shadow-card">
            <dt className="text-sm text-fg-muted">{k}</dt>
            <dd className="mt-1 break-words font-medium">{v ?? "—"}</dd>
          </div>
        ))}
      </dl>
      {children}
    </>
  );
}