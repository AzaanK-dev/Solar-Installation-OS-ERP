import { cn } from "@/components/ui/cn";

const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export default function CustomerAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("grid size-12 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-accent-fg", className)} aria-hidden>
      {initials(name)}
    </span>
  );
}
