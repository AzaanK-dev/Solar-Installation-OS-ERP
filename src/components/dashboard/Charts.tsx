"use client";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { money } from "@/components/layout/ui";
import { chart } from "@/styles/theme";

export type Slice = { name: string; value: number; color?: string };
export type Month = { month: string; quoted: number; accepted: number };

const compact = (n: number) => new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);

export function ValueTrend({ data }: { data: Month[] }) {
  const series = [
    { key: "quoted", name: "Quoted", color: chart.series[1] },
    { key: "accepted", name: "Accepted", color: chart.series[0] },
  ];
  return (
    <>
      <ul className="mb-3 flex gap-4 text-sm text-fg-muted">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />{s.name}
          </li>
        ))}
      </ul>
      <ResponsiveContainer width="100%" height={chart.height}>
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={chart.grid} vertical={false} />
          <XAxis dataKey="month" tick={chart.axis} tickLine={false} axisLine={false} />
          <YAxis tick={chart.axis} tickLine={false} axisLine={false} width={48} tickFormatter={compact} />
          <Tooltip contentStyle={chart.tooltip} formatter={(v) => money(v)} />
          {series.map((s) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={chart.strokeWidth} fill={`url(#fill-${s.key})`} activeDot={{ r: 5 }} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </>
  );
}

/** One measure across categories: single hue, names on the axis, values at the bar end. */
export function CategoryBars({ data, unit }: { data: Slice[]; unit: string }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 44)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 36, left: 0, bottom: 0 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" tick={chart.axis} tickLine={false} axisLine={false} width={92} />
        <Tooltip contentStyle={chart.tooltip} cursor={{ fill: "var(--color-surface-muted)" }} formatter={(v) => [String(v), unit]} />
        <Bar dataKey="value" fill={chart.series[0]} radius={[0, 4, 4, 0]} barSize={18}>
          <LabelList dataKey="value" position="right" fill="var(--color-fg)" fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, caption }: { data: Slice[]; caption: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div>
      <div className="relative">
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} stroke="var(--color-surface)" strokeWidth={2}>
              {data.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
            <Tooltip contentStyle={chart.tooltip} wrapperStyle={{ zIndex: 10 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-xs text-fg-muted">{caption}</span>
        </div>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: d.color }} aria-hidden />
            <span className="text-fg-muted">{d.name}</span>
            <span className="ml-auto font-medium tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
