import { createFileRoute } from "@tanstack/react-router";
import {
  PieChart as LucidePieChart,
  TrendingUp,
  Activity,
  BrainCircuit,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { lazy, Suspense } from "react";

const AnalyticsCharts = lazy(() => import("@/components/analytics-charts"));

export const Route = createFileRoute("/app/analytics")({
  head: () => ({
    meta: [{ title: "Analytics Dashboard — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  // Simulated Data
  const monthlyData = [
    { name: "Jan", patients: 4000, revenue: 2400 },
    { name: "Feb", patients: 3000, revenue: 1398 },
    { name: "Mar", patients: 2000, revenue: 9800 },
    { name: "Apr", patients: 2780, revenue: 3908 },
    { name: "May", patients: 1890, revenue: 4800 },
    { name: "Jun", patients: 2390, revenue: 3800 },
    { name: "Jul", patients: 3490, revenue: 4300 },
  ];

  const diseaseDistribution = [
    { name: "Viral Fever", value: 400 },
    { name: "Dengue", value: 300 },
    { name: "Malaria", value: 300 },
    { name: "Typhoid", value: 200 },
  ];
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

  const predictiveData = [
    { day: "Mon", actual: 120, predicted: 125 },
    { day: "Tue", actual: 132, predicted: 135 },
    { day: "Wed", actual: 101, predicted: 110 },
    { day: "Thu", actual: 143, predicted: 140 },
    { day: "Fri", actual: 190, predicted: 185 },
    { day: "Sat", actual: null, predicted: 210 },
    { day: "Sun", actual: null, predicted: 230 },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-elevated">
            <LucidePieChart className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-indigo-500" /> {t("Business Intelligence")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Analytics Dashboard")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("High-level system metrics, trend analysis, and AI predictions.")}
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Total Patients Treated", value: "124,592", trend: "+12.5%", positive: true },
          { title: "Average Wait Time", value: "24m", trend: "-5.2%", positive: true },
          { title: "Medicine Stockouts", value: "14", trend: "+2.1%", positive: false },
          { title: "Bed Occupancy Rate", value: "88%", trend: "+1.4%", positive: true },
        ].map((kpi, i) => (
          <div key={i} className="rounded-2xl border bg-panel p-5 shadow-sm">
            <p className="text-xs font-bold text-muted-foreground uppercase">{kpi.title}</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-3xl font-black">{kpi.value}</span>
              <span
                className={`flex items-center text-xs font-bold ${kpi.positive ? "text-success" : "text-destructive"}`}
              >
                {kpi.positive ? (
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 mr-0.5" />
                )}
                {kpi.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Lazy Loaded Charts Area */}
      <Suspense
        fallback={
          <div className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border bg-panel p-5 shadow-sm h-[400px] animate-pulse flex flex-col justify-between"
              >
                <div className="h-4 w-1/3 bg-secondary rounded" />
                <div className="h-64 w-full bg-secondary/50 rounded-lg mt-4" />
              </div>
            ))}
          </div>
        }
      >
        <AnalyticsCharts
          monthlyData={monthlyData}
          predictiveData={predictiveData}
          diseaseDistribution={diseaseDistribution}
          COLORS={COLORS}
        />
      </Suspense>
    </div>
  );
}
