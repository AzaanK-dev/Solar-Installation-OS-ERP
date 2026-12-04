"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Dialog } from "radix-ui";
import {
  ClipboardList, FileText, LayoutDashboard, Menu, Package, PanelLeftClose, PanelLeftOpen,
  Sun, Target, Users, Wrench, X,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { transition } from "@/styles/theme";

const GROUPS = [
  { title: "Overview", links: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "Sales",
    links: [
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/leads", label: "Leads", icon: Target },
      { href: "/surveys", label: "Site Surveys", icon: ClipboardList },
      { href: "/quotations", label: "Quotations", icon: FileText },
    ],
  },
  {
    title: "Operations",
    links: [
      { href: "/equipment", label: "Equipment", icon: Package },
      { href: "/jobs", label: "Installation Jobs", icon: Wrench },
    ],
  },
];

// Collapsed preference, remembered per browser.
const KEY = "solar-sidebar-collapsed";
const listeners = new Set<() => void>();
let memory = false;
const read = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return memory; }
};
const write = (value: boolean) => {
  memory = value;
  try { localStorage.setItem(KEY, value ? "1" : "0"); } catch {}
  listeners.forEach((l) => l());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

const Brand = ({ compact = false }: { compact?: boolean }) => (
  <Link href="/dashboard" className="flex items-center gap-3">
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-accent">
      <Sun className="size-5" aria-hidden />
    </span>
    <span className={cn("text-base font-semibold tracking-tight", compact && "sr-only")}>Solar OS</span>
  </Link>
);

function Nav({ id, compact = false, onNavigate }: { id: string; compact?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {GROUPS.map((group) => (
        <div key={group.title}>
          <p className={cn("mb-2 px-3 text-xs font-medium uppercase tracking-wider text-fg-muted", compact && "sr-only")}>{group.title}</p>
          <ul className="space-y-1">
            {group.links.map(({ href, label, icon: Icon }) => {
              const active = path === href || path.startsWith(href + "/");
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    title={compact ? label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-control items-center gap-3 rounded-lg px-3 text-sm transition md:h-control-sm",
                      active ? "font-medium text-fg" : "text-fg-muted hover:bg-surface-muted hover:text-fg",
                      compact && "justify-center px-0",
                    )}
                  >
                    {active && <motion.span layoutId={`${id}-active`} transition={transition} className="absolute inset-0 rounded-lg bg-accent-soft" />}
                    <Icon className="relative size-4 shrink-0" aria-hidden />
                    <span className={cn("relative whitespace-nowrap", compact && "sr-only")}>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function Sidebar() {
  const collapsed = useSyncExternalStore(subscribe, read, () => false);
  const [open, setOpen] = useState(false);
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <>
      {/* Mobile top bar and drawer */}
      <header className="sticky top-0 z-40 flex h-header items-center justify-between border-b bg-surface/90 px-4 backdrop-blur md:hidden">
        <Brand />
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="grid size-11 place-items-center rounded-md hover:bg-surface-muted" aria-label="Open menu">
            <Menu className="size-5" aria-hidden />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay backdrop-blur-sm" />
            <Dialog.Content aria-describedby={undefined} asChild>
              <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} transition={transition} className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-surface shadow-overlay">
                <div className="flex h-header items-center justify-between border-b px-4">
                  <Dialog.Title className="sr-only">Menu</Dialog.Title>
                  <Brand />
                  <Dialog.Close className="grid size-11 place-items-center rounded-md hover:bg-surface-muted" aria-label="Close menu">
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>
                <Nav id="drawer" onNavigate={() => setOpen(false)} />
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      {/* Desktop and tablet */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-surface transition-[width] duration-(--duration-slow) md:flex",
          collapsed ? "w-sidebar-collapsed" : "w-sidebar",
        )}
      >
        <div className={cn("flex h-header items-center border-b px-4", collapsed && "justify-center px-0")}>
          <Brand compact={collapsed} />
        </div>
        <Nav id="aside" compact={collapsed} />
        <button
          type="button"
          onClick={() => write(!collapsed)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn("flex h-12 items-center gap-3 border-t px-6 text-sm text-fg-muted transition hover:bg-surface-muted hover:text-fg", collapsed && "justify-center px-0")}
        >
          <Toggle className="size-4" aria-hidden />
          {!collapsed && "Collapse"}
        </button>
      </aside>
    </>
  );
}