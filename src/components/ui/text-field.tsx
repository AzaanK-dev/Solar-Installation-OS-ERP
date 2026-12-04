import type { InputHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "./cn";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: LucideIcon };

export function TextField({ label, icon: Icon, className, ...props }: Props) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <span className="relative block">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />}
        <input
          className={cn(
            "h-control w-full rounded-md border bg-surface px-3 text-base text-fg shadow-xs transition placeholder:text-fg-subtle hover:border-border-strong focus:border-ring focus:outline-none focus:ring-3 focus:ring-accent-soft md:h-control-sm md:text-sm",
            Icon && "pl-9",
            className,
          )}
          {...props}
        />
      </span>
    </label>
  );
}
