// JS-side tokens for Motion and Recharts. Colors reference theme.css variables.
// Motion needs numbers: keep `duration` and `ease` in sync with theme.css.
import type { Transition, Variants } from "motion/react";

export const duration = { fast: 0.12, base: 0.2, slow: 0.32 } as const;
export const ease = [0.22, 1, 0.36, 1] as const;

export const transition: Transition = { duration: duration.base, ease };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease } },
};

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

export const hoverLift = { y: -2, transition } as const;

export const chart = {
  series: [1, 2, 3, 4, 5].map((n) => `var(--color-chart-${n})`),
  grid: "var(--color-border)",
  axis: { fill: "var(--color-fg-muted)", fontSize: 12 },
  tooltip: {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-md)",
    boxShadow: "var(--shadow-hover)",
    color: "var(--color-fg)",
    fontSize: 12,
  },
  height: 280,
  barRadius: [4, 4, 0, 0] as [number, number, number, number],
  strokeWidth: 2,
} as const;
