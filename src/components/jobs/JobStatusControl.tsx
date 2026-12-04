"use client";
import { useState } from "react";
import { CircleCheckBig, LoaderCircle, Play } from "lucide-react";
import { api } from "@/lib/api";
import type { Job, JobStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";

const NEXT: Record<JobStatus, JobStatus | null> = {
  PENDING: "SCHEDULED",
  SCHEDULED: "IN_PROGRESS",
  IN_PROGRESS: "COMPLETED",
  COMPLETED: null,
  CANCELLED: null,
};
const LABEL: Record<JobStatus, string> = {
  PENDING: "Schedule job",
  SCHEDULED: "Start job",
  IN_PROGRESS: "Mark completed",
  COMPLETED: "",
  CANCELLED: "",
};

export default function JobStatusControl({ job, onChanged }: { job: Job; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const next = NEXT[job.status];
  if (!next) return <StatusBadge status={job.status} />;
  const Icon = busy ? LoaderCircle : next === "COMPLETED" ? CircleCheckBig : Play;
  return (
    <Button variant="secondary" disabled={busy} onClick={async () => {
      setBusy(true);
      try { await api.jobs.changeStatus(job.id, next); onChanged(); } catch (e) { alert((e as Error).message); }
      setBusy(false);
    }}>
      <Icon className={busy ? "size-4 animate-spin" : "size-4"} aria-hidden />
      {LABEL[next]}
    </Button>
  );
}
