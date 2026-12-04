import { cn } from "./cn";

const tones: [RegExp, string][] = [
  [/lost|reject|cancel|fail/i, "bg-danger-soft text-danger"],
  [/won|approv|accept|complet|convert/i, "bg-success-soft text-success"],
  [/pending|progress|survey|quot|schedul/i, "bg-warning-soft text-warning"],
  [/new|contact|qualif/i, "bg-info-soft text-info"],
];

export function StatusBadge({ status }: { status: string }) {
  const tone = tones.find(([re]) => re.test(status))?.[1] ?? "bg-surface-muted text-fg-muted";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", tone)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status.replace(/_/g, " ").toLowerCase()}
    </span>
  );
}
