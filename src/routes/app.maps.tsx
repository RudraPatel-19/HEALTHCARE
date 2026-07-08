import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Map,
  Layers,
  Ambulance,
  Building2,
  AlertTriangle,
  Users,
  LocateFixed,
  Navigation,
} from "lucide-react";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/app/maps")({
  head: () => ({
    meta: [
      { title: "Geographical Information System — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MapsPage,
});

function MapsPage() {
  const [layers, setLayers] = useState({
    phc: true,
    chc: true,
    ambulances: true,
    risk: false,
    density: false,
  });

  const centresQuery = useQuery({
    queryKey: ["map-centres"],
    queryFn: async () => {
      const { data } = await supabase.from("health_centres").select("*");
      return data ?? [];
    },
  });

  const ambulancesQuery = useQuery({
    queryKey: ["ambulances"],
    queryFn: async () => {
      const { data } = await supabase.from("ambulances").select("*");
      return (
        data?.map((a) => ({
          id: a.id,
          // Map actual coordinates to 0-100 SVG space, or use fallback
          x: a.longitude ? a.longitude % 100 : Math.floor(Math.random() * 80) + 10,
          y: a.latitude ? a.latitude % 100 : Math.floor(Math.random() * 80) + 10,
          active: a.status === "in_transit" || a.status === "on_mission",
        })) ?? []
      );
    },
    refetchInterval: 5000,
  });

  const phcs = (centresQuery.data ?? []).filter((c) => c.type === "PHC" || c.type === "SC");
  const chcs = (centresQuery.data ?? []).filter((c) => c.type === "CHC" || c.type === "DH");

  const [ambPos, setAmbPos] = useState<any[]>([]);

  useEffect(() => {
    if (ambulancesQuery.data) {
      setAmbPos(ambulancesQuery.data);
    }
  }, [ambulancesQuery.data]);

  useEffect(() => {
    // Animate active ambulances slightly to simulate movement
    const interval = setInterval(() => {
      setAmbPos((prev) =>
        prev.map((a) =>
          a.active
            ? { ...a, x: a.x + (Math.random() * 2 - 1), y: a.y + (Math.random() * 2 - 1) }
            : a,
        ),
      );
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-elevated">
            <Map className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <LocateFixed className="h-3.5 w-3.5 text-emerald-500" /> {t("Spatial Analytics")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("GIS & Resource Mapping")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Monitor real-time geographical distribution of health centers, risks, and mobile units.",
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Map Layers Control */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border bg-panel p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" /> {t("Map Layers")}
            </h3>

            <div className="space-y-4">
              <label className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <span className="text-sm font-bold">{t("PHCs")}</span>
                </div>
                <input
                  type="checkbox"
                  className="toggle"
                  checked={layers.phc}
                  onChange={() => toggleLayer("phc")}
                />
              </label>

              <label className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded bg-indigo-500" />
                  <span className="text-sm font-bold">{t("CHCs")}</span>
                </div>
                <input
                  type="checkbox"
                  className="toggle"
                  checked={layers.chc}
                  onChange={() => toggleLayer("chc")}
                />
              </label>

              <label className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ambulance className="h-4 w-4 text-destructive" />
                  <span className="text-sm font-bold">{t("Live Ambulances")}</span>
                </div>
                <input
                  type="checkbox"
                  className="toggle"
                  checked={layers.ambulances}
                  onChange={() => toggleLayer("ambulances")}
                />
              </label>

              <div className="h-px bg-border my-2" />

              <label className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                  <span className="text-sm font-bold">{t("Risk Heatmap")}</span>
                </div>
                <input
                  type="checkbox"
                  className="toggle"
                  checked={layers.risk}
                  onChange={() => toggleLayer("risk")}
                />
              </label>

              <label className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-bold">{t("Population Density")}</span>
                </div>
                <input
                  type="checkbox"
                  className="toggle"
                  checked={layers.density}
                  onChange={() => toggleLayer("density")}
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border bg-panel p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-4">{t("Live Telemetry")}</h3>
            <div className="space-y-3">
              <div className="p-3 bg-secondary/30 rounded-xl">
                <p className="text-xs font-bold text-muted-foreground uppercase">
                  {t("Active Fleet")}
                </p>
                <p className="text-xl font-black mt-1">
                  {ambPos.filter((a) => a.active).length}{" "}
                  <span className="text-sm font-medium text-muted-foreground">
                    / {ambPos.length || 0} Units
                  </span>
                </p>
              </div>
              <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-600 dark:text-orange-400">
                <p className="text-xs font-bold uppercase">{t("Highest Risk Zone")}</p>
                <p className="font-bold text-sm mt-1">Sector 4, Bokaro</p>
                <p className="text-[10px] mt-0.5">Dengue Outbreak Probability: 84%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Map Area */}
        <div className="lg:col-span-3 rounded-2xl border bg-panel shadow-sm overflow-hidden relative min-h-[600px] flex items-center justify-center bg-blue-50/50 dark:bg-slate-900/50">
          {/* Simulated SVG Map */}
          <div className="relative w-full max-w-2xl aspect-video rounded-3xl border-4 border-secondary/50 bg-white dark:bg-black shadow-2xl overflow-hidden">
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0"
            >
              {/* Background Grid */}
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path
                    d="M 10 0 L 0 0 0 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.5"
                    className="text-border opacity-50"
                  />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />

              {/* Risk Heatmap Layer */}
              {layers.risk && (
                <>
                  <circle cx="20" cy="30" r="15" fill="red" opacity="0.2" filter="blur(4px)" />
                  <circle cx="75" cy="60" r="25" fill="orange" opacity="0.2" filter="blur(6px)" />
                </>
              )}

              {/* Density Layer */}
              {layers.density && (
                <>
                  <rect x="10" y="10" width="40" height="40" fill="blue" opacity="0.1" />
                  <rect x="60" y="50" width="30" height="40" fill="blue" opacity="0.15" />
                </>
              )}

              {/* PHCs */}
              {layers.phc &&
                phcs.map((phc, i) => (
                  <circle
                    key={phc.id}
                    cx={phc.longitude ? phc.longitude % 100 : 10 + ((i * 15) % 80)}
                    cy={phc.latitude ? phc.latitude % 100 : 20 + ((i * 10) % 80)}
                    r="1.5"
                    className="fill-primary"
                  />
                ))}

              {/* CHCs */}
              {layers.chc &&
                chcs.map((chc, i) => (
                  <rect
                    key={chc.id}
                    x={chc.longitude ? chc.longitude % 100 : 40 + ((i * 25) % 80)}
                    y={chc.latitude ? chc.latitude % 100 : 50 + ((i * 20) % 80)}
                    width="4"
                    height="4"
                    className="fill-indigo-500"
                  />
                ))}
            </svg>

            {/* Live Ambulances (HTML overlaid on SVG for icon support) */}
            {layers.ambulances &&
              ambPos.map((amb) => (
                <div
                  key={amb.id}
                  className="absolute transition-all duration-[2000ms] ease-linear"
                  style={{
                    left: `${amb.x}%`,
                    top: `${amb.y}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div className="relative">
                    {amb.active && (
                      <div className="absolute inset-0 bg-destructive/30 rounded-full animate-ping scale-150" />
                    )}
                    <div
                      className={`p-1 rounded-full shadow-lg ${amb.active ? "bg-destructive text-white" : "bg-secondary text-muted-foreground"}`}
                    >
                      <Navigation className="h-3 w-3" />
                    </div>
                  </div>
                </div>
              ))}

            {/* Map UI Controls Overlay */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-2">
              <button className="h-8 w-8 rounded-lg bg-panel shadow-elevated flex items-center justify-center hover:bg-secondary">
                <span className="font-bold">+</span>
              </button>
              <button className="h-8 w-8 rounded-lg bg-panel shadow-elevated flex items-center justify-center hover:bg-secondary">
                <span className="font-bold">-</span>
              </button>
            </div>
            <div className="absolute top-4 left-4">
              <div className="px-3 py-1.5 rounded-xl bg-panel/80 backdrop-blur shadow-sm text-[10px] font-bold uppercase tracking-wider">
                {t("Live Simulator Map")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
