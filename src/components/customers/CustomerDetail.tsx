"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Inbox } from "lucide-react";
import { api } from "@/lib/api";
import { One, confirmRun, fmtDate, money, useFetch } from "@/components/layout/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DetailView } from "@/components/ui/detail-view";
import { StatusBadge } from "@/components/ui/status-badge";
import CustomerForm from "./CustomerForm";

export default function CustomerDetail({ id }: { id: number }) {
  const router = useRouter();
  const c = useFetch(() => api.customers.get(id), [id]);
  const leads = useFetch(api.leads.list);
  const [edit, setEdit] = useState(false);
  return (
    <One {...c} onRetry={c.reload}>
      {(cu) => {
        const mine = (leads.data ?? []).filter((l) => l.customerId === cu.id);
        return (
          <>
            <DetailView
              title={cu.name}
              back={{ label: "Customers", href: "/customers" }}
              onEdit={() => setEdit(true)}
              onDelete={() => confirmRun(`Delete ${cu.name}?`, () => api.customers.delete(id), () => router.push("/customers"))}
              items={[["Email", cu.email], ["Contact", cu.contact], ["Address", cu.address], ["Created", fmtDate(cu.createdAt)]]}
            >
              {/* Leads */}
              <Card title="Leads">
                {leads.loading ? (
                  <div className="space-y-3" aria-busy="true" aria-label="Loading leads">
                    <div className="skeleton h-10" />
                    <div className="skeleton h-10" />
                  </div>
                ) : leads.error ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-danger" role="alert">
                    Could not load leads.
                    <Button variant="secondary" onClick={() => leads.reload()}>Retry</Button>
                  </div>
                ) : mine.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-8 text-sm text-fg-muted">
                    <Inbox className="size-6 text-fg-subtle" aria-hidden />
                    No leads for this customer.
                  </div>
                ) : (
                  <ul className="divide-y text-sm">
                    {mine.map((l) => (
                      <li key={l.id}>
                        <Link href={`/leads/${l.id}`} className="-mx-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md px-2 py-3 transition hover:bg-canvas">
                          <span className="font-medium">Lead #{l.id}</span>
                          <span className="text-fg-muted">Est. bill {money(l.estimatedBill)}</span>
                          <span className="ml-auto"><StatusBadge status={l.status} /></span>
                          <ChevronRight className="size-4 text-fg-subtle" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </DetailView>
            {edit && <CustomerForm customer={cu} onClose={() => setEdit(false)} onSaved={c.reload} />}
          </>
        );
      }}
    </One>
  );
}