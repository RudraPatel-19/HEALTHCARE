import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  Server,
  HardDrive,
  Cpu,
  AlertTriangle,
  Database,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Wifi,
} from "lucide-react";
import { t } from "@/lib/i18n";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

export const Route = createFileRoute("/app/monitoring")({
  head: () => ({
    meta: [{ title: "SRE Monitoring — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: MonitoringPage,
});

function MonitoringPage() {
  // Simulated APM Data
  const cpuData = [
    { time: "10:00", value: 45 },
    { time: "10:05", value: 48 },
    { time: "10:10", value: 65 },
    { time: "10:15", value: 85 }, // Spike
    { time: "10:20", value: 42 },
    { time: "10:25", value: 38 },
    { time: "10:30", value: 40 },
  ];

  const errorData = [
    { time: "10:00", errors: 2 },
    { time: "10:05", errors: 1 },
    { time: "10:10", errors: 4 },
    { time: "10:15", errors: 45 }, // Outage
    { time: "10:20", errors: 5 },
    { time: "10:25", errors: 0 },
    { time: "10:30", errors: 1 },
  ];

  const alerts = [
    {
      id: 1,
      time: "10:15 AM",
      type: "critical",
      msg: "API Gateway Timeout (504)",
      service: "Auth Service",
    },
    {
      id: 2,
      time: "09:42 AM",
      type: "warning",
      msg: "High Memory Usage (>85%)",
      service: "Database Cluster",
    },
    {
      id: 3,
      time: "08:15 AM",
      type: "info",
      msg: "Automated Backup Completed",
      service: "Postgres RDS",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-elevated">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Server className="h-3.5 w-3.5 text-slate-700" /> {t("Site Reliability Engineering")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("System Monitoring")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Live operational telemetry, infrastructure health, and incident alerts.")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border bg-success/10 px-3 py-1.5 text-sm font-semibold text-success">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
            </span>
            {t("All Systems Operational")}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Global Uptime (30d)",
            value: "99.98%",
            trend: "+0.01%",
            positive: true,
            icon: Clock,
          },
          { title: "Average Latency", value: "124ms", trend: "-12ms", positive: true, icon: Wifi },
          { title: "Database Load", value: "42%", trend: "+5%", positive: false, icon: Database },
          {
            title: "Error Rate (5xx)",
            value: "0.04%",
            trend: "-0.01%",
            positive: true,
            icon: AlertTriangle,
          },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="rounded-2xl border bg-panel p-5 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <p className="text-xs font-bold text-muted-foreground uppercase">{kpi.title}</p>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="mt-2 flex items-end justify-between">
                <span className="text-3xl font-black">{kpi.value}</span>
                <span
                  className={`flex items-center text-xs font-bold ${kpi.positive ? "text-success" : "text-destructive"}`}
                >
                  {kpi.positive ? (
                    <ArrowDownRight className="h-3 w-3 mr-0.5" />
                  ) : (
                    <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  )}
                  {kpi.trend}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* CPU Usage Chart */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <h3 className="font-bold text-sm mb-6 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-primary" /> {t("Cluster CPU Utilization")}
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cpuData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="currentColor"
                  className="opacity-10"
                />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  className="text-xs text-muted-foreground"
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  className="text-xs text-muted-foreground"
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorCpu)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Error Rate Chart */}
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <h3 className="font-bold text-sm mb-6 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" /> {t("HTTP 5xx Error Spikes")}
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={errorData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="currentColor"
                  className="opacity-10"
                />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  className="text-xs text-muted-foreground"
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  className="text-xs text-muted-foreground"
                />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Bar dataKey="errors" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Infrastructure Nodes & Alerts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border bg-panel p-5 shadow-sm">
          <h3 className="font-bold text-sm mb-4">{t("Recent Incident Alerts")}</h3>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-4 p-3 rounded-xl border bg-background/50"
              >
                <div
                  className={`mt-0.5 rounded-full p-1.5 ${
                    alert.type === "critical"
                      ? "bg-destructive/10 text-destructive"
                      : alert.type === "warning"
                        ? "bg-orange-500/10 text-orange-500"
                        : "bg-blue-500/10 text-blue-500"
                  }`}
                >
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <p className="text-sm font-bold">{alert.msg}</p>
                    <span className="text-xs text-muted-foreground">{alert.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Affected Service:{" "}
                    <span className="font-medium text-foreground">{alert.service}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <h3 className="font-bold text-sm mb-4">{t("Storage & Disks")}</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium text-muted-foreground flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5" /> Postgres Primary
                </span>
                <span className="font-bold">240GB / 500GB</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[48%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium text-muted-foreground flex items-center gap-1.5">
                  <HardDrive className="h-3.5 w-3.5" /> Supabase Storage
                </span>
                <span className="font-bold">1.2TB / 2.0TB</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-[60%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium text-muted-foreground flex items-center gap-1.5">
                  <HardDrive className="h-3.5 w-3.5" /> Backup Archive
                </span>
                <span className="font-bold">4.5TB / 10TB</span>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[45%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
