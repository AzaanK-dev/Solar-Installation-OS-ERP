"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Pencil, Trash2 } from "lucide-react";
import { fadeUp, stagger } from "@/styles/theme";
import { Button } from "./button";
import { Card } from "./card";
import { cn } from "./cn";
import { PageHeader } from "./page-header";

type Props = {
  title: string;
  back: { label: string; href: string };
  onEdit: () => void;
  onDelete: () => void;
  items: [string, ReactNode][];
  children?: ReactNode;
};

export function DetailView({ title, back, onEdit, onDelete, items, children }: Props) {
  return (
    <>
      <PageHeader
        title={title}
        crumbs={[back]}
        action={
          <>
            <Button variant="secondary" onClick={onEdit}><Pencil className="size-4" aria-hidden />Edit</Button>
            <Button variant="danger" onClick={onDelete}><Trash2 className="size-4" aria-hidden />Delete</Button>
          </>
        }
      />
      <motion.div variants={stagger} initial="hidden" animate="show" className={cn("grid items-start gap-4 lg:gap-6", children && "lg:grid-cols-3")}>
        <motion.div variants={fadeUp}>
          <Card title="Details">
            <dl className={cn("grid gap-4 text-sm", !children && "sm:grid-cols-2 lg:grid-cols-4")}>
              {items.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-fg-muted">{label}</dt>
                  <dd className="mt-0.5 break-words font-medium">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </motion.div>
        {children && <motion.div variants={fadeUp} className="space-y-4 lg:col-span-2">{children}</motion.div>}
      </motion.div>
    </>
  );
}