import type { SelectHTMLAttributes } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "./cn";

type Props = SelectHTMLAttributes<HTMLSelectElement> & { label: string; icon?: LucideIcon };

export function SelectField({ label, icon: Icon, className, children, ...props }: Props) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <span className="relative block">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />}
        <select
          className={cn(
            "h-control w-full appearance-none rounded-md border bg-surface pl-3 pr-9 text-base text-fg shadow-xs transition hover:border-border-strong focus:border-ring focus:outline-none focus:ring-3 focus:ring-accent-soft md:h-control-sm md:text-sm",
            Icon && "pl-9",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
      </span>
    </label>
  );
}
