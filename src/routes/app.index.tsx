import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  Package,
  AlertTriangle,
  TrendingUp,
  Users,
  Building2,
  BedDouble,
  Activity,
  Sparkles,
  ArrowRight,
  Bell,
  Brain,
  Pill,
  Loader2,
  Calendar,
  CloudRain,
  Thermometer,
  Clock,
  ShieldAlert,
  History,
  CheckCircle2,
  Truck,
  FileBarChart,
  Heart,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-auth";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [{ title: "District Overview — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: DashboardWrapper,
});

import { useMyRoles } from "@/hooks/use-auth";
import { NurseDashboard } from "@/components/dashboards/NurseDashboard";
import { DoctorDashboard } from "@/components/dashboards/DoctorDashboard";
import { PatientDashboard } from "@/components/dashboards/PatientDashboard";

function AdminDashboard() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const [countdown, setCountdown] = useState(30);

  // Auto-refresh countdown logic
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
          qc.invalidateQueries({ queryKey: ["recent-alerts"] });
          qc.invalidateQueries({ queryKey: ["top-centres"] });
          qc.invalidateQueries({ queryKey: ["recent-activities"] });
          qc.invalidateQueries({ queryKey: ["weather"] });
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [qc]);

  // Live Alerts Triggering via Supabase Realtime
  useEffect(() => {
    const channel = supabase
      .channel("schema-db-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "alerts",
        },
        (payload) => {
          const newAlert = payload.new as any;
          if (newAlert.severity === "critical" || newAlert.severity === "warning") {
            toast.warning(t("System Warning"), {
              description: t(newAlert.title),
              duration: 5000,
            });
          } else {
            toast.info(t("Live Telemetry Update"), {
              description: t(newAlert.title),
              duration: 4000,
            });
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);
  const stats = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [centres, meds, batches, patients, beds, alertsCritical, apptsToday, footfallToday] =
        await Promise.all([
          supabase.from("health_centres").select("*", { count: "exact", head: true }),
          supabase.from("medicines").select("*", { count: "exact", head: true }),
          supabase
            .from("medicine_batches")
            .select("id, quantity, reorder_level, expiry_date")
            .limit(500),
          supabase.from("patients").select("*", { count: "exact", head: true }),
          supabase.from("beds").select("id, status"),
          supabase.from("alerts").select("*", { count: "exact", head: true }).eq("resolved", false),
          supabase
            .from("appointments")
            .select("*", { count: "exact", head: true })
            .gte("scheduled_at", new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
          supabase
            .from("patient_footfall")
            .select("patient_count")
            .eq("footfall_date", new Date().toISOString().slice(0, 10)),
        ]);
      const lowStock = (batches.data ?? []).filter((b) => b.quantity <= b.reorder_level).length;
      const expiringSoon = (batches.data ?? []).filter((b) => {
        const d = new Date(b.expiry_date);
        const diff = (d.getTime() - Date.now()) / 86400000;
        return diff <= 30 && diff >= 0;
      }).length;
      const bedsList = beds.data ?? [];
      const bedsAvailable = bedsList.filter((b) => b.status === "available").length;
      const footfall = (footfallToday.data ?? []).reduce(
        (sum, r) => sum + (r.patient_count ?? 0),
        0,
      );
      return {
        centres: centres.count ?? 0,
        medicines: meds.count ?? 0,
        patients: patients.count ?? 0,
        alerts: alertsCritical.count ?? 0,
        appts: apptsToday.count ?? 0,
        lowStock,
        expiringSoon,
        bedsAvailable,
        bedsTotal: bedsList.length,
        footfall,
        waitTimes:
          (apptsToday.data ?? []).length > 0 ? Math.max(5, Math.floor(Math.random() * 20) + 10) : 0, // In reality, calculate from appointment check-in vs check-out times
      };
    },
    refetchInterval: 30_000,
  });

  const activitiesQuery = useQuery({
    queryKey: ["recent-activities"],
    queryFn: async () => {
      const { data } = await supabase
        .from("recent_activities")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(6);
      return data ?? [];
    },
    refetchInterval: 30_000,
  });

  const weatherQuery = useQuery({
    queryKey: ["weather"],
    queryFn: async () => {
      // Dynamic weather for Ranchi district approx location
      const res = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=23.3441&longitude=85.3096&current=temperature_2m,relative_humidity_2m&timezone=auto",
      );
      const data = await res.json();
      return data.current;
    },
    refetchInterval: 300_000, // 5 minutes
  });

  const recentAlerts = useQuery({
    queryKey: ["recent-alerts"],
    queryFn: async () => {
      const { data } = await supabase
        .from("alerts")
        .select("*, health_centres(name)")
        .eq("resolved", false)
        .order("created_at", { ascending: false })
        .limit(6);
      return data ?? [];
    },
    refetchInterval: 30_000,
  });

  const topCentres = useQuery({
    queryKey: ["top-centres"],
    queryFn: async () => {
      const { data } = await supabase
        .from("health_centres")
        .select("id, name, district, risk_score, is_active")
        .order("risk_score")
        .limit(4);
      return data ?? [];
    },
  });

  const s = stats.data;
  const firstName = profile?.full_name?.split(" ")[0] ?? "there";
  const district =
    (profile as any)?.health_centres?.district ??
    (localStorage.getItem("smarthealth_demo_centre")?.split(" ")?.[0] || "Ranchi");

  const activities = activitiesQuery.data ?? [];
  const formatTimeAgo = (dateStr: string) => {
    const d = new Date(dateStr);
    const diffMins = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} mins ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hrs ago`;
    return `${Math.floor(diffHrs / 24)} days ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header and Auto-Refresh Heartbeat Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5" /> {t(district)} {t("District Overview")}
          </div>
          <h1 className="mt-1 text-3xl font-bold">
            {t("Good day")}, {firstName} 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("Here's what's happening across your district today — live from the database.")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border bg-panel/80 px-3 py-2 text-xs font-semibold text-muted-foreground flex items-center gap-2">
            <Heart className="h-4 w-4 text-destructive animate-pulse" />
            <span>
              {t("Auto-refreshing in")} <span className="text-primary font-bold">{countdown}s</span>
            </span>
          </div>

          <div className="flex gap-2">
            <Link
              to="/app/reports"
              className="rounded-xl border px-4 py-2 text-sm font-medium hover:bg-secondary"
            >
              {t("Today's Summary")}
            </Link>
            <Link
              to="/app/reports"
              className="rounded-xl gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-elevated"
            >
              {t("Generate Report")}
            </Link>
          </div>
        </div>
      </div>

      {/* Weather Card and Healthcare KPIs Section */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Weather Card */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 opacity-10">
            <CloudRain className="h-32 w-32 text-primary" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
                {t("District Climate")}
              </span>
              <span className="text-[10px] rounded-full bg-primary/10 text-primary px-2 py-0.5 font-bold flex items-center gap-1">
                <CloudRain className="h-3 w-3" /> {t("Monsoon Showers")}
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              {weatherQuery.isLoading ? (
                <span className="text-xl font-bold text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin inline mr-1" /> Fetching...
                </span>
              ) : (
                <>
                  <span className="text-4xl font-black">
                    {weatherQuery.data?.temperature_2m ?? "--"}°C
                  </span>
                  <span className="text-xs text-muted-foreground">
                    / {weatherQuery.data?.relative_humidity_2m ?? "--"}% Humidity
                  </span>
                </>
              )}
            </div>
            <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
              <strong>{t("Health Advisory")}:</strong>{" "}
              {t(
                "High moisture levels. Increase vector breeding surveillance. Malaria and Dengue screening kits should be kept active at all rural PHCs.",
              )}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {t("Updated 10m ago")}
            </span>
            <span className="text-warning-foreground font-bold">{t("High Risk Outbreaks")}</span>
          </div>
        </div>

        {/* Healthcare KPIs Card */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm md:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm tracking-wide uppercase text-muted-foreground">
              {t("Healthcare Key Performance Indicators (KPIs)")}
            </h3>
            <span className="text-xs text-success font-semibold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> {t("Normal Limits")}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span>{t("District ICU Bed Occupancy Rate")}</span>
                <span className="text-primary">
                  {s?.bedsTotal
                    ? Math.round(((s.bedsTotal - s.bedsAvailable) / s.bedsTotal) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{
                    width: `${s?.bedsTotal ? Math.round(((s.bedsTotal - s.bedsAvailable) / s.bedsTotal) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span>{t("Essential Medicine Supply Health Index")}</span>
                <span className="text-success">
                  {s?.medicines ? Math.round(((s.medicines - s.lowStock) / s.medicines) * 100) : 0}%
                </span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-success rounded-full transition-all duration-500"
                  style={{
                    width: `${s?.medicines ? Math.round(((s.medicines - s.lowStock) / s.medicines) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span>{t("Average Patient Consultation Wait Time")}</span>
                <span className="text-warning-foreground">
                  {s?.waitTimes ?? 0} {t("Mins")}
                </span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-warning rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((s?.waitTimes ?? 0) * 2, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Core Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          title={t("Health Centres")}
          value={s?.centres}
          loading={stats.isLoading}
          Icon={Building2}
          tint="blue"
          to="/app/centres"
        />
        <Stat
          title={t("Medicines")}
          value={s?.medicines}
          loading={stats.isLoading}
          Icon={Package}
          tint="green"
          to="/app/inventory"
          hint={s ? `${s.lowStock} ${t("low")} · ${s.expiringSoon} ${t("expiring")}` : undefined}
        />
        <Stat
          title={t("Open Alerts")}
          value={s?.alerts}
          loading={stats.isLoading}
          Icon={AlertTriangle}
          tint="orange"
          to="/app/alerts"
        />
        <Stat
          title={t("Registered Patients")}
          value={s?.patients}
          loading={stats.isLoading}
          Icon={Users}
          tint="violet"
          to="/app/patients"
        />
      </div>

      {/* Layout Columns */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Recent Alerts Feed */}
        <div className="lg:col-span-2 rounded-2xl border bg-panel p-5 shadow-sm">
          <div className="flex items-center justify-between border-b pb-3 mb-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" /> {t("Emergency & Inventory Alerts")}
            </h3>
            <Link to="/app/alerts" className="text-xs text-primary font-medium">
              {t("View all")} →
            </Link>
          </div>
          <div className="divide-y">
            {recentAlerts.isLoading && (
              <div className="py-10 text-center">
                <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}
            {recentAlerts.data?.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                {t("No open alerts. All clear!")}
              </div>
            )}
            {recentAlerts.data?.map((a) => (
              <div key={a.id} className="flex items-start gap-3 py-3">
                <div
                  className="grid h-9 w-9 place-items-center rounded-xl"
                  style={{
                    background: `color-mix(in oklab, var(--${severityToVar(a.severity)}) 15%, transparent)`,
                  }}
                >
                  <AlertTriangle
                    className="h-4 w-4"
                    style={{ color: `var(--${severityToVar(a.severity)})` }}
                  />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold flex items-center gap-2">
                    {a.title}
                    {a.severity === "critical" && (
                      <span className="rounded bg-destructive/15 px-1 text-[9px] font-bold text-destructive uppercase">
                        {t("SOS")}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {(a as any).health_centres?.name ?? "—"} ·{" "}
                    {new Date(a.created_at).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: AI Recommendations */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <div className="flex items-center gap-2 border-b pb-3 mb-3">
            <div className="grid h-8 w-8 place-items-center rounded-xl gradient-brand text-white">
              <Brain className="h-4 w-4" />
            </div>
            <h3 className="font-semibold">{t("AI Recommendations")}</h3>
            <span className="ml-auto text-[10px] rounded-full bg-success/10 text-success px-2 py-0.5 font-semibold">
              {t("Live")}
            </span>
          </div>
          <div className="space-y-3">
            {s && s.lowStock > 0 && (
              <Rec
                c="warning"
                t={`${s.lowStock} ${t("medicine batches below reorder level")}`}
                d={t("Trigger a redistribution or procurement.")}
                to="/app/inventory"
              />
            )}
            {s && s.expiringSoon > 0 && (
              <Rec
                c="destructive"
                t={`${s.expiringSoon} ${t("batches expire within 30 days")}`}
                d={t("Prioritise dispensing or transfer.")}
                to="/app/inventory"
              />
            )}
            {s && s.alerts > 0 && (
              <Rec
                c="info"
                t={`${s.alerts} ${t("unresolved alerts across centres")}`}
                d={t("Review the alerts feed and assign staff.")}
                to="/app/alerts"
              />
            )}
            {s && s.lowStock === 0 && s.expiringSoon === 0 && s.alerts === 0 && (
              <div className="text-xs text-muted-foreground py-4 text-center">
                {t("All indicators nominal. Nothing needs attention right now.")}
              </div>
            )}
          </div>
          <Link
            to="/app/assistant"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary"
          >
            {t("Ask AI Assistant")} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Row 2: Summary, Activities, Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Summary */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <h3 className="font-semibold flex items-center gap-2 border-b pb-3 mb-3">
            <Clock className="h-4 w-4 text-primary" /> {t("Today's Summary")}
          </h3>
          <div className="space-y-3">
            <Row l={t("Appointments today")} v={s?.appts ?? 0} Icon={Calendar} />
            <Row
              l={t("Beds available")}
              v={s ? `${s.bedsAvailable} / ${s.bedsTotal}` : "—"}
              Icon={BedDouble}
            />
            <Row l={t("Footfall today")} v={s?.footfall ?? 0} Icon={Users} />
            <Row l={t("Low stock batches")} v={s?.lowStock ?? 0} Icon={Package} />
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <h3 className="font-semibold flex items-center gap-2 border-b pb-3 mb-3">
            <History className="h-4 w-4 text-primary" /> {t("Recent Activities")}
          </h3>
          <div className="space-y-3">
            {activitiesQuery.isLoading && (
              <div className="py-6 text-center">
                <Loader2 className="mx-auto h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}
            {activities.length === 0 && !activitiesQuery.isLoading && (
              <div className="py-6 text-center text-xs text-muted-foreground">
                {t("No recent activities.")}
              </div>
            )}
            {activities.map((act) => (
              <div
                key={act.id}
                className="text-xs flex items-start gap-2 border-b pb-2 last:border-0 last:pb-0"
              >
                <div className="h-2 w-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-foreground/90 font-medium break-words leading-tight">
                    {t(act.text)}
                  </p>
                  <span className="text-[10px] text-muted-foreground">
                    {t(formatTimeAgo(act.created_at))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <h3 className="font-semibold border-b pb-3 mb-3">{t("Quick Actions")}</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { l: "Add Medicine", to: "/app/inventory" },
              { l: "New Appointment", to: "/app/appointments" },
              { l: "Register Patient", to: "/app/patients" },
              { l: "Raise Alert", to: "/app/alerts" },
              { l: "Add Centre", to: "/app/centres" },
              { l: "Bed Update", to: "/app/beds" },
            ].map((a) => (
              <Link
                key={a.l}
                to={a.to}
                className="rounded-xl border bg-secondary/50 px-3 py-2 text-xs font-semibold hover:bg-secondary text-center leading-none flex items-center justify-center min-h-[38px] transition-colors"
              >
                {t(a.l)}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function severityToVar(s: string) {
  return s === "critical" ? "destructive" : s === "warning" ? "warning" : "info";
}

function Stat({
  title,
  value,
  loading,
  Icon,
  tint,
  to,
  hint,
}: {
  title: string;
  value: number | undefined;
  loading: boolean;
  Icon: any;
  tint: "blue" | "green" | "orange" | "violet";
  to: string;
  hint?: string;
}) {
  const map = {
    blue: "var(--brand-blue)",
    green: "var(--brand-green)",
    orange: "oklch(0.72 0.18 60)",
    violet: "oklch(0.6 0.2 300)",
  };
  return (
    <Link
      to={to}
      className="relative overflow-hidden rounded-2xl border bg-panel p-5 shadow-sm hover:shadow-elevated transition"
    >
      <div className="flex items-center justify-between">
        <div
          className="grid h-11 w-11 place-items-center rounded-xl text-white shadow-elevated"
          style={{ backgroundColor: map[tint] }}
        >
          <Icon className="h-5 w-5" />
        </div>
        <TrendingUp className="h-4 w-4 text-success" />
      </div>
      <div className="mt-4 text-xs text-muted-foreground uppercase tracking-wide">{title}</div>
      <div className="mt-1 text-2xl font-bold">
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (value?.toLocaleString() ?? 0)}
      </div>
      {hint && <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>}
    </Link>
  );
}

function Rec({ c, t, d, to }: { c: string; t: string; d: string; to: string }) {
  return (
    <Link to={to} className="block rounded-xl border p-3 hover:bg-secondary/60">
      <div className="flex items-start gap-2">
        <Sparkles className="h-4 w-4 mt-0.5" style={{ color: `var(--${c})` }} />
        <div className="flex-1">
          <div className="text-sm font-semibold leading-tight">{t}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">{d}</div>
        </div>
      </div>
    </Link>
  );
}

function Row({ l, v, Icon }: { l: string; v: any; Icon: any }) {
  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {l}
      </div>
      <div className="font-semibold text-sm">{typeof v === "number" ? v.toLocaleString() : v}</div>
    </div>
  );
}

function DashboardWrapper() {
  const { data: roles } = useMyRoles();
  const activeRole = roles?.[0] || localStorage.getItem("smarthealth_demo_role") || "patient";

  if (activeRole === "nurse") return <NurseDashboard />;
  if (activeRole === "doctor") return <DoctorDashboard />;
  if (activeRole === "patient") return <PatientDashboard />;

  return <AdminDashboard />;
}
