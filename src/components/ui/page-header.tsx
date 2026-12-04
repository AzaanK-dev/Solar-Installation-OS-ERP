import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

type Props = {
  title: string;
  description?: string;
  crumbs?: { label: string; href: string }[];
  action?: ReactNode;
};

export function PageHeader({ title, description, crumbs, action }: Props) {
  return (
    <header className="mb-6 flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1 text-sm text-fg-muted">
            {crumbs.map((c) => (
              <span key={c.href} className="flex items-center gap-1">
                <Link href={c.href} className="transition hover:text-fg">{c.label}</Link>
                <ChevronRight className="size-3.5 text-fg-subtle" aria-hidden />
              </span>
            ))}
            <span className="truncate text-fg" aria-current="page">{title}</span>
          </nav>
        )}
        <h1 className="break-words text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </header>
  );
}
