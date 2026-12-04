"use client";
import { motion } from "motion/react";
import { BadgeCheck, Check, ClipboardList, FileText, UserPlus } from "lucide-react";
import { cn } from "@/components/ui/cn";

type Props = { surveyed: boolean; quoted: boolean; accepted: boolean };

export default function LeadProgress({ surveyed, quoted, accepted }: Props) {
  const steps = [
    { label: "Lead", done: true, icon: UserPlus },
    { label: "Survey", done: surveyed, icon: ClipboardList },
    { label: "Quotation", done: quoted, icon: FileText },
    { label: "Accepted", done: accepted, icon: BadgeCheck },
  ];
  return (
    <ol className="grid grid-cols-4">
      {steps.map(({ label, done, icon: Icon }, i) => (
        <li key={label} className="relative flex flex-col items-center gap-2 text-center">
          {i > 0 && (
            <span className="absolute right-1/2 top-5 h-0.5 w-full bg-surface-muted" aria-hidden>
              <motion.span
                className="block h-full origin-left bg-primary"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: done ? 1 : 0 }}
                transition={{ delay: i * 0.15 }}
              />
            </span>
          )}
          <span className={cn("relative grid size-10 place-items-center rounded-full border bg-surface text-fg-subtle", done && "border-primary bg-primary text-primary-fg")}>
            {done ? <Check className="size-4" aria-hidden /> : <Icon className="size-4" aria-hidden />}
          </span>
          <span className={cn("text-xs md:text-sm", done ? "font-medium" : "text-fg-muted")}>
            {label}
            <span className="sr-only">{done ? " (done)" : " (pending)"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
