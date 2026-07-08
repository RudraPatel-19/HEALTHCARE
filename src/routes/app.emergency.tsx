import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Siren,
  AlertOctagon,
  Clock,
  MapPin,
  Ambulance,
  PhoneCall,
  Activity,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/emergency")({
  head: () => ({
    meta: [{ title: "Emergency Dispatch — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: EmergencyPage,
});

function EmergencyPage() {
  const [tab, setTab] = useState<"dispatch" | "tracking" | "history">("dispatch");

  const qc = useQueryClient();

  const emergenciesQuery = useQuery({
    queryKey: ["emergencies"],
    queryFn: async () => {
      const { data } = await supabase
        .from("emergencies")
        .select("*, health_centres(name)")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    refetchInterval: 3000,
  });

  const activeEmergencies = (emergenciesQuery.data ?? []).filter((e) => e.status !== "Resolved");
  const history = (emergenciesQuery.data ?? []).filter((e) => e.status === "Resolved");

  const [sosActive, setSosActive] = useState(false);

  const triggerSOS = async () => {
    setSosActive(true);
    toast.error(t("CODE RED EMERGENCY TRIGGERED"), {
      description: t("Dispatching nearest Advanced Life Support (ALS) Ambulance."),
    });
    await supabase.from("emergencies").insert({
      title: "Critical Facility Alert",
      description: "Emergency SOS Triggered",
      severity: "Code Red",
      status: "Dispatching",
    });
    qc.invalidateQueries({ queryKey: ["emergencies"] });
    setSosActive(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-700 text-white shadow-[0_0_20px_rgba(225,29,72,0.4)] animate-pulse">
            <Siren className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-red-500" /> {t("Critical Response")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Emergency Dispatch")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Coordinate ambulance fleets, trigger facility-wide SOS, and manage mass-casualty events.",
              )}
            </p>
          </div>
        </div>

        <button
          onClick={triggerSOS}
          disabled={sosActive}
          className={`rounded-2xl h-12 px-6 font-black uppercase tracking-wider shadow-elevated transition flex items-center gap-2 ${sosActive ? "bg-secondary text-muted-foreground cursor-not-allowed" : "bg-red-600 text-white hover:bg-red-700 hover:scale-105"}`}
        >
          <AlertOctagon className="h-5 w-5" /> {sosActive ? t("Dispatching...") : t("Trigger SOS")}
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "dispatch", label: t("Active Dispatch Queue"), icon: Siren },
          { id: "tracking", label: t("Live Fleet Radar"), icon: MapPin },
          { id: "history", label: t("Incident History"), icon: Clock },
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

      {/* Tab: Dispatch */}
      {tab === "dispatch" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            {activeEmergencies.map((em) => (
              <div
                key={em.id}
                className="rounded-2xl border bg-panel p-5 shadow-sm hover:border-red-500/30 transition flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="flex gap-4">
                  <div
                    className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${em.severity === "Code Red" ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"}`}
                  >
                    <Siren className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono font-bold text-muted-foreground">
                        {em.id.split("-")[0]}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${em.severity === "Code Red" ? "bg-red-500 text-white animate-pulse" : "bg-amber-500 text-white"}`}
                      >
                        {em.severity}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg mb-1">{em.title}</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />{" "}
                      {(em as any).health_centres?.name || em.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end justify-between border-t sm:border-t-0 sm:border-l pt-3 sm:pt-0 sm:pl-4">
                  <div className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {new Date(em.created_at).toLocaleTimeString()}
                  </div>
                  <div className="mt-3 sm:mt-0 flex items-center gap-2">
                    <span className="text-[11px] font-bold px-2 py-1 rounded bg-secondary uppercase">
                      {em.status}
                    </span>
                    <button className="h-8 w-8 rounded bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition">
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-4">{t("Emergency Triage Protocols")}</h3>
              <div className="space-y-3">
                <div className="flex gap-3 items-center">
                  <div className="w-3 h-3 rounded-full bg-red-600 animate-pulse" />
                  <div className="text-xs font-semibold">
                    Code Red{" "}
                    <span className="font-normal text-muted-foreground ml-1">
                      (Life Threatening)
                    </span>
                  </div>
                </div>
                <div className="flex gap-3 items-center">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="text-xs font-semibold">
                    Code Yellow{" "}
                    <span className="font-normal text-muted-foreground ml-1">(Urgent)</span>
                  </div>
                </div>
                <div className="flex gap-3 items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <div className="text-xs font-semibold">
                    Code Blue{" "}
                    <span className="font-normal text-muted-foreground ml-1">
                      (Cardiac Arrest / Medical)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border bg-red-50/50 dark:bg-red-950/20 p-5 shadow-sm border-red-100 dark:border-red-900">
              <h3 className="font-bold text-sm flex items-center gap-2 text-red-600 dark:text-red-400 mb-2">
                <PhoneCall className="h-4 w-4" /> {t("Direct Dispatch Line")}
              </h3>
              <p className="text-xs text-red-800 dark:text-red-300 font-medium leading-relaxed">
                {t(
                  "If the AI-automated dispatch fails, immediately contact the State Emergency Operations Center at",
                )}{" "}
                <strong>108</strong> {t("or use the radio fallback.")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Tracking */}
      {tab === "tracking" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-panel overflow-hidden shadow-sm flex flex-col h-[500px]">
            <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> {t("Live Fleet Radar")}
              </h3>
              <span className="text-[10px] uppercase font-bold text-red-500 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" /> EM-2044 Active
                Tracking
              </span>
            </div>
            <div className="flex-1 bg-[#1a202c] relative flex items-center justify-center p-4 overflow-hidden">
              {/* Radar Sweeper */}
              <div className="absolute inset-0 border-4 border-green-500/20 rounded-full w-[800px] h-[800px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="absolute w-1/2 h-1/2 right-0 bottom-1/2 bg-gradient-to-tr from-green-500/40 to-transparent origin-bottom-left animate-[spin_4s_linear_infinite]" />
              </div>

              {/* Grid Lines */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: "radial-gradient(rgba(34, 197, 94, 0.4) 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              />

              <svg viewBox="0 0 400 300" className="w-full h-full max-w-[600px] relative z-10">
                {/* Route */}
                <path
                  d="M 50 250 Q 200 200 350 50"
                  fill="none"
                  stroke="rgba(239, 68, 68, 0.5)"
                  strokeWidth="4"
                  strokeDasharray="8"
                  className="animate-[dash_10s_linear_infinite]"
                />

                {/* Incident Node */}
                <circle cx="350" cy="50" r="10" fill="#ef4444" className="animate-pulse" />
                <circle
                  cx="350"
                  cy="50"
                  r="25"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2"
                  className="animate-ping"
                />
                <text x="320" y="30" className="text-[10px] font-bold fill-white">
                  NH-33 Incident
                </text>

                {/* Hospital Node */}
                <circle cx="50" cy="250" r="10" fill="#3b82f6" />
                <text x="20" y="275" className="text-[10px] font-bold fill-white">
                  Ranchi DH
                </text>

                {/* Moving Ambulance */}
                <g className="animate-[moveAmb_5s_ease-out_infinite_alternate]">
                  <circle cx="200" cy="150" r="14" fill="#fff" />
                  <Ambulance className="w-4 h-4 text-red-600" x="192" y="142" />
                </g>
                <style>{`
                  @keyframes dash { to { stroke-dashoffset: -100; } }
                  @keyframes moveAmb { 
                    0% { transform: translate(-150px, 100px); } 
                    100% { transform: translate(150px, -100px); } 
                  }
                `}</style>
              </svg>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                {t("Asset Details")}
              </h3>
              <div>
                <h4 className="font-bold text-lg">ALS-Van 04</h4>
                <p className="text-xs text-muted-foreground font-semibold">
                  JH-01-XX-9999 (Advanced Life Support)
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-success/20 flex items-center justify-center text-success">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold">{t("Paramedic Onboard")}</p>
                    <p className="text-muted-foreground">Arjun Singh</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 animate-pulse">
                    <Siren className="h-4 w-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold">{t("ETA to Scene")}</p>
                    <p className="text-muted-foreground">4 Minutes (High Traffic Bypass)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: History */}
      {tab === "history" && (
        <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-secondary/20">
            <h3 className="font-bold text-sm">{t("Emergency Response Log")}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-muted-foreground border-b bg-secondary/35">
                  <th className="px-4 py-3">{t("Incident ID")}</th>
                  <th className="px-4 py-3">{t("Classification")}</th>
                  <th className="px-4 py-3">{t("Location")}</th>
                  <th className="px-4 py-3">{t("Resolution Time")}</th>
                  <th className="px-4 py-3">{t("Status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {history.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                      {t("No history found.")}
                    </td>
                  </tr>
                )}
                {history.map((hItem, idx) => (
                  <tr key={idx} className="hover:bg-secondary/40">
                    <td className="px-4 py-3.5 text-xs font-mono font-bold text-muted-foreground">
                      {hItem.id.split("-")[0]}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold">{hItem.title}</div>
                      <div className="text-[10px] text-muted-foreground">{hItem.severity}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {(hItem as any).health_centres?.name || hItem.description}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {new Date(hItem.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-success/20 text-success">
                        {hItem.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
