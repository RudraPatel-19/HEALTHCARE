import { createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { ModulePage } from "@/components/module-page";
import { Breadcrumbs } from "@/components/ux/breadcrumbs";
import { loadCentres, loadMedicines } from "@/lib/lookups";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Pill, Plus, X, Loader2 } from "lucide-react";

export const Route = createFileRoute("/app/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory Control Center — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InventoryPage,
});

function InventoryPage() {
  const [medOpen, setMedOpen] = useState(false);
  const summary = useQuery({
    queryKey: ["inv-summary"],
    queryFn: async () => {
      const { data } = await supabase
        .from("medicine_batches")
        .select("quantity, reorder_level, expiry_date");
      const list = data ?? [];
      return {
        total: list.reduce((s, r) => s + (r.quantity ?? 0), 0),
        low: list.filter((r) => r.quantity <= r.reorder_level).length,
        expiring: list.filter((r) => {
          const d = new Date(r.expiry_date);
          const diff = (d.getTime() - Date.now()) / 86400000;
          return diff <= 30 && diff >= 0;
        }).length,
        expired: list.filter((r) => new Date(r.expiry_date).getTime() < Date.now()).length,
      };
    },
  });

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/app" },
          { label: "Inventory", href: "/app/inventory" },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Sum title="Stock Units" v={summary.data?.total ?? 0} c="var(--brand-blue)" />
        <Sum title="Low Stock Batches" v={summary.data?.low ?? 0} c="oklch(0.72 0.18 60)" />
        <Sum title="Expiring in 30 days" v={summary.data?.expiring ?? 0} c="var(--brand-green)" />
        <Sum title="Expired" v={summary.data?.expired ?? 0} c="oklch(0.62 0.24 25)" />
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => setMedOpen(true)}
          className="rounded-xl border px-4 py-2 text-sm font-medium hover:bg-secondary inline-flex items-center gap-1"
        >
          <Pill className="h-4 w-4" /> Add Medicine to Catalog
        </button>
      </div>

      <ModulePage
        title="Medicine Inventory"
        subtitle="Manage batches, expiry, stock and reorder levels across centres."
        icon={<Package className="h-5 w-5" />}
        table="medicine_batches"
        select="*, medicines(name, strength, category), health_centres(name)"
        searchColumn="batch_number"
        createLabel="Add Batch"
        columns={[
          {
            key: "medicine",
            label: "Medicine",
            render: (r: any) => (
              <div>
                <div className="font-medium">{r.medicines?.name ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground">{r.medicines?.strength}</div>
              </div>
            ),
          },
          { key: "batch_number", label: "Batch #" },
          {
            key: "quantity",
            label: "Qty",
            render: (r: any) => (
              <span
                className={`font-semibold ${r.quantity <= r.reorder_level ? "text-destructive" : ""}`}
              >
                {r.quantity}
              </span>
            ),
          },
          { key: "reorder_level", label: "Reorder" },
          {
            key: "expiry_date",
            label: "Expiry",
            render: (r: any) => {
              const d = new Date(r.expiry_date);
              const days = (d.getTime() - Date.now()) / 86400000;
              const cls =
                days < 0
                  ? "text-destructive"
                  : days < 30
                    ? "text-warning-foreground"
                    : "text-muted-foreground";
              return <span className={cls}>{d.toLocaleDateString()}</span>;
            },
          },
          { key: "centre", label: "Centre", render: (r: any) => r.health_centres?.name ?? "—" },
          { key: "supplier", label: "Supplier" },
        ]}
        fields={[
          {
            name: "medicine_id",
            label: "Medicine",
            type: "select",
            required: true,
            options: loadMedicines,
          },
          {
            name: "centre_id",
            label: "Centre",
            type: "select",
            required: true,
            options: loadCentres,
          },
          { name: "batch_number", label: "Batch Number", required: true },
          {
            name: "quantity",
            label: "Quantity",
            type: "number",
            required: true,
            defaultValue: "0",
          },
          { name: "reorder_level", label: "Reorder Level", type: "number", defaultValue: "100" },
          { name: "expiry_date", label: "Expiry Date", type: "date", required: true },
          { name: "manufacture_date", label: "Mfg Date", type: "date" },
          { name: "storage_temp", label: "Storage Temp", placeholder: "Room / 2-8°C / Frozen" },
          { name: "supplier", label: "Supplier" },
          { name: "cost_per_unit", label: "Cost / unit (₹)", type: "number" },
        ]}
      />

      {medOpen && <AddMedicineDialog onClose={() => setMedOpen(false)} />}
    </div>
  );
}

function Sum({ title, v, c }: { title: string; v: number; c: string }) {
  return (
    <div className="rounded-2xl border bg-panel p-5 shadow-sm">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{title}</div>
      <div className="mt-2 text-2xl font-bold" style={{ color: c }}>
        {v.toLocaleString()}
      </div>
    </div>
  );
}

function AddMedicineDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [values, setValues] = useState({
    name: "",
    generic_name: "",
    category: "Analgesic",
    form: "Tablet",
    strength: "",
    unit: "tablet",
    manufacturer: "",
    is_essential: false,
  });
  const set = (k: keyof typeof values) => (e: any) =>
    setValues({ ...values, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("medicines").insert(values);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Medicine added");
      qc.invalidateQueries({ queryKey: ["opts"] });
      onClose();
    },
    onError: (e: any) => toast.error(e.message),
  });
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl bg-panel p-6 shadow-elevated">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border hover:bg-secondary"
        >
          <X className="h-4 w-4" />
        </button>
        <h3 className="text-xl font-bold">Add Medicine</h3>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <label className="sm:col-span-2">
            <div className="mb-1.5 text-xs font-medium">Name *</div>
            <input required className="input" value={values.name} onChange={set("name")} />
          </label>
          <label>
            <div className="mb-1.5 text-xs font-medium">Generic Name</div>
            <input className="input" value={values.generic_name} onChange={set("generic_name")} />
          </label>
          <label>
            <div className="mb-1.5 text-xs font-medium">Category</div>
            <input className="input" value={values.category} onChange={set("category")} />
          </label>
          <label>
            <div className="mb-1.5 text-xs font-medium">Form</div>
            <select className="input" value={values.form} onChange={set("form")}>
              <option>Tablet</option>
              <option>Capsule</option>
              <option>Syrup</option>
              <option>Injection</option>
              <option>Powder</option>
            </select>
          </label>
          <label>
            <div className="mb-1.5 text-xs font-medium">Strength</div>
            <input
              className="input"
              placeholder="500mg"
              value={values.strength}
              onChange={set("strength")}
            />
          </label>
          <label>
            <div className="mb-1.5 text-xs font-medium">Unit</div>
            <input className="input" value={values.unit} onChange={set("unit")} />
          </label>
          <label>
            <div className="mb-1.5 text-xs font-medium">Manufacturer</div>
            <input className="input" value={values.manufacturer} onChange={set("manufacturer")} />
          </label>
          <label className="sm:col-span-2 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={values.is_essential} onChange={set("is_essential")} />{" "}
            Essential medicine
          </label>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2 text-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={create.isPending}
              className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white inline-flex items-center gap-2"
            >
              {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />}{" "}
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
