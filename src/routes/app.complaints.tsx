import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  MessageSquareWarning,
  ShieldAlert,
  Send,
  AlertTriangle,
  FileCheck2,
  BrainCircuit,
  Search,
  ScanBarcode,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/complaints")({
  head: () => ({
    meta: [{ title: "Complaint Management — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: ComplaintsPage,
});

function ComplaintsPage() {
  const [tab, setTab] = useState<"submit" | "track" | "fake">("track");

  // Submit Form State
  const [complaintText, setComplaintText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const qc = useQueryClient();
  const complaintsQuery = useQuery({
    queryKey: ["complaints"],
    queryFn: async () => {
      const { data } = await supabase
        .from("complaints")
        .select("*")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    refetchInterval: 5000,
  });

  const complaints = complaintsQuery.data ?? [];

  const createComplaint = useMutation({
    mutationFn: async ({ text, category, priority }: any) => {
      const { error } = await supabase.from("complaints").insert({
        description: text,
        subject: category,
        category: category,
        priority: priority,
        status: "open",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["complaints"] });
      toast.success(t("Complaint Submitted"), {
        description: t("AI has categorized and logged your grievance."),
      });
      setComplaintText("");
      setIsSubmitting(false);
      setTab("track");
    },
  });

  const resolveComplaint = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("complaints")
        .update({ status: "resolved" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["complaints"] });
      toast.success(t("Complaint marked as resolved"));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText.trim()) return;
    setIsSubmitting(true);

    // Simulate AI Categorization delay
    setTimeout(() => {
      let category = "General";
      let priority = "Medium";
      const lower = complaintText.toLowerCase();
      if (lower.includes("dirty") || lower.includes("clean") || lower.includes("hygiene")) {
        category = "Hygiene";
        priority = "Low";
      } else if (lower.includes("rude") || lower.includes("late") || lower.includes("behavior")) {
        category = "Staff Behavior";
        priority = "High";
      } else if (
        lower.includes("fake") ||
        lower.includes("expired") ||
        lower.includes("medicine")
      ) {
        category = "Inventory / Safety";
        priority = "Critical";
      }

      createComplaint.mutate({ text: complaintText, category, priority });
    }, 1200);
  };

  const [fakeMedForm, setFakeMedForm] = useState({ batch: "", name: "" });
  const reportFake = () => {
    toast.error(t("Counterfeit Alert Triggered"), {
      description: t("Drug Control Authority has been notified regarding this batch."),
    });
    setFakeMedForm({ batch: "", name: "" });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-elevated">
            <MessageSquareWarning className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-orange-500" /> {t("Patient Safety")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Grievance & Safety Management")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Submit complaints, track resolutions, and report counterfeit medical supplies.")}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "track", label: t("Complaint Inbox"), icon: FileCheck2 },
          { id: "submit", label: t("Submit Grievance"), icon: Send },
          { id: "fake", label: t("Fake Medicine Detection"), icon: ShieldAlert },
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
              {tItem.id === "fake" && (
                <div className="ml-1 h-2 w-2 rounded-full bg-destructive animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab: Track */}
      {tab === "track" && (
        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3 rounded-2xl border bg-panel overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
              <h3 className="font-bold text-sm">{t("Active Grievances")}</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  placeholder={t("Search by ID or Category...")}
                  className="input pl-9 h-8 text-xs w-[250px]"
                />
              </div>
            </div>

            <div className="divide-y">
              {complaints.map((c) => (
                <div key={c.id} className="p-5 hover:bg-secondary/30 transition">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-secondary/80 px-2 py-0.5 rounded">
                        {c.id.split("-")[0]}
                      </span>
                      <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <BrainCircuit className="h-3 w-3" /> {c.category}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${c.status === "resolved" ? "bg-success/20 text-success" : c.status === "investigating" ? "bg-warning/20 text-warning-foreground" : "bg-destructive/20 text-destructive"}`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium mb-3">"{c.description}"</p>
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span className="font-bold flex items-center gap-1">
                      Priority:{" "}
                      <span
                        className={
                          c.priority === "High" || c.priority === "Critical"
                            ? "text-destructive"
                            : "text-foreground"
                        }
                      >
                        {c.priority}
                      </span>
                    </span>
                    {c.status !== "resolved" && (
                      <button
                        onClick={() => resolveComplaint.mutate(c.id)}
                        className="font-bold text-primary hover:underline"
                      >
                        {t("Mark Resolved")}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-4">{t("AI Categorization Engine")}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                {t(
                  "The SmartHealth NLP engine automatically reads incoming complaints and tags them to the appropriate department for faster resolution.",
                )}
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-bold">Staff Behavior</span>
                  <span className="text-muted-foreground">45%</span>
                </div>
                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[45%]" />
                </div>

                <div className="flex justify-between text-xs mt-3">
                  <span className="font-bold">Hygiene</span>
                  <span className="text-muted-foreground">30%</span>
                </div>
                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[30%]" />
                </div>

                <div className="flex justify-between text-xs mt-3">
                  <span className="font-bold">Inventory</span>
                  <span className="text-muted-foreground">25%</span>
                </div>
                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500 w-[25%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Submit */}
      {tab === "submit" && (
        <div className="max-w-2xl mx-auto rounded-2xl border bg-panel p-6 shadow-sm">
          <h3 className="font-bold text-lg mb-2">{t("Submit a New Grievance")}</h3>
          <p className="text-sm text-muted-foreground mb-6">
            {t(
              "Describe the issue in detail. Our AI will analyze the text to route it to the correct department automatically.",
            )}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                {t("Complaint Description")}
              </div>
              <textarea
                required
                value={complaintText}
                onChange={(e) => setComplaintText(e.target.value)}
                className="input h-32 resize-none"
                placeholder={t("e.g., The OPD waiting room was incredibly dirty today...")}
              />
            </label>
            <button
              disabled={!complaintText || isSubmitting}
              type="submit"
              className="w-full h-12 rounded-xl gradient-brand text-white font-bold shadow-elevated flex items-center justify-center gap-2 disabled:opacity-50 transition"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{" "}
                  {t("AI Analyzing...")}
                </span>
              ) : (
                <>
                  <Send className="h-4 w-4" /> {t("Submit for Review")}
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Fake Medicine */}
      {tab === "fake" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-red-50/50 dark:bg-red-950/20 p-6 shadow-sm border-red-100 dark:border-red-900">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-xl bg-red-100 dark:bg-red-900/50 flex items-center justify-center text-red-600 shrink-0">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-red-600 dark:text-red-400">
                  {t("Counterfeit Drug Reporting")}
                </h3>
                <p className="text-xs text-red-800 dark:text-red-300 mt-1">
                  {t("Report suspected fake or tampered medicines immediately.")}
                </p>
              </div>
            </div>

            <div className="space-y-4 mt-6">
              <label className="block">
                <div className="text-xs font-bold text-red-800 dark:text-red-300 uppercase tracking-wider mb-1.5">
                  {t("Medicine Name")}
                </div>
                <input
                  value={fakeMedForm.name}
                  onChange={(e) => setFakeMedForm({ ...fakeMedForm, name: e.target.value })}
                  className="input border-red-200 focus:border-red-500"
                  placeholder="e.g., Amoxicillin 500mg"
                />
              </label>
              <label className="block">
                <div className="text-xs font-bold text-red-800 dark:text-red-300 uppercase tracking-wider mb-1.5 flex items-center gap-2">
                  {t("Batch Number")} <ScanBarcode className="h-3.5 w-3.5" />
                </div>
                <input
                  value={fakeMedForm.batch}
                  onChange={(e) => setFakeMedForm({ ...fakeMedForm, batch: e.target.value })}
                  className="input font-mono border-red-200 focus:border-red-500"
                  placeholder="e.g., BATCH-9932"
                />
              </label>

              <button
                onClick={reportFake}
                disabled={!fakeMedForm.name || !fakeMedForm.batch}
                className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition shadow-elevated disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <AlertTriangle className="h-4 w-4" /> {t("Alert Drug Control Authority")}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border bg-panel p-6 shadow-sm">
            <h3 className="font-bold text-sm mb-4">{t("Recent Counterfeit Alerts")}</h3>
            <div className="space-y-3">
              <div className="p-4 border rounded-xl border-red-500/30 bg-red-500/5">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-red-600">Paracetamol 500mg</span>
                  <span className="text-[10px] font-bold bg-red-500 text-white px-2 py-0.5 rounded">
                    BATCH-XYZ123
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Reported by PHC Namkum. Packaging inconsistencies observed. Pending lab
                  verification.
                </p>
              </div>
              <div className="p-4 border rounded-xl bg-secondary/30">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-foreground">Cough Syrup (Generic)</span>
                  <span className="text-[10px] font-bold bg-secondary px-2 py-0.5 rounded text-muted-foreground">
                    BATCH-4492
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Flagged for suspicious QR code. Verified as authentic by manufacturer.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
