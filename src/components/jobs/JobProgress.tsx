"use client";
import { motion } from "motion/react";
import { CalendarClock, Check, CircleCheckBig, Wrench } from "lucide-react";
import type { JobStatus } from "@/types";
import { cn } from "@/components/ui/cn";

const STEPS = [
  { status: "SCHEDULED", label: "Scheduled", icon: CalendarClock },
  { status: "IN_PROGRESS", label: "In progress", icon: Wrench },
  { status: "COMPLETED", label: "Completed", icon: CircleCheckBig },
] as const;

export default function JobProgress({ status }: { status: JobStatus }) {
  const current = STEPS.findIndex((s) => s.status === status);
  return (
    <ol className="grid grid-cols-3">
      {STEPS.map(({ label, icon: Icon, status: key }, i) => {
        const done = i < current || status === "COMPLETED";
        const active = i === current && !done;
        return (
          <li key={key} aria-current={i === current ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span className="absolute right-1/2 top-5 h-0.5 w-full bg-surface-muted" aria-hidden>
                <motion.span
                  className="block h-full origin-left bg-primary"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: i <= current ? 1 : 0 }}
                  transition={{ delay: i * 0.15 }}
                />
              </span>
            )}
            <span
              className={cn(
                "relative grid size-10 place-items-center rounded-full border bg-surface text-fg-subtle",
                done && "border-primary bg-primary text-primary-fg",
                active && "border-ring bg-accent text-accent-fg ring-4 ring-accent-soft",
              )}
            >
              {done ? <Check className="size-4" aria-hidden /> : <Icon className="size-4" aria-hidden />}
            </span>
            <span className={cn("text-xs md:text-sm", done || active ? "font-medium" : "text-fg-muted")}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
