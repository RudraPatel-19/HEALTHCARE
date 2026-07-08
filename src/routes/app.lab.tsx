import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  FlaskConical,
  TestTube2,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Search,
  Upload,
  Download,
  AlertTriangle,
  Beaker,
  ThermometerSnowflake,
  Plus,
  X,
  Loader2,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { loadPatients } from "@/lib/lookups";

export const Route = createFileRoute("/app/lab")({
  head: () => ({
    meta: [
      { title: "Laboratory Management — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LabPage,
});

function LabPage() {
  const [tab, setTab] = useState<"kanban" | "catalog" | "reports">("kanban");
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [selectedSampleForReport, setSelectedSampleForReport] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  const qc = useQueryClient();

  const samplesQuery = useQuery({
    queryKey: ["lab-samples"],
    queryFn: async () => {
      const { data } = await supabase
        .from("lab_samples")
        .select("*")
        .order("collected_at", { ascending: false });
      return data ?? [];
    },
  });

  const samples = samplesQuery.data ?? [];

  const updateStatus = useMutation({
    mutationFn: async ({ id, newStatus }: { id: string; newStatus: string }) => {
      const { error } = await supabase
        .from("lab_samples")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lab-samples"] });
      toast.success(t("Sample status updated"));
    },
  });

  const moveSample = (id: string, newStatus: string) => {
    updateStatus.mutate({ id, newStatus });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSampleForReport) return;

    if (file.type !== "application/pdf") {
      toast.error(t("Only PDF files are supported"));
      return;
    }

    setUploading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${selectedSampleForReport}-${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    try {
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("lab-reports")
        .upload(filePath, file);

      if (uploadError) {
        throw new Error(`Storage upload failed: ${uploadError.message}`);
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("lab-reports").getPublicUrl(filePath);

      const { error: dbError } = await supabase
        .from("lab_samples")
        .update({
          report_url: publicUrl,
          status: "published",
        } as any)
        .eq("id", selectedSampleForReport);

      if (dbError) {
        await supabase.storage.from("lab-reports").remove([filePath]);
        throw new Error(`Database update failed: ${dbError.message}. File upload rolled back.`);
      }

      toast.success(t("Report uploaded and published successfully"));
      setSelectedSampleForReport("");
      qc.invalidateQueries({ queryKey: ["lab-samples"] });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const inventory = [
    { name: "Isoton III Diluent", qty: 45, unit: "Liters", status: "Normal" },
    { name: "Lyse S III Diff", qty: 8, unit: "Liters", status: "Low" },
    { name: "Dengue NS1 Cassettes", qty: 15, unit: "Kits", status: "Critical" },
    { name: "Glucose Hexokinase", qty: 120, unit: "Vials", status: "Normal" },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-elevated">
            <FlaskConical className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <ThermometerSnowflake className="h-3.5 w-3.5 text-purple-500" />{" "}
              {t("Clinical Diagnostics")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Laboratory Management")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Track sample collections, manage test workflows, and monitor reagent inventory.")}
            </p>
          </div>
        </div>
        <button
          onClick={() => setSampleModalOpen(true)}
          className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-elevated inline-flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> {t("Order New Test")}
        </button>
      </div>
      {/* Tabs Menu */}
      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "kanban", label: t("Technician Dashboard"), icon: TestTube2 },
          { id: "catalog", label: t("Test Catalog & Reagents"), icon: Beaker },
          { id: "reports", label: t("Report Workflows"), icon: FileSpreadsheet },
        ].map((tItem) => {
          const Icon = tItem.icon;
          return (
            <button
              key={tItem.id}
              onClick={() => setTab(tItem.id as any)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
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
      {/* Tab: Kanban */}
      {tab === "kanban" && (
        <div className="flex gap-6 overflow-x-auto pb-4 h-[600px] snap-x snap-mandatory">
          {[
            {
              id: "collection",
              label: t("Awaiting Collection"),
              color: "border-secondary bg-secondary/10",
            },
            { id: "analysis", label: t("Under Analysis"), color: "border-warning/30 bg-warning/5" },
            {
              id: "review",
              label: t("Pending Review (Pathologist)"),
              color: "border-primary/30 bg-primary/5",
            },
            {
              id: "published",
              label: t("Published Reports"),
              color: "border-success/30 bg-success/5",
            },
          ].map((col) => (
            <div
              key={col.id}
              className={`min-w-[300px] max-w-[350px] flex-1 rounded-2xl border ${col.color} p-4 flex flex-col snap-center`}
            >
              <h3 className="font-bold text-sm mb-4">
                {col.label}{" "}
                <span className="text-xs font-normal text-muted-foreground ml-2">
                  ({samples.filter((s) => s.status === col.id).length})
                </span>
              </h3>
              <div className="space-y-3 flex-1 overflow-y-auto pr-2">
                {samples
                  .filter((s) => s.status === col.id)
                  .map((sample) => (
                    <div
                      key={sample.id}
                      className="bg-panel border rounded-xl p-4 shadow-sm cursor-grab active:cursor-grabbing hover:border-primary/50 transition"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-mono font-bold bg-secondary/50 px-2 py-0.5 rounded text-muted-foreground">
                          {sample.id.split("-")[0]}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-muted-foreground`}
                        >
                          Normal
                        </span>
                      </div>
                      <p className="font-bold text-sm mb-1">{sample.patient_name}</p>
                      <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                        {sample.test_type}
                      </p>

                      <div className="flex justify-end gap-2 border-t pt-3 mt-3">
                        {col.id === "collection" && (
                          <button
                            onClick={() => moveSample(sample.id, "analysis")}
                            className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition"
                          >
                            {t("Start Analysis")}
                          </button>
                        )}
                        {col.id === "analysis" && (
                          <button
                            onClick={() => moveSample(sample.id, "review")}
                            className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition"
                          >
                            {t("Submit for Review")}
                          </button>
                        )}
                        {col.id === "review" && (
                          <button
                            onClick={() => moveSample(sample.id, "published")}
                            className="text-[10px] font-bold px-3 py-1.5 rounded-lg bg-success/10 text-success hover:bg-success hover:text-white transition"
                          >
                            {t("Approve & Publish")}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Tab: Catalog & Reagents */}
      {tab === "catalog" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-panel overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
              <h3 className="font-bold text-sm">{t("Available Diagnostic Tests")}</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  placeholder={t("Search tests...")}
                  className="input pl-9 h-8 text-xs w-[200px]"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-muted-foreground border-b bg-secondary/35">
                    <th className="px-4 py-3">{t("Test Name")}</th>
                    <th className="px-4 py-3">{t("Sample Type")}</th>
                    <th className="px-4 py-3">{t("Turnaround Time")}</th>
                    <th className="px-4 py-3">{t("Availability")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  <tr className="hover:bg-secondary/40">
                    <td className="px-4 py-3.5 font-bold">CBC (Complete Blood Count)</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">Blood (EDTA)</td>
                    <td className="px-4 py-3.5 text-xs">4 Hours</td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-success/20 text-success">
                        Available
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-secondary/40">
                    <td className="px-4 py-3.5 font-bold">Lipid Profile</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">Blood (Serum)</td>
                    <td className="px-4 py-3.5 text-xs">6 Hours</td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-success/20 text-success">
                        Available
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-secondary/40 bg-destructive/5">
                    <td className="px-4 py-3.5 font-bold">Dengue NS1 Antigen</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">Blood (Serum)</td>
                    <td className="px-4 py-3.5 text-xs">2 Hours</td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-destructive/20 text-destructive">
                        Limited Stock
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-secondary/40">
                    <td className="px-4 py-3.5 font-bold">HbA1c</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">Blood (EDTA)</td>
                    <td className="px-4 py-3.5 text-xs">24 Hours</td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-success/20 text-success">
                        Available
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-sm mb-4">{t("Reagent Inventory")}</h3>
              {inventory.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center border-b last:border-0 pb-3 last:pb-0"
                >
                  <div>
                    <p className="font-bold text-sm">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {item.qty} {item.unit}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${item.status === "Critical" ? "bg-destructive/20 text-destructive" : item.status === "Low" ? "bg-warning/20 text-warning-foreground" : "bg-success/20 text-success"}`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border bg-destructive/5 p-5 shadow-sm border-destructive/20">
              <h3 className="font-bold text-sm text-destructive flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4" /> {t("Low Stock Alert")}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t(
                  "Dengue NS1 Cassettes are running critically low. Only 15 kits remaining. An automated purchase indent has been drafted for DH-Store.",
                )}
              </p>
            </div>
          </div>
        </div>
      )}{" "}
      {tab === "reports" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-panel p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px] border-dashed border-2">
            <Upload className="h-12 w-12 text-primary/40 mb-4" />
            <h3 className="font-bold text-lg mb-2">{t("Upload Final Report")}</h3>
            <p className="text-xs text-muted-foreground max-w-sm mb-6">
              {t("Select an active lab sample and upload its validated PDF diagnostic report.")}
            </p>

            <div className="w-full max-w-xs mb-6">
              <select
                className="input text-xs"
                value={selectedSampleForReport}
                onChange={(e) => setSelectedSampleForReport(e.target.value)}
              >
                <option value="">— {t("Select Sample")} —</option>
                {samples
                  .filter((s) => s.status !== "published")
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.patient_name} - {s.test_type} ({s.status})
                    </option>
                  ))}
              </select>
            </div>

            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              id="report-upload"
              disabled={!selectedSampleForReport || uploading}
              onChange={handleFileUpload}
            />
            <label
              htmlFor="report-upload"
              className={`cursor-pointer rounded-xl px-6 py-3 text-sm font-bold text-white shadow-elevated transition hover:scale-105 flex items-center gap-2 ${
                !selectedSampleForReport || uploading
                  ? "bg-muted cursor-not-allowed"
                  : "gradient-brand"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> {t("Uploading...")}
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" /> {t("Browse & Upload PDF")}
                </>
              )}
            </label>
          </div>

          <div className="rounded-2xl border bg-panel p-6 shadow-sm min-h-[400px] flex flex-col">
            <h3 className="font-bold text-lg mb-4">{t("Recently Published Reports")}</h3>
            <div className="space-y-3 flex-1 overflow-y-auto">
              {samples
                .filter((s) => s.status === "published")
                .map((r: any, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center p-4 border rounded-xl hover:bg-secondary/30 transition"
                  >
                    <div>
                      <p className="font-bold text-sm">{r.patient_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {r.test_type} • <span className="font-mono">{r.id.split("-")[0]}</span>
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(r.collected_at).toLocaleDateString()}
                      </span>
                      {r.report_url ? (
                        <a
                          href={r.report_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
                        >
                          <Download className="h-3 w-3" /> {t("Download")}
                        </a>
                      ) : (
                        <button
                          onClick={() => toast.success(t("Report Downloaded"))}
                          className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"
                        >
                          <Download className="h-3 w-3" /> {t("Download")}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
      {sampleModalOpen && <AddSampleDialog onClose={() => setSampleModalOpen(false)} />}
    </div>
  );
}

function AddSampleDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [opts, setOpts] = useState<{ value: string; label: string }[]>([]);
  const [patientId, setPatientId] = useState("");
  const [testType, setTestType] = useState("");

  useEffect(() => {
    loadPatients().then(setOpts);
  }, []);

  const addSample = useMutation({
    mutationFn: async () => {
      const patient = opts.find((o) => o.value === patientId);
      if (!patient) throw new Error("Select a patient");
      if (!testType) throw new Error("Select a test type");

      const { error } = await supabase.from("lab_samples").insert({
        patient_name: patient.label,
        test_type: testType,
        status: "collection",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("Test ordered successfully"));
      qc.invalidateQueries({ queryKey: ["lab-samples"] });
      onClose();
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl bg-panel p-6 shadow-elevated">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-secondary transition"
        >
          <X className="h-5 w-5" />
        </button>
        <h3 className="mb-6 text-xl font-black">{t("Order New Lab Test")}</h3>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-muted-foreground">
              {t("Patient")}
            </label>
            <select
              className="input"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            >
              <option value="">— {t("Select Patient")} —</option>
              {opts.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-muted-foreground">
              {t("Test Type")}
            </label>
            <select
              className="input"
              value={testType}
              onChange={(e) => setTestType(e.target.value)}
            >
              <option value="">— {t("Select Test")} —</option>
              <option value="CBC (Complete Blood Count)">CBC (Complete Blood Count)</option>
              <option value="Lipid Profile">Lipid Profile</option>
              <option value="Dengue NS1 Antigen">Dengue NS1 Antigen</option>
              <option value="HbA1c">HbA1c</option>
              <option value="Thyroid Panel">Thyroid Panel</option>
            </select>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-xl border px-4 py-2 text-sm font-semibold hover:bg-secondary transition"
          >
            {t("Cancel")}
          </button>
          <button
            onClick={() => addSample.mutate()}
            disabled={addSample.isPending || !patientId || !testType}
            className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-sm inline-flex items-center gap-2 transition hover:scale-105 disabled:opacity-50"
          >
            {addSample.isPending && <Loader2 className="h-4 w-4 animate-spin" />} {t("Order Test")}
          </button>
        </div>
      </div>
    </div>
  );
}
