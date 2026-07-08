import { createFileRoute } from "@tanstack/react-router";
import { User } from "lucide-react";
import { ModulePage } from "@/components/module-page";
import { Breadcrumbs } from "@/components/ux/breadcrumbs";
import { loadCentres } from "@/lib/lookups";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/patients")({
  head: () => ({
    meta: [{ title: "Patients — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: () => (
    <ModulePage
      title="Patients"
      subtitle="Register and manage patient records across your centres."
      icon={<User className="h-5 w-5" />}
      extraHeader={
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: "/app" },
            { label: "Patients", href: "/app/patients" },
          ]}
        />
      }
      table="patients"
      select="*, health_centres(name)"
      searchColumn="full_name"
      createLabel="Register Patient"
      beforeInsert={async (values) => {
        if (values.age !== null && (values.age < 0 || values.age > 125)) {
          throw new Error("Patient age must be between 0 and 125.");
        }
        if (values.aadhaar_last4 && !/^\d{4}$/.test(values.aadhaar_last4)) {
          throw new Error("Aadhaar last 4 digits must contain exactly 4 numeric digits.");
        }
        if (values.phone && !/^\+?[1-9]\d{1,14}$/.test(values.phone.replace(/[\s\-()]/g, ""))) {
          throw new Error("Phone number is invalid.");
        }

        const { data, error } = await supabase
          .from("patients")
          .select("id")
          .eq("full_name", values.full_name || "")
          .eq("phone", values.phone || "");

        if (error) throw error;
        if (data && data.length > 0) {
          throw new Error(
            "Conflict: A patient with this name and phone number is already registered.",
          );
        }
      }}
      columns={[
        {
          key: "full_name",
          label: "Name",
          render: (r: any) => <span className="font-medium">{r.full_name}</span>,
        },
        { key: "age", label: "Age" },
        { key: "gender", label: "Gender" },
        { key: "phone", label: "Phone" },
        { key: "blood_group", label: "Blood" },
        { key: "centre", label: "Centre", render: (r: any) => r.health_centres?.name ?? "—" },
        {
          key: "created_at",
          label: "Registered",
          render: (r: any) => new Date(r.created_at).toLocaleDateString(),
        },
      ]}
      fields={[
        { name: "full_name", label: "Full Name", required: true },
        { name: "age", label: "Age", type: "number" },
        {
          name: "gender",
          label: "Gender",
          type: "select",
          options: [
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
            { value: "other", label: "Other" },
          ],
        },
        { name: "phone", label: "Phone" },
        {
          name: "blood_group",
          label: "Blood Group",
          type: "select",
          options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => ({
            value: g,
            label: g,
          })),
        },
        { name: "aadhaar_last4", label: "Aadhaar last 4" },
        { name: "centre_id", label: "Centre", type: "select", options: loadCentres },
        { name: "address", label: "Address", type: "textarea" },
      ]}
    />
  ),
});
