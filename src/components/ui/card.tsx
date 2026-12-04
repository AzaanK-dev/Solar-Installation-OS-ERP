import type { ReactNode } from "react";
import { cn } from "./cn";

type Props = { title?: string; action?: ReactNode; className?: string; children: ReactNode };

export function Card({ title, action, className, children }: Props) {
  return (
    <section className={cn("rounded-xl border bg-surface p-4 shadow-card md:p-6", className)}>
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
