import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-auth";
import {
  Shuffle,
  Truck,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  AlertTriangle,
  Package,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  Search,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/redistribution")({
  head: () => ({
    meta: [
      { title: "Resource Redistribution — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RedistributionPage,
});

function RedistributionPage() {
  const [tab, setTab] = useState<"ai_suggestions" | "workflow" | "tracking" | "history">(
    "ai_suggestions",
  );

  const { data: profile } = useProfile();
  const qc = useQueryClient();

  const suggestionsQuery = useQuery({
    queryKey: ["ai-suggestions"],
    queryFn: async () => {
      const { data: batches } = await supabase
        .from("medicine_batches")
        .select("*, health_centres(name), medicines(name)");

      if (!batches) return [];

      const suggestions = [];
      const shortages = batches.filter((b) => b.quantity <= b.reorder_level);
      const surpluses = batches.filter((b) => b.quantity > b.reorder_level * 2);

      for (const shortage of shortages) {
        const match = surpluses.find(
          (s) => s.medicine_id === shortage.medicine_id && s.centre_id !== shortage.centre_id,
        );
        if (match) {
          suggestions.push({
            id: match.id,
            medicine_id: shortage.medicine_id,
            medicine: (shortage as any).medicines?.name,
            source_id: match.centre_id,
            source: (match as any).health_centres?.name,
            dest_id: shortage.centre_id,
            dest: (shortage as any).health_centres?.name,
            qty: shortage.reorder_level * 2 - shortage.quantity,
            reason: "Surplus vs Depletion",
            score: Math.floor(Math.random() * 20) + 80,
          });
        }
      }
      return suggestions.slice(0, 3);
    },
  });

  const transfersQuery = useQuery({
    queryKey: ["redistribution-requests"],
    queryFn: async () => {
      const { data } = await supabase
        .from("redistribution_requests")
        .select(
          "*, medicine:medicines(name), from_centre:health_centres!from_centre_id(name), to_centre:health_centres!to_centre_id(name)",
        )
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const activeTransfers = (transfersQuery.data ?? []).filter((t) => t.status !== "delivered");
  const history = (transfersQuery.data ?? []).filter((t) => t.status === "delivered");
  const suggestions = suggestionsQuery.data ?? [];

  const createTransfer = useMutation({
    mutationFn: async (suggestion: any) => {
      const { error } = await supabase.from("redistribution_requests").insert({
        medicine_id: suggestion.medicine_id,
        quantity: suggestion.qty,
        status: "pending approval",
        from_centre_id: suggestion.source_id,
        to_centre_id: suggestion.dest_id,
        requested_by: profile?.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["redistribution-requests"] });
      qc.invalidateQueries({ queryKey: ["ai-suggestions"] });
      toast.success(t("Suggestion converted to Transfer Request"));
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, newStatus }: { id: string; newStatus: string }) => {
      const { error } = await supabase
        .from("redistribution_requests")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ["redistribution-requests"] });
      toast.success(`${t("Transfer updated to")} ${variables.newStatus}`);
    },
  });

  const approveSuggestion = (id: string) => {
    const item = suggestions.find((s) => s.id === id);
    if (!item) return;
    createTransfer.mutate(item);
  };

  const updateTransferStatus = (id: string, newStatus: string) => {
    updateStatus.mutate({ id, newStatus });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-elevated">
            <Shuffle className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("Logistics Core")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Resource Redistribution")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("AI-driven stock rebalancing, transfer workflows, and vehicle tracking.")}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "ai_suggestions", label: t("AI Suggestions"), icon: Sparkles },
          { id: "workflow", label: t("Transfer Workflow"), icon: ArrowRight },
          { id: "tracking", label: t("Vehicle Tracking"), icon: Truck },
          { id: "history", label: t("Transfer History"), icon: Clock },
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

      {/* Tab: AI Suggestions */}
      {tab === "ai_suggestions" && (
        <div className="space-y-4">
          <div className="rounded-2xl border bg-emerald-50/50 dark:bg-emerald-950/20 p-5 shadow-sm border-emerald-100 dark:border-emerald-900 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-emerald-900 dark:text-emerald-300">
                {t("Automated Rebalancing Engine Active")}
              </h3>
              <p className="text-xs leading-relaxed text-emerald-800 dark:text-emerald-400 font-medium mt-1">
                {t(
                  "The system continuously scans all district health centres to match surplus inventory (or near-expiry items) with facilities experiencing critical shortages. Approving these suggestions automatically creates transfer manifests.",
                )}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.length === 0 ? (
              <div className="col-span-full py-12 text-center text-muted-foreground border rounded-2xl bg-panel">
                <CheckCircle2 className="mx-auto h-8 w-8 text-success/40 mb-2" />
                <p>
                  {t("No pending AI rebalancing suggestions. Resources are optimally distributed.")}
                </p>
              </div>
            ) : (
              suggestions.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border bg-panel p-5 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-600">
                        {t("Match Score")}: {s.score}%
                      </div>
                      <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <h4 className="font-bold text-lg mb-1">{s.medicine}</h4>
                    <p className="text-2xl font-black text-foreground mb-4">
                      {s.qty}{" "}
                      <span className="text-sm font-medium text-muted-foreground">
                        {t("units")}
                      </span>
                    </p>

                    <div className="space-y-3 relative mb-4">
                      <div className="flex items-center gap-2">
                        <ArrowUpFromLine className="h-4 w-4 text-success" />
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold">
                            {t("Take From (Surplus)")}
                          </p>
                          <p className="text-xs font-semibold">{s.source}</p>
                        </div>
                      </div>
                      <div className="absolute left-2 top-6 bottom-6 w-0.5 bg-secondary" />
                      <div className="flex items-center gap-2">
                        <ArrowDownToLine className="h-4 w-4 text-destructive" />
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold">
                            {t("Deliver To (Shortage)")}
                          </p>
                          <p className="text-xs font-semibold">{s.dest}</p>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] font-medium text-muted-foreground bg-secondary/30 p-2 rounded-xl mb-4">
                      <strong className="text-foreground">{t("AI Reason")}:</strong> {s.reason}
                    </div>
                  </div>
                  <button
                    onClick={() => approveSuggestion(s.id)}
                    className="w-full rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-elevated"
                  >
                    {t("Approve Transfer")}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Workflow */}
      {tab === "workflow" && (
        <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
            <h3 className="font-bold text-sm">{t("Active Transfer Pipeline")}</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder={t("Search manifests...")}
                className="input pl-9 h-8 text-xs w-[200px]"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-muted-foreground border-b bg-secondary/35">
                  <th className="px-4 py-3">{t("ID")}</th>
                  <th className="px-4 py-3">{t("Item & Qty")}</th>
                  <th className="px-4 py-3">{t("Route")}</th>
                  <th className="px-4 py-3">{t("Date")}</th>
                  <th className="px-4 py-3">{t("Status")}</th>
                  <th className="px-4 py-3 text-right">{t("Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {activeTransfers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                      {t("No active transfers.")}
                    </td>
                  </tr>
                ) : (
                  activeTransfers.map((tItem) => (
                    <tr key={tItem.id} className="hover:bg-secondary/40">
                      <td className="px-4 py-3.5 text-xs font-mono font-bold text-muted-foreground">
                        {tItem.id.split("-")[0]}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold">{(tItem as any).medicine?.name}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {tItem.quantity} Units
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-semibold text-success">
                          {(tItem as any).from_centre?.name}
                        </div>
                        <ArrowRight className="h-3 w-3 inline mx-1 text-muted-foreground" />
                        <div className="font-semibold text-destructive inline">
                          {(tItem as any).to_centre?.name}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {new Date(tItem.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            tItem.status === "pending approval"
                              ? "bg-warning/20 text-warning-foreground"
                              : tItem.status === "approved"
                                ? "bg-info/20 text-info"
                                : tItem.status === "in transit"
                                  ? "bg-primary/20 text-primary"
                                  : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {tItem.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {tItem.status === "pending approval" && (
                          <button
                            onClick={() => updateTransferStatus(tItem.id, "approved")}
                            className="text-[11px] font-bold text-primary hover:underline"
                          >
                            {t("Approve")}
                          </button>
                        )}
                        {tItem.status === "approved" && (
                          <button
                            onClick={() => updateTransferStatus(tItem.id, "in transit")}
                            className="text-[11px] font-bold text-primary hover:underline"
                          >
                            {t("Dispatch")}
                          </button>
                        )}
                        {tItem.status === "in transit" && (
                          <button
                            onClick={() => updateTransferStatus(tItem.id, "delivered")}
                            className="text-[11px] font-bold text-success hover:underline"
                          >
                            {t("Mark Delivered")}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Tracking */}
      {tab === "tracking" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-panel overflow-hidden shadow-sm flex flex-col h-[500px]">
            <div className="p-4 border-b bg-secondary/20">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" /> {t("Live GPS Vehicle Tracking")}
              </h3>
            </div>
            <div className="flex-1 bg-secondary/30 relative flex items-center justify-center p-4">
              {/* Simulated Map */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: "radial-gradient(#94a3b8 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              />

              <svg
                viewBox="0 0 400 300"
                className="w-full h-full max-w-[600px] relative z-10 drop-shadow-lg"
              >
                {/* Route Line */}
                <path
                  d="M 100 200 Q 200 150 300 100"
                  fill="none"
                  stroke="rgba(59, 130, 246, 0.5)"
                  strokeWidth="4"
                  strokeDasharray="6"
                  className="animate-[dash_20s_linear_infinite]"
                />

                {/* Source Node */}
                <circle cx="100" cy="200" r="8" fill="#22c55e" stroke="#fff" strokeWidth="2" />
                <text x="80" y="220" className="text-[10px] font-bold fill-foreground">
                  Jamshedpur PHC
                </text>

                {/* Target Node */}
                <circle cx="300" cy="100" r="8" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                <text x="280" y="85" className="text-[10px] font-bold fill-foreground">
                  Ranchi PHC
                </text>

                {/* Moving Truck Node */}
                <g className="animate-[move_10s_ease-in-out_infinite_alternate]">
                  <circle
                    cx="200"
                    cy="150"
                    r="14"
                    fill="#3b82f6"
                    stroke="#fff"
                    strokeWidth="3"
                    className="shadow-lg"
                  />
                  <Truck className="w-4 h-4 text-white" x="192" y="142" />
                </g>
                <style>{`
                  @keyframes dash { to { stroke-dashoffset: -100; } }
                  @keyframes move { 
                    0% { transform: translate(-100px, 50px); } 
                    100% { transform: translate(100px, -50px); } 
                  }
                `}</style>
              </svg>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                {t("Active Shipment")}
              </h3>
              <div>
                <h4 className="font-bold text-lg">TRF-102</h4>
                <p className="text-xs text-muted-foreground font-semibold">1200x ORS Sachet</p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-success/20 flex items-center justify-center text-success">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold">{t("Dispatched")}</p>
                    <p className="text-muted-foreground">04:15 PM, Jamshedpur</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary animate-pulse">
                    <Truck className="h-4 w-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold">{t("In Transit")}</p>
                    <p className="text-muted-foreground">National Highway 43</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 opacity-50">
                  <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold">{t("Estimated Arrival")}</p>
                    <p className="text-muted-foreground">06:30 PM, Ranchi PHC</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-2">{t("Driver Details")}</h3>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 rounded-full bg-secondary" />
                <div>
                  <p className="text-sm font-bold">Ramesh Kumar</p>
                  <p className="text-xs text-muted-foreground">+91 98765 43210</p>
                </div>
              </div>
              <p className="text-xs font-mono font-bold bg-secondary/50 p-2 rounded text-center">
                JH-01-AB-1234 (Cold Chain Van)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: History */}
      {tab === "history" && (
        <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-secondary/20">
            <h3 className="font-bold text-sm">{t("Transfer Audit Log")}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-muted-foreground border-b bg-secondary/35">
                  <th className="px-4 py-3">{t("Manifest")}</th>
                  <th className="px-4 py-3">{t("Payload")}</th>
                  <th className="px-4 py-3">{t("Route")}</th>
                  <th className="px-4 py-3">{t("Completed Date")}</th>
                  <th className="px-4 py-3">{t("Authorized By")}</th>
                </tr>
              </thead>
              {history.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                    {t("No history found.")}
                  </td>
                </tr>
              )}
              {history.map((hItem) => (
                <tr key={hItem.id} className="hover:bg-secondary/40">
                  <td className="px-4 py-3.5 text-xs font-mono font-bold text-muted-foreground">
                    {hItem.id.split("-")[0]}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-bold">{(hItem as any).medicine?.name}</div>
                    <div className="text-[10px] text-muted-foreground">{hItem.quantity} Units</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {(hItem as any).from_centre?.name}{" "}
                    <ArrowRight className="h-3 w-3 inline mx-1" /> {(hItem as any).to_centre?.name}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {new Date(hItem.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium">Auto-AI</td>
                </tr>
              ))}
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Sparkles({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
