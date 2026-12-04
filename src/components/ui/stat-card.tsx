"use client";

import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { fadeUp, hoverLift } from "@/styles/theme";
import { cn } from "./cn";

type Props = {
  label: string;
  value: number;
  total: number;
  icon: LucideIcon;
  tone: string;
  active: boolean;
  noun?: string;
  onClick: () => void;
};

export function StatCard({ label, value, total, icon: Icon, tone, active, onClick, noun = "jobs" }: Props) {
  const share = total ? Math.round((value / total) * 100) : 0;
  return (
    <motion.button
      type="button"
      variants={fadeUp}
      whileHover={hoverLift}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-xl border bg-surface p-4 text-left shadow-card transition-shadow hover:shadow-hover md:p-5",
        active && "border-ring ring-3 ring-accent-soft",
      )}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm text-fg-muted">{label}</span>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", tone)}>
          <Icon className="size-4" aria-hidden />
        </span>
      </span>
      <span className="mt-3 block text-3xl font-semibold tabular-nums tracking-tight">{value}</span>
      <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-surface-muted">
        <motion.span
          className="block h-full rounded-full bg-accent"
          initial={{ width: 0 }}
          animate={{ width: `${share}%` }}
        />
      </span>
      <span className="mt-1.5 block text-xs text-fg-muted">{share}% of all {noun}</span>
    </motion.button>
  );
}