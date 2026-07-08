import { createFileRoute } from "@tanstack/react-router";
import {
  Plug,
  Activity,
  HeartPulse,
  FileText,
  BadgeIndianRupee,
  Building,
  Smartphone,
  Fingerprint,
  Map,
  Video,
  ShieldCheck,
  Stethoscope,
  Cable,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/integrations")({
  head: () => ({
    meta: [{ title: "System Integrations — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: IntegrationsPage,
});

function IntegrationsPage() {
  const [connections, setConnections] = useState<Record<string, boolean>>({});

  const toggleConnection = (id: string, isAvailable: boolean) => {
    if (!isAvailable) {
      toast.info(t("Coming Soon"), {
        description: t("This module is currently in development and will be available in Phase 2."),
      });
      return;
    }

    setConnections((prev) => {
      const newState = !prev[id];
      if (newState) {
        toast.success(t("Integration Connected"), {
          description: t("Secure handshake established successfully."),
        });
      } else {
        toast.error(t("Integration Disconnected"), {
          description: t("API access has been revoked."),
        });
      }
      return { ...prev, [id]: newState };
    });
  };

  const integrations = [
    {
      id: "abdm",
      name: "Ayushman Bharat (ABDM)",
      icon: ShieldCheck,
      color: "text-orange-500",
      desc: "National digital health mission compliance and ABHA ID generation.",
      available: true,
    },
    {
      id: "nhm",
      name: "National Health Mission",
      icon: Building,
      color: "text-blue-500",
      desc: "Sync district-level telemetry directly to central NHM dashboards.",
      available: true,
    },
    {
      id: "esanjeevani",
      name: "e-Sanjeevani OPD",
      icon: Stethoscope,
      color: "text-emerald-500",
      desc: "National tele-consultation service integration for rural PHCs.",
      available: false,
    },
    {
      id: "telemedicine",
      name: "Video Telemedicine",
      icon: Video,
      color: "text-indigo-500",
      desc: "In-app WebRTC video conferencing for remote diagnostics.",
      available: false,
    },
    {
      id: "outbreak",
      name: "Disease Outbreak Prediction",
      icon: Activity,
      color: "text-red-500",
      desc: "AI models to detect epidemiological anomalies in real-time.",
      available: false,
    },
    {
      id: "drug",
      name: "Drug Interaction Checker",
      icon: HeartPulse,
      color: "text-rose-500",
      desc: "Automated contraindication checks during digital prescriptions.",
      available: false,
    },
    {
      id: "ehr",
      name: "Electronic Patient History",
      icon: FileText,
      color: "text-cyan-500",
      desc: "Universal longitudinal health records across all networked facilities.",
      available: false,
    },
    {
      id: "finance",
      name: "Financial Dashboard",
      icon: BadgeIndianRupee,
      color: "text-green-500",
      desc: "Budget tracking, grant management, and procurement billing.",
      available: false,
    },
    {
      id: "iot",
      name: "IoT Medical Devices",
      icon: Cable,
      color: "text-slate-500",
      desc: "Direct data ingestion from connected BP monitors and ventilators.",
      available: false,
    },
    {
      id: "biometric",
      name: "Biometric Attendance",
      icon: Fingerprint,
      color: "text-purple-500",
      desc: "Aadhaar-enabled biometric attendance system (AEBAS) sync.",
      available: false,
    },
    {
      id: "state",
      name: "State-Level GIS",
      icon: Map,
      color: "text-teal-500",
      desc: "Macro-level mapping and resource redistribution logic.",
      available: true,
    },
    {
      id: "healthid",
      name: "Universal Health ID",
      icon: Smartphone,
      color: "text-sky-500",
      desc: "QR-code based patient identification and fast-track registration.",
      available: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gray-700 to-gray-900 text-white shadow-elevated">
            <Plug className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Cable className="h-3.5 w-3.5 text-gray-700" /> {t("Extensibility Hub")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("System Integrations")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Manage connections to national databases, medical IoT, and advanced AI services.",
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {integrations.map((integration) => {
          const Icon = integration.icon;
          const isConnected = connections[integration.id];

          return (
            <div
              key={integration.id}
              className="rounded-2xl border bg-panel p-5 shadow-sm flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <div
                  className={`h-10 w-10 rounded-xl bg-secondary/50 flex items-center justify-center ${integration.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                {!integration.available ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-secondary text-muted-foreground">
                    {t("Coming Soon")}
                  </span>
                ) : isConnected ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-success/20 text-success">
                    {t("Active")}
                  </span>
                ) : null}
              </div>

              <h3 className="font-bold text-sm mb-1">{integration.name}</h3>
              <p className="text-xs text-muted-foreground flex-1 mb-6 leading-relaxed">
                {integration.desc}
              </p>

              <button
                onClick={() => toggleConnection(integration.id, integration.available)}
                className={`w-full py-2 rounded-xl text-xs font-bold transition flex justify-center items-center gap-2 ${
                  !integration.available
                    ? "bg-secondary/50 text-muted-foreground cursor-not-allowed"
                    : isConnected
                      ? "border border-destructive/20 text-destructive hover:bg-destructive/10"
                      : "bg-primary/10 text-primary hover:bg-primary hover:text-white"
                }`}
              >
                {!integration.available ? (
                  t("Feature Flagged")
                ) : isConnected ? (
                  t("Disconnect")
                ) : (
                  <>
                    <Plug className="h-3.5 w-3.5" /> {t("Connect API")}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
