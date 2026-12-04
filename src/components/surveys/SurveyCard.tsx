import Link from "next/link";
import { CalendarDays, Ruler } from "lucide-react";
import type { Survey } from "@/types";
import { fmtDate } from "@/components/layout/ui";
import { RowButtons } from "@/components/ui/row-buttons";

type Props = { survey: Survey; label: string; largest: number; onEdit: () => void; onDelete: () => void };

export default function SurveyCard({ survey, label, largest, onEdit, onDelete }: Props) {
  const share = largest ? (Number(survey.area) / largest) * 100 : 0;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border bg-surface shadow-card transition hover:-translate-y-0.5 hover:shadow-hover">
      {/* Blueprint-style header */}
      <Link
        href={`/surveys/${survey.id}`}
        className="block bg-accent-soft bg-[linear-gradient(var(--color-surface)_1px,transparent_1px),linear-gradient(90deg,var(--color-surface)_1px,transparent_1px)] bg-size-[20px_20px] p-5"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium">
          <Ruler className="size-3" aria-hidden />Survey #{survey.id}
        </span>
        <span className="mt-5 block text-3xl font-semibold tabular-nums tracking-tight">
          {Number(survey.area).toLocaleString()}
          <span className="ml-1.5 text-sm font-normal text-fg-muted">sq ft</span>
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="break-words font-medium">{label}</p>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted" title={`${Math.round(share)}% of the largest site`}>
          <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${share}%` }} />
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
            <CalendarDays className="size-3.5" aria-hidden />{fmtDate(survey.createdAt)}
          </span>
          <RowButtons href={`/surveys/${survey.id}`} name={`survey #${survey.id}`} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>
    </article>
  );
}
