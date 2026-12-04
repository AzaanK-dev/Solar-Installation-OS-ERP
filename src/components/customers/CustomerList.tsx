"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Customer } from "@/types";
import { Async, Btn, PageHeader, RowActions, Table, confirmRun, useFetch } from "@/components/layout/ui";
import CustomerForm from "./CustomerForm";

export default function CustomerList() {
  const { data, error, loading, reload } = useFetch(api.customers.list);
  const [edit, setEdit] = useState<Customer | "new" | null>(null);

  return (
    <>
      <PageHeader title="Customers" action={<Btn onClick={() => setEdit("new")}>New customer</Btn>} />
      <Async loading={loading} error={error} data={data} onRetry={reload} empty="No customers yet. Add your first customer to start a lead.">
        {(rows) => (
          <Table rows={rows} cols={[
            ["Name", (customer) => <span className="font-medium">{customer.name}</span>],
            ["Email", (customer) => customer.email],
            ["Contact", (customer) => customer.contact],
            ["Address", (customer) => customer.address],
            ["", (customer) => (
              <RowActions
                href={`/customers/${customer.id}`}
                onEdit={() => setEdit(customer)}
                onDelete={() => confirmRun(`Delete ${customer.name}?`, () => api.customers.delete(customer.id), reload)}
              />
            )],
          ]} />
        )}
      </Async>
      {edit && <CustomerForm customer={edit === "new" ? null : edit} onClose={() => setEdit(null)} onSaved={reload} />}
    </>
  );
}
