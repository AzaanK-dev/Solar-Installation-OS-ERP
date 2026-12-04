import { cn } from "./cn";

const NEUTRAL = "bg-surface-muted text-fg-muted";
const tones: Record<string, string> = {
  NEW: "bg-info-soft text-info",
  SURVEYED: "bg-accent-soft text-fg",
  QUOTED: "bg-warning-soft text-warning",
  CONVERTED: "bg-success-soft text-success",
  DRAFT: NEUTRAL,
  SENT: "bg-info-soft text-info",
  ACCEPTED: "bg-success-soft text-success",
  REJECTED: "bg-danger-soft text-danger",
  SCHEDULED: "bg-info-soft text-info",
  IN_PROGRESS: "bg-warning-soft text-warning",
  COMPLETED: "bg-success-soft text-success",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", tones[status] ?? NEUTRAL)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status.replace(/_/g, " ").toLowerCase()}
    </span>
  );
}