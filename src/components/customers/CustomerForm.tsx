"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, User } from "lucide-react";
import { api } from "@/lib/api";
import type { Customer } from "@/types";
import { FormModal } from "@/components/layout/ui";
import { TextField } from "@/components/ui/text-field";

type Props = {
  customer: Customer | null;
  onClose: () => void;
  onSaved: () => void;
};

export default function CustomerForm({
  customer,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState({
    name: customer?.name ?? "",
    email: customer?.email ?? "",
    contact: customer?.contact ?? "",
    address: customer?.address ?? "",
  });

  const handleChange = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      [field]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    // Validation
    if (!form.name.trim()) {
      throw new Error("Name is required.");
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      throw new Error("Enter a valid email address.");
    }

    if (!form.contact.trim()) {
      throw new Error("Contact is required.");
    }

    if (!form.address.trim()) {
      throw new Error("Address is required.");
    }

    // EDIT existing customer
    if (customer) {
      await api.customers.update(customer.id, form);
    }

    // CREATE new customer
    else {
      await api.customers.create(form);
    }

    // Tell parent component that saving is complete
    onSaved();
  };

  return (
    <FormModal
      title={customer ? "Edit Customer" : "New Customer"}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <TextField
        label="Name"
        icon={User}
        autoComplete="name"
        value={form.name}
        onChange={handleChange("name")}
        placeholder="Enter customer name"
      />
      <TextField
        label="Email"
        icon={Mail}
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={handleChange("email")}
        placeholder="Enter email"
      />
      <TextField
        label="Contact"
        icon={Phone}
        inputMode="tel"
        value={form.contact}
        onChange={handleChange("contact")}
        placeholder="Enter contact number"
      />
      <TextField
        label="Address"
        icon={MapPin}
        autoComplete="street-address"
        value={form.address}
        onChange={handleChange("address")}
        placeholder="Enter address"
      />
    </FormModal>
  );
}