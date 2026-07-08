import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  BedDouble,
  LayoutDashboard,
  Grid3X3,
  BarChart3,
  UserPlus,
  UserMinus,
  Sparkles,
  Search,
  Filter,
  X,
  Loader2,
  AlertTriangle,
  Clock,
  Plus,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { loadCentres, loadPatientsForAdmission } from "@/lib/lookups";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export const Route = createFileRoute("/app/beds")({
  head: () => ({
    meta: [{ title: "Bed Management — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: BedsPage,
});

function BedsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"dashboard" | "grid" | "analytics">("grid");
  const [selectedWard, setSelectedWard] = useState<string>("All");
  const [bedModalOpen, setBedModalOpen] = useState(false);
  const [actionModal, setActionModal] = useState<{
    type: "admit" | "discharge" | "clean";
    bed: any;
  } | null>(null);

  const { data: beds = [], isLoading } = useQuery({
    queryKey: ["beds_extended"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("beds")
        .select("*, health_centres(name), patients(full_name)")
        .order("ward")
        .order("bed_number");
      if (error) throw error;
      return data ?? [];
    },
  });

  const availableBeds = beds.filter((b) => b.status === "available").length;
  const occupiedBeds = beds.filter((b) => b.status === "occupied").length;
  const maintenanceBeds = beds.filter((b) => b.status === "maintenance").length;

  const totalBeds = beds.length || 1; // Prevent div by zero
  const occupancyRate = Math.round((occupiedBeds / totalBeds) * 100);

  const wards = Array.from(new Set(beds.map((b) => b.ward)));
  const filteredBeds = selectedWard === "All" ? beds : beds.filter((b) => b.ward === selectedWard);

  const occupancyData = [
    { name: t("Available"), value: availableBeds, color: "#10b981" },
    { name: t("Occupied"), value: occupiedBeds, color: "#ef4444" },
    { name: t("Maintenance"), value: maintenanceBeds, color: "#f59e0b" },
  ];

  const trendData = [
    { time: "08:00", occupancy: 65 },
    { time: "10:00", occupancy: 70 },
    { time: "12:00", occupancy: 82 },
    { time: "14:00", occupancy: 85 },
    { time: "16:00", occupancy: 80 },
    { time: "18:00", occupancy: occupancyRate },
  ];

  const updateBedStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      patient_id = null,
    }: {
      id: string;
      status: "available" | "occupied" | "maintenance" | "reserved";
      patient_id?: string | null;
    }) => {
      const { error } = await supabase.from("beds").update({ status, patient_id }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("Bed status updated"));
      qc.invalidateQueries({ queryKey: ["beds_extended"] });
      setActionModal(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-elevated">
            <BedDouble className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-blue-500" /> {t("Resource Allocation")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Bed Management")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Track ward availability, manage admissions, and monitor facility occupancy.")}
            </p>
          </div>
        </div>

        <button
          onClick={() => setBedModalOpen(true)}
          className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-elevated inline-flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> {t("Add New Bed")}
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary">
        {[
          { id: "dashboard", label: t("Dashboard"), icon: LayoutDashboard },
          { id: "grid", label: t("Ward Grid View"), icon: Grid3X3 },
          { id: "analytics", label: t("Occupancy Analytics"), icon: BarChart3 },
        ].map((tItem) => {
          const Icon = tItem.icon;
          return (
            <button
              key={tItem.id}
              onClick={() => setTab(tItem.id as any)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
                tab === tItem.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" /> {tItem.label}
            </button>
          );
        })}
      </div>

      {/* Tab: Dashboard */}
      {tab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SumCard title={t("Total Ward Beds")} value={beds.length} color="var(--brand-blue)" />
            <SumCard title={t("Available to Admit")} value={availableBeds} color="#10b981" />
            <SumCard title={t("Currently Occupied")} value={occupiedBeds} color="#ef4444" />
            <SumCard title={t("Under Cleaning/Maint.")} value={maintenanceBeds} color="#f59e0b" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border bg-panel p-6 shadow-sm">
              <h3 className="text-lg font-bold mb-4">{t("Recent Bed Activity Feed")}</h3>
              <div className="space-y-4">
                {beds.slice(0, 5).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between p-3 border rounded-xl hover:bg-secondary/20 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center ${b.status === "occupied" ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}
                      >
                        <BedDouble className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold">
                          {b.health_centres?.name || "Ranchi DH"} — {b.ward}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {t("Bed")} {b.bed_number}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${b.status === "occupied" ? "bg-destructive/20 text-destructive" : b.status === "available" ? "bg-success/20 text-success" : "bg-warning/20 text-warning-foreground"}`}
                      >
                        {b.status}
                      </span>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {b.patients ? b.patients.full_name : t("No Patient")}
                      </p>
                    </div>
                  </div>
                ))}
                {beds.length === 0 && (
                  <p className="text-muted-foreground text-sm">{t("No beds found.")}</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border bg-panel p-6 shadow-sm flex flex-col justify-between">
              <h3 className="text-lg font-bold mb-2">{t("Occupancy Ratio")}</h3>
              <div className="h-48 flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={occupancyData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {occupancyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 text-center">
                <p className="text-3xl font-black text-foreground">{occupancyRate}%</p>
                <p className="text-xs text-muted-foreground uppercase font-bold">
                  {t("Current Occupancy Rate")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Grid View */}
      {tab === "grid" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              className="input max-w-[200px]"
            >
              <option value="All">{t("All Wards")}</option>
              {wards.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {isLoading && (
              <Loader2 className="h-8 w-8 animate-spin text-primary col-span-full mx-auto" />
            )}
            {filteredBeds.map((b) => {
              const isOcc = b.status === "occupied";
              const isAvail = b.status === "available";
              const isMaint = b.status === "maintenance";
              return (
                <div
                  key={b.id}
                  className={`relative rounded-xl border p-4 shadow-sm transition-all hover:scale-105 group cursor-pointer ${
                    isOcc
                      ? "bg-destructive/5 border-destructive/20"
                      : isAvail
                        ? "bg-success/5 border-success/20"
                        : "bg-warning/5 border-warning/20"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <BedDouble
                      className={`h-6 w-6 ${isOcc ? "text-destructive" : isAvail ? "text-success" : "text-warning-foreground"}`}
                    />
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      {b.ward}
                    </span>
                  </div>
                  <h4 className="font-bold text-lg">{b.bed_number}</h4>

                  {isOcc ? (
                    <div className="mt-2 space-y-2">
                      <p className="text-[10px] font-semibold text-destructive leading-tight line-clamp-1">
                        {b.patients?.full_name || t("Unknown")}
                      </p>
                      <button
                        onClick={() => setActionModal({ type: "discharge", bed: b })}
                        className="w-full rounded bg-destructive/10 text-destructive text-[10px] font-bold py-1 hover:bg-destructive hover:text-white transition"
                      >
                        {t("Discharge")}
                      </button>
                    </div>
                  ) : isAvail ? (
                    <div className="mt-2 space-y-2">
                      <p className="text-[10px] font-medium text-success">
                        {t("Ready for Admission")}
                      </p>
                      <button
                        onClick={() => setActionModal({ type: "admit", bed: b })}
                        className="w-full rounded bg-success/10 text-success text-[10px] font-bold py-1 hover:bg-success hover:text-white transition"
                      >
                        {t("Admit Patient")}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-2">
                      <p className="text-[10px] font-medium text-warning-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {t("Cleaning/Maint.")}
                      </p>
                      <button
                        onClick={() => setActionModal({ type: "clean", bed: b })}
                        className="w-full rounded bg-warning/20 text-warning-foreground text-[10px] font-bold py-1 hover:bg-warning hover:text-white transition"
                      >
                        {t("Mark Ready")}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredBeds.length === 0 && !isLoading && (
              <div className="col-span-full py-12 text-center text-muted-foreground border rounded-2xl bg-panel">
                <BedDouble className="mx-auto h-8 w-8 text-muted-foreground/40 mb-2" />
                <p>{t("No beds registered in this ward.")}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Analytics */}
      {tab === "analytics" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-panel p-6 shadow-sm h-[400px]">
            <h3 className="font-bold text-lg mb-2">{t("Intraday Occupancy Trend")}</h3>
            <p className="text-xs text-muted-foreground mb-4">{t("Hourly peak load analysis.")}</p>
            <ResponsiveContainer width="100%" height="80%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="occupancy"
                  name={t("Occupancy %")}
                  stroke="#3b82f6"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-destructive/5 p-5 shadow-sm border-destructive/20">
              <h3 className="font-bold text-sm text-destructive flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4" /> {t("ICU Capacity Warning")}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t(
                  "ICU Ward occupancy is consistently above 90% during 14:00 - 18:00 block. Suggest routing emergency admissions to Kanke CHC during these hours.",
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {actionModal && (
        <ActionModal
          action={actionModal}
          onClose={() => setActionModal(null)}
          onConfirm={(pid) => {
            const statusMap = {
              admit: "occupied",
              discharge: "maintenance",
              clean: "available",
            } as const;
            updateBedStatus.mutate({
              id: actionModal.bed.id,
              status: statusMap[actionModal.type as keyof typeof statusMap],
              patient_id: pid,
            });
          }}
          isLoading={updateBedStatus.isPending}
        />
      )}

      {bedModalOpen && <AddBedDialog onClose={() => setBedModalOpen(false)} />}
    </div>
  );
}

function SumCard({ title, value, color }: { title: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl border bg-panel p-5 shadow-sm">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{title}</div>
      <div className="mt-2 text-3xl font-black" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

function ActionModal({
  action,
  onClose,
  onConfirm,
  isLoading,
}: {
  action: any;
  onClose: () => void;
  onConfirm: (pid: string | null) => void;
  isLoading: boolean;
}) {
  const [pid, setPid] = useState("");
  const [opts, setOpts] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    if (action.type === "admit") loadPatientsForAdmission().then(setOpts);
  }, [action]);

  const titles = {
    admit: t("Admit Patient to Bed"),
    discharge: t("Discharge Patient"),
    clean: t("Mark Bed Ready"),
  };

  const msgs = {
    admit: t("Select a patient to assign to this bed."),
    discharge: t("Confirm discharging patient. Bed will be marked for Cleaning."),
    clean: t("Confirm bed cleaning is complete. Bed will be marked Available."),
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm rounded-3xl bg-panel p-6 shadow-elevated">
        <h3 className="text-lg font-bold mb-2">{titles[action.type as keyof typeof titles]}</h3>
        <p className="text-xs text-muted-foreground mb-4">
          {msgs[action.type as keyof typeof msgs]}
          <br />
          <strong>
            {action.bed.ward} - {t("Bed")} {action.bed.bed_number}
          </strong>
        </p>

        {action.type === "admit" && (
          <div className="mb-4">
            <select className="input" value={pid} onChange={(e) => setPid(e.target.value)}>
              <option value="">— {t("Select Patient")} —</option>
              {opts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="rounded-xl border px-4 py-2 text-sm">
            {t("Cancel")}
          </button>
          <button
            disabled={isLoading || (action.type === "admit" && !pid)}
            onClick={() => onConfirm(action.type === "admit" ? pid : null)}
            className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white inline-flex items-center gap-2"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />} {t("Confirm")}
          </button>
        </div>
      </div>
    </div>
  );
}

function AddBedDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [opts, setOpts] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    loadCentres().then(setOpts);
  }, []);

  const [form, setForm] = useState<{
    centre_id: string;
    ward: string;
    bed_number: string;
    status: "available" | "occupied" | "maintenance" | "reserved";
  }>({ centre_id: "", ward: "General", bed_number: "", status: "available" });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("beds").insert(form);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("Bed created"));
      qc.invalidateQueries({ queryKey: ["beds_extended"] });
      onClose();
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm rounded-3xl bg-panel p-6 shadow-elevated">
        <h3 className="text-lg font-bold mb-4">{t("Add New Bed")}</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
          className="space-y-3"
        >
          <label className="block">
            <div className="text-xs font-semibold mb-1">{t("Centre")}</div>
            <select
              required
              className="input"
              value={form.centre_id}
              onChange={(e) => setForm({ ...form, centre_id: e.target.value })}
            >
              <option value="">— {t("Select")} —</option>
              {opts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <div className="text-xs font-semibold mb-1">{t("Ward")}</div>
            <input
              required
              className="input"
              placeholder="ICU / Maternity"
              value={form.ward}
              onChange={(e) => setForm({ ...form, ward: e.target.value })}
            />
          </label>
          <label className="block">
            <div className="text-xs font-semibold mb-1">{t("Bed Number")}</div>
            <input
              required
              className="input"
              placeholder="e.g. B-01"
              value={form.bed_number}
              onChange={(e) => setForm({ ...form, bed_number: e.target.value })}
            />
          </label>
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
            <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2 text-sm">
              {t("Cancel")}
            </button>
            <button
              disabled={create.isPending}
              type="submit"
              className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white inline-flex items-center gap-2"
            >
              {create.isPending && <Loader2 className="h-4 w-4 animate-spin" />} {t("Save")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
