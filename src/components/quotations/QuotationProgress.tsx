"use client";
import { motion } from "motion/react";
import { BadgeCheck, Check, FilePen, Send, X } from "lucide-react";
import { cn } from "@/components/ui/cn";

export default function QuotationProgress({ status }: { status: string }) {
  const rejected = status === "REJECTED";
  const current = status === "DRAFT" ? 0 : status === "SENT" || rejected ? 1 : 2;
  const steps = [
    { label: "Draft", icon: FilePen },
    { label: "Sent", icon: Send },
    { label: rejected ? "Rejected" : "Accepted", icon: rejected ? X : BadgeCheck },
  ];
  return (
    <ol className="grid grid-cols-3">
      {steps.map(({ label, icon: Icon }, i) => {
        const failed = rejected && i === 2;
        const done = !failed && i <= current;
        return (
          <li key={label} aria-current={(rejected ? i === 2 : i === current) ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span className="absolute right-1/2 top-5 h-0.5 w-full bg-surface-muted" aria-hidden>
                <motion.span
                  className={cn("block h-full origin-left bg-primary", failed && "bg-danger")}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: done || failed ? 1 : 0 }}
                  transition={{ delay: i * 0.15 }}
                />
              </span>
            )}
            <span
              className={cn(
                "relative grid size-10 place-items-center rounded-full border bg-surface text-fg-subtle",
                done && "border-primary bg-primary text-primary-fg",
                failed && "border-danger bg-danger-soft text-danger",
              )}
            >
              {done ? <Check className="size-4" aria-hidden /> : <Icon className="size-4" aria-hidden />}
            </span>
            <span className={cn("text-xs md:text-sm", done || failed ? "font-medium" : "text-fg-muted")}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
