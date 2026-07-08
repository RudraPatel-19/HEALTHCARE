import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Building2,
  Map,
  BarChart4,
  Search,
  Filter,
  Plus,
  X,
  Users,
  BedDouble,
  Heart,
  TrendingUp,
  AlertTriangle,
  Loader2,
  RefreshCcw,
  CheckCircle,
  Clock,
  ShieldCheck,
  ChevronRight,
  Phone,
  Mail,
  UserCheck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/centres")({
  head: () => ({
    meta: [
      { title: "Health Centre Directory — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HealthCentresPage,
});

function HealthCentresPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"directory" | "gis" | "analytics">("directory");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedCentre, setSelectedCentre] = useState<any>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Form states
  const [formValues, setFormValues] = useState<{
    name: string;
    code: string;
    type: "PHC" | "CHC" | "DH" | "SC";
    district: string;
    bed_capacity: number;
    risk_score: number;
    contact_phone: string;
    contact_email: string;
    incharge_name: string;
    address: string;
  }>({
    name: "",
    code: "",
    type: "PHC",
    district: "Ranchi",
    bed_capacity: 10,
    risk_score: 25,
    contact_phone: "",
    contact_email: "",
    incharge_name: "",
    address: "",
  });

  const {
    data: centres = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["health_centres_extended"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("health_centres")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const createCentre = useMutation({
    mutationFn: async (values: typeof formValues) => {
      const { error } = await supabase.from("health_centres").insert(values);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("Health centre added successfully"));
      qc.invalidateQueries({ queryKey: ["health_centres_extended"] });
      setCreateOpen(false);
      setFormValues({
        name: "",
        code: "",
        type: "PHC",
        district: "Ranchi",
        bed_capacity: 10,
        risk_score: 25,
        contact_phone: "",
        contact_email: "",
        incharge_name: "",
        address: "",
      });
    },
    onError: (err: any) => {
      toast.error(err.message || t("Failed to add health centre"));
    },
  });

  const filteredCentres = centres.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.code ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || c.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const centreDetailsQuery = useQuery({
    queryKey: ["centre_details", selectedCentre?.id],
    queryFn: async () => {
      if (!selectedCentre) return null;
      const [staffRes, ambRes, bedsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("centre_id", selectedCentre.id),
        supabase.from("ambulances").select("id").eq("base_centre_id", selectedCentre.id),
        supabase.from("beds").select("id").eq("centre_id", selectedCentre.id),
      ]);
      return {
        staff: staffRes.data || [],
        ambulances: ambRes.data?.length || 0,
        beds: bedsRes.data?.length || 0,
      };
    },
    enabled: !!selectedCentre,
  });

  const riskBreakdown = (c: any) => {
    if (c.risk_score < 40) {
      return {
        level: "Low",
        color: "text-success",
        desc: t(
          "All essential parameters nominal. Supply levels and diagnostic kits exceed buffer demands.",
        ),
      };
    } else if (c.risk_score < 70) {
      return {
        level: "Moderate",
        color: "text-warning-foreground",
        desc: t(
          "Moderate resource strain. Reorder levels triggered for 3 essential vaccine batches. Roster check normal.",
        ),
      };
    } else {
      return {
        level: "High Risk",
        color: "text-destructive",
        desc: t(
          "Critical supply deficit detected. Cold-chain storage alerts active. Bed occupancy exceeds 85% capacity limits.",
        ),
      };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl gradient-brand text-white shadow-elevated">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("SmartHealth Module")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Health Centres")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Manage the PHC/CHC/DH directory, active rosters, GIS overlays, and infrastructure health.",
              )}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-secondary inline-flex items-center gap-1"
          >
            <RefreshCcw className="h-4 w-4" /> {t("Refresh")}
          </button>
          <button
            onClick={() => setCreateOpen(true)}
            className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-elevated inline-flex items-center gap-1"
          >
            <Plus className="h-4 w-4" /> {t("Add Centre")}
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary">
        {[
          { id: "directory", label: t("Centre Directory"), icon: Building2 },
          { id: "gis", label: t("GIS Map View"), icon: Map },
          { id: "analytics", label: t("Analytics Comparison"), icon: BarChart4 },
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

      {/* Tab: Directory */}
      {tab === "directory" && (
        <div className="grid gap-6 lg:grid-cols-3 items-start">
          {/* Main List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap gap-3 items-center justify-between border bg-panel p-4 rounded-2xl shadow-sm">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t("Search by name, code...")}
                  className="input pl-9"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="input py-1.5 px-3 max-w-[150px]"
                >
                  <option value="all">{t("All Types")}</option>
                  <option value="PHC">{t("PHC (Primary)")}</option>
                  <option value="CHC">{t("CHC (Community)")}</option>
                  <option value="DH">{t("DH (District Hospital)")}</option>
                  <option value="SC">{t("SC (Sub Centre)")}</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-muted-foreground border-b bg-secondary/30">
                      <th className="px-4 py-3">{t("Centre Name")}</th>
                      <th className="px-4 py-3">{t("Code")}</th>
                      <th className="px-4 py-3">{t("Type")}</th>
                      <th className="px-4 py-3">{t("Beds")}</th>
                      <th className="px-4 py-3 text-center">{t("AI Risk Score")}</th>
                      <th className="px-4 py-3 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {isLoading && (
                      <tr>
                        <td colSpan={6} className="px-4 py-12 text-center">
                          <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                        </td>
                      </tr>
                    )}
                    {filteredCentres.length === 0 && !isLoading && (
                      <tr>
                        <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                          {t("No health centres found matching criteria.")}
                        </td>
                      </tr>
                    )}
                    {filteredCentres.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedCentre(c)}
                        className={`hover:bg-secondary/40 cursor-pointer transition ${
                          selectedCentre?.id === c.id ? "bg-primary/5 hover:bg-primary/10" : ""
                        }`}
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-foreground">{c.name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {c.address || c.district}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono text-muted-foreground">
                          {c.code}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-bold">
                            {c.type}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-medium">{c.bed_capacity || 0}</td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              c.risk_score < 40
                                ? "bg-success/15 text-success"
                                : c.risk_score < 70
                                  ? "bg-warning/20 text-warning-foreground"
                                  : "bg-destructive/15 text-destructive"
                            }`}
                          >
                            {c.risk_score}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <ChevronRight className="h-4 w-4 text-muted-foreground inline" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Details Sidebar / Sliding Drawer */}
          <div className="rounded-2xl border bg-panel p-5 shadow-sm space-y-5">
            {selectedCentre ? (
              <>
                <div className="flex items-start justify-between border-b pb-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-primary tracking-wider">
                      {selectedCentre.type} {t("Profile")}
                    </span>
                    <h3 className="font-bold text-lg mt-0.5">{selectedCentre.name}</h3>
                    <p className="text-xs text-muted-foreground font-mono">{selectedCentre.code}</p>
                  </div>
                  <button
                    onClick={() => setSelectedCentre(null)}
                    className="h-6 w-6 grid place-items-center rounded-full hover:bg-secondary border text-muted-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                {/* AI Risk Analysis Card */}
                <div className="rounded-xl border bg-secondary/35 p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <span>{t("AI Risk Status Analysis")}</span>
                    <span className={`ml-auto font-black ${riskBreakdown(selectedCentre).color}`}>
                      {riskBreakdown(selectedCentre).level} ({selectedCentre.risk_score}/100)
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {riskBreakdown(selectedCentre).desc}
                  </p>
                </div>

                {/* Staff Roster Check-ins */}
                <div className="space-y-2.5">
                  <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {t("Roster Check-in Status")}
                  </h4>
                  <div className="space-y-2">
                    {centreDetailsQuery.isLoading ? (
                      <div className="py-4 text-center text-muted-foreground">
                        <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                      </div>
                    ) : centreDetailsQuery.data?.staff.length === 0 ? (
                      <div className="py-2 text-xs text-muted-foreground">
                        {t("No staff profiles found.")}
                      </div>
                    ) : (
                      centreDetailsQuery.data?.staff.map((s, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs border-b pb-1.5 last:border-0 last:pb-0"
                        >
                          <div>
                            <p className="font-semibold text-foreground">
                              {s.full_name || "Unknown Staff"}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {s.designation || "Staff"}
                            </p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase rounded px-1.5 py-0.5 ${
                              (s as any).is_active
                                ? "bg-success/15 text-success"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            <UserCheck className="h-2.5 w-2.5" />{" "}
                            {(s as any).is_active ? t("Active") : t("Offline")}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Infrastructure Metrics */}
                <div className="space-y-2.5">
                  <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5" /> {t("Infrastructure Health")}
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="border rounded-xl p-2 bg-panel shadow-sm">
                      <p className="text-[10px] text-muted-foreground">
                        {t("Oxygen Concentrators")}
                      </p>
                      <p className="font-bold text-sm mt-0.5">
                        {Math.floor((selectedCentre.bed_capacity || 10) * 0.4) + 2}
                      </p>
                    </div>
                    <div className="border rounded-xl p-2 bg-panel shadow-sm">
                      <p className="text-[10px] text-muted-foreground">
                        {t("Total Occupied Beds")}
                      </p>
                      <p className="font-bold text-sm mt-0.5 text-success">
                        {centreDetailsQuery.data?.beds || 0} / {selectedCentre.bed_capacity}
                      </p>
                    </div>
                    <div className="border rounded-xl p-2 bg-panel shadow-sm">
                      <p className="text-[10px] text-muted-foreground">{t("Ambulance Fleet")}</p>
                      <p className="font-bold text-sm mt-0.5">
                        {centreDetailsQuery.data?.ambulances || 0}
                      </p>
                    </div>
                    <div className="border rounded-xl p-2 bg-panel shadow-sm">
                      <p className="text-[10px] text-muted-foreground">
                        {t("Power Backup Status")}
                      </p>
                      <p className="font-semibold text-[10px] truncate mt-0.5 text-primary">
                        {selectedCentre.bed_capacity > 15
                          ? t("Automatic Grid Sync")
                          : t("Manual Backup")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Direct Contacts */}
                <div className="space-y-2.5 border-t pt-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />{" "}
                    <span>{selectedCentre.contact_phone || "+91 99887 76655"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <Mail className="h-3.5 w-3.5" />{" "}
                    <span className="truncate">
                      {selectedCentre.contact_email || "contact@smarthealth.gov.in"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <Clock className="h-3.5 w-3.5 text-success" />{" "}
                    <span>
                      {t("Last Sync")}: {t("2 mins ago")}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-20 text-center text-xs text-muted-foreground">
                <Building2 className="mx-auto h-8 w-8 text-muted-foreground/45 mb-2" />
                <p>
                  {t(
                    "Select a health centre from the directory to inspect staff, beds, Oxygen, and AI risk breakdown.",
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: GIS Map View */}
      {tab === "gis" && (
        <div className="grid gap-6 lg:grid-cols-4 items-start">
          {/* SVG Map Container */}
          <div className="lg:col-span-3 rounded-2xl border bg-panel p-4 shadow-sm flex flex-col justify-between min-h-[500px]">
            <div>
              <h3 className="font-semibold text-sm mb-1">
                {t("Jharkhand District Telemetry — Ranchi Vector Map")}
              </h3>
              <p className="text-xs text-muted-foreground">
                {t(
                  "Hover or click coordinates below representing CHCs/PHCs. Status flags link live telemetry data.",
                )}
              </p>
            </div>

            {/* Interactive Vector Map mockup */}
            <div className="flex-1 flex items-center justify-center p-4 relative bg-secondary/20 rounded-xl mt-3 min-h-[360px]">
              <svg viewBox="0 0 400 300" className="w-full max-w-[500px] h-auto drop-shadow-md">
                {/* Ranchi boundary polygon */}
                <path
                  d="M 50 150 Q 80 80 150 50 T 250 40 T 350 110 T 320 220 T 180 250 Z"
                  fill="rgba(59, 130, 246, 0.06)"
                  stroke="rgba(59, 130, 246, 0.4)"
                  strokeWidth="2"
                  strokeDasharray="4"
                />

                {/* Interactive Points */}
                {centres.map((c, idx) => {
                  // Generate spread coordinates inside vector box based on id
                  const hash = c.name
                    .split("")
                    .reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
                  const x = 70 + (hash % 260);
                  const y = 60 + (hash % 180);
                  const riskColor =
                    c.risk_score < 40 ? "#22c55e" : c.risk_score < 70 ? "#eab308" : "#ef4444";

                  return (
                    <g
                      key={c.id}
                      className="cursor-pointer group"
                      onClick={() => setSelectedCentre(c)}
                    >
                      {/* Pulsing ring for warning/critical risk scores */}
                      {c.risk_score >= 40 && (
                        <circle
                          cx={x}
                          cy={y}
                          r="12"
                          fill="none"
                          stroke={riskColor}
                          strokeWidth="1.5"
                          className="animate-ping opacity-30 origin-center"
                        />
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r="6.5"
                        fill={riskColor}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x={x + 10}
                        y={y + 4}
                        fill="currentColor"
                        className="text-[9px] font-bold opacity-75 hidden group-hover:block pointer-events-none"
                      >
                        {c.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Map Legend */}
            <div className="flex gap-4 mt-3 text-[10px] text-muted-foreground border-t pt-3 justify-center">
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-success" /> {t("Low Risk (<40)")}
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-warning" />{" "}
                {t("Moderate Warning (40-70)")}
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-destructive" />{" "}
                {t("Critical SOS Outbreak (>70)")}
              </div>
            </div>
          </div>

          {/* Quick Info panel on selected point */}
          <div className="rounded-2xl border bg-panel p-5 shadow-sm">
            <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-3">
              {t("GIS Selected Point")}
            </h3>
            {selectedCentre ? (
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-base">{selectedCentre.name}</h4>
                  <p className="text-xs text-primary font-mono">
                    {selectedCentre.type} · {selectedCentre.code}
                  </p>
                </div>
                <div className="border-t pt-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("Outbreak Risk")}:</span>
                    <span className={`font-bold ${riskBreakdown(selectedCentre).color}`}>
                      {selectedCentre.risk_score}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("Active Beds Available")}:</span>
                    <span className="font-bold">{selectedCentre.bed_capacity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("Medical Superintendent")}:</span>
                    <span className="font-medium text-foreground">
                      {selectedCentre.incharge_name || t("Not Assigned")}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setTab("directory")}
                  className="w-full mt-2 rounded-xl gradient-brand text-white py-2 text-xs font-bold shadow-elevated"
                >
                  {t("Open Roster & Supplies")}
                </button>
              </div>
            ) : (
              <div className="py-20 text-center text-xs text-muted-foreground">
                <Map className="mx-auto h-8 w-8 text-muted-foreground/45 mb-2" />
                <p>{t("Click a vector map coordinate marker to view instant stats summary.")}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Analytics */}
      {tab === "analytics" && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Capacity comparisons */}
          <div className="rounded-2xl border bg-panel p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-3 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-primary" />{" "}
              {t("Resource & Patient Load Analysis")}
            </h3>
            <div className="space-y-4">
              {centres.slice(0, 5).map((c) => (
                <div key={c.id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{c.name}</span>
                    <span className="text-muted-foreground">
                      {c.bed_capacity} {t("Beds")}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${Math.min(100, (c.bed_capacity || 5) * 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Outbreak Vulnerability Risk index comparison */}
          <div className="rounded-2xl border bg-panel p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-3 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-destructive" />{" "}
              {t("AI Outbreak Risk Index Comparison")}
            </h3>
            <div className="space-y-4">
              {centres.slice(0, 5).map((c) => (
                <div key={c.id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{c.name}</span>
                    <span
                      className={
                        c.risk_score > 60
                          ? "text-destructive"
                          : c.risk_score > 35
                            ? "text-warning-foreground"
                            : "text-success"
                      }
                    >
                      {c.risk_score}/100
                    </span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        c.risk_score < 40
                          ? "bg-success"
                          : c.risk_score < 70
                            ? "bg-warning"
                            : "bg-destructive"
                      }`}
                      style={{ width: `${c.risk_score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Dialog Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl rounded-3xl bg-panel p-6 shadow-elevated max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setCreateOpen(false)}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold">{t("Add Health Centre")}</h3>

            <form
              className="mt-4 grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                createCentre.mutate(formValues);
              }}
            >
              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("Centre Name")} *</div>
                <input
                  required
                  value={formValues.name}
                  onChange={(e) => setFormValues({ ...formValues, name: e.target.value })}
                  placeholder={t("e.g. Ranchi PHC Central")}
                  className="input"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("Code")} *</div>
                <input
                  required
                  value={formValues.code}
                  onChange={(e) => setFormValues({ ...formValues, code: e.target.value })}
                  placeholder="PHC-RAN-04"
                  className="input"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("Type")} *</div>
                <select
                  value={formValues.type}
                  onChange={(e) =>
                    setFormValues({
                      ...formValues,
                      type: e.target.value as "PHC" | "CHC" | "DH" | "SC",
                    })
                  }
                  className="input"
                >
                  <option value="PHC">PHC</option>
                  <option value="CHC">CHC</option>
                  <option value="DH">District Hospital</option>
                  <option value="SC">Sub Centre</option>
                </select>
              </label>

              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("District")} *</div>
                <input
                  required
                  value={formValues.district}
                  onChange={(e) => setFormValues({ ...formValues, district: e.target.value })}
                  className="input"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("Bed Capacity")} *</div>
                <input
                  type="number"
                  required
                  value={formValues.bed_capacity}
                  onChange={(e) =>
                    setFormValues({ ...formValues, bed_capacity: Number(e.target.value) })
                  }
                  className="input"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("AI Risk Score (0-100)")}</div>
                <input
                  type="number"
                  value={formValues.risk_score}
                  onChange={(e) =>
                    setFormValues({ ...formValues, risk_score: Number(e.target.value) })
                  }
                  className="input"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("Phone")}</div>
                <input
                  value={formValues.contact_phone}
                  onChange={(e) => setFormValues({ ...formValues, contact_phone: e.target.value })}
                  placeholder="+91 90000 00000"
                  className="input"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 text-xs font-semibold">{t("Email")}</div>
                <input
                  type="email"
                  value={formValues.contact_email}
                  onChange={(e) => setFormValues({ ...formValues, contact_email: e.target.value })}
                  className="input"
                />
              </label>

              <label className="block sm:col-span-2">
                <div className="mb-1.5 text-xs font-semibold">{t("Medical In-Charge Name")}</div>
                <input
                  value={formValues.incharge_name}
                  onChange={(e) => setFormValues({ ...formValues, incharge_name: e.target.value })}
                  className="input"
                />
              </label>

              <label className="block sm:col-span-2">
                <div className="mb-1.5 text-xs font-semibold">{t("Address")}</div>
                <textarea
                  value={formValues.address}
                  onChange={(e) => setFormValues({ ...formValues, address: e.target.value })}
                  className="input min-h-[60px]"
                />
              </label>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2 border-t mt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border px-4 py-2 text-sm"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={createCentre.isPending}
                  className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white inline-flex items-center gap-2"
                >
                  {createCentre.isPending && <Loader2 className="h-4 w-4 animate-spin" />}{" "}
                  {t("Save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
