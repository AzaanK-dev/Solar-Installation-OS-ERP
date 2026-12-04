"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowUpRight, CalendarDays, Clock, FileText, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { One, confirmRun, fmtDate, money, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { fadeUp, stagger } from "@/styles/theme";
import JobProgress from "./JobProgress";
import JobStatusControl from "./JobStatusControl";

export default function JobDetail({ id }: { id: number }) {
  const router = useRouter();
  const j = useFetch(() => api.jobs.get(id), [id]);
  const quotes = useFetch(api.quotations.list);
  return (
    <One {...j} onRetry={j.reload}>
      {(job) => {
        const q = (quotes.data ?? []).find((x) => x.id === job.quotationId);
        return (
          <>
            <PageHeader
              title={`Job #${job.id}`}
              crumbs={[{ label: "Installation jobs", href: "/jobs" }]}
              action={
                <>
                  {job.status !== "COMPLETED" && <JobStatusControl job={job} onChanged={j.reload} />}
                  <Button variant="danger" onClick={() => confirmRun(`Delete job #${id}?`, () => api.jobs.delete(id), () => router.push("/jobs"))}>
                    <Trash2 className="size-4" aria-hidden />Delete
                  </Button>
                </>
              }
            />
            <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4 md:space-y-6">
              <motion.div variants={fadeUp}>
                <Card title="Installation progress" action={<StatusBadge status={job.status} />}>
                  <div className="py-2"><JobProgress status={job.status} /></div>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp} className="grid gap-4 lg:grid-cols-3 lg:gap-6">
                <Link href={`/quotations/${job.quotationId}`} className="group rounded-xl bg-primary p-5 text-primary-fg shadow-card transition hover:-translate-y-0.5 hover:shadow-hover md:p-6">
                  <span className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2"><FileText className="size-4" aria-hidden />Quotation #{job.quotationId}</span>
                    <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                  </span>
                  <span className="mt-4 block text-3xl font-semibold tabular-nums tracking-tight">{q ? money(q.totalPrice) : "—"}</span>
                  <span className="mt-1 block text-sm text-stone">Quoted value</span>
                </Link>

                <Card title="Timeline" className="lg:col-span-2">
                  <dl className="grid gap-4 text-sm sm:grid-cols-2">
                    {[
                      { label: "Scheduled date", value: fmtDate(job.scheduledDate), icon: CalendarDays },
                      { label: "Created", value: fmtDate(job.createdAt), icon: Clock },
                    ].map(({ label, value, icon: Icon }) => (
                      <div key={label} className="flex items-center gap-3 rounded-lg bg-canvas p-3">
                        <span className="grid size-10 place-items-center rounded-lg bg-accent-soft"><Icon className="size-4" aria-hidden /></span>
                        <div>
                          <dt className="text-fg-muted">{label}</dt>
                          <dd className="font-medium">{value}</dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                </Card>
              </motion.div>
            </motion.div>
          </>
        );
      }}
    </One>
  );
}