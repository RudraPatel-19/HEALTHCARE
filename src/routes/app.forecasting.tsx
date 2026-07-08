import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Brain,
  TrendingUp,
  Activity,
  Users,
  AlertTriangle,
  Lightbulb,
  FileText,
  Calendar,
  CloudLightning,
  ChevronRight,
  Download,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from "recharts";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/forecasting")({
  head: () => ({
    meta: [
      { title: "AI Forecasting & Analytics — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForecastingPage,
});

function ForecastingPage() {
  const [tab, setTab] = useState<"demand" | "disease" | "footfall">("demand");
  const [epidemicMultiplier, setEpidemicMultiplier] = useState(1.0);

  // Mock Data Sets
  const footfallData = [
    { month: "Jan", baseline: 120, predicted: 125, temp: 15 },
    { month: "Feb", baseline: 140, predicted: 142, temp: 19 },
    { month: "Mar", baseline: 160, predicted: 175, temp: 26 },
    { month: "Apr", baseline: 210, predicted: 240, temp: 32 },
    { month: "May", baseline: 280, predicted: 310, temp: 38 },
    { month: "Jun", baseline: 350, predicted: 390, temp: 36 },
    { month: "Jul", baseline: 420, predicted: 480, temp: 31 }, // Monsoon
    { month: "Aug", baseline: 410, predicted: 495, temp: 30 },
  ].map((d) => ({
    ...d,
    predicted: Math.round(d.predicted * epidemicMultiplier),
  }));

  const diseaseTrendsData = [
    { week: "Week 1", malaria: 12, dengue: 4, typhoid: 8, cholera: 0 },
    { week: "Week 2", malaria: 15, dengue: 6, typhoid: 10, cholera: 1 },
    { week: "Week 3", malaria: 28, dengue: 15, typhoid: 12, cholera: 2 },
    { week: "Week 4", malaria: 45, dengue: 28, typhoid: 18, cholera: 5 },
    { week: "Week 5", malaria: 62, dengue: 40, typhoid: 24, cholera: 8 },
  ];

  const stockOutRisks = [
    {
      name: "Paracetamol 500mg",
      score: Math.min(Math.round(85 * epidemicMultiplier), 100),
      severity: "Critical",
      daysLeft: 4,
    },
    {
      name: "ORS Sachet",
      score: Math.min(Math.round(78 * epidemicMultiplier), 100),
      severity: "High Risk",
      daysLeft: 7,
    },
    {
      name: "Amoxicillin 500mg",
      score: Math.min(Math.round(45 * epidemicMultiplier), 100),
      severity: "Warning",
      daysLeft: 18,
    },
    {
      name: "Insulin Regular",
      score: Math.min(Math.round(20 * epidemicMultiplier), 100),
      severity: "Low Risk",
      daysLeft: 45,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-elevated">
            <Brain className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> {t("SmartHealth AI Engine")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Predictive Forecasting")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Explainable AI models predicting resource demand, patient load, and epidemiological trends.",
              )}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            toast.success(t("Report Generated"), {
              description: t("Forecast report downloaded successfully."),
            });
          }}
          className="rounded-xl border bg-panel px-4 py-2 text-sm font-semibold hover:bg-secondary inline-flex items-center gap-2"
        >
          <Download className="h-4 w-4" /> {t("Export Forecast Report")}
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary">
        {[
          { id: "demand", label: t("Demand & Stock-Outs"), icon: Activity },
          { id: "disease", label: t("Disease Trend Analysis"), icon: TrendingUp },
          { id: "footfall", label: t("Patient Footfall"), icon: Users },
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

      {/* Tab: Demand & Stock-Outs */}
      {tab === "demand" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border bg-panel p-6 shadow-sm h-[400px] flex flex-col">
              <h3 className="font-bold text-lg mb-2">
                {t("Cumulative Medicine Depletion Forecast")}
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                {t(
                  "AI projection based on localized epidemic multiplier and recent prescription rates.",
                )}
              </p>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={footfallData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar
                      yAxisId="left"
                      dataKey="predicted"
                      name={t("Predicted Meds Dispensed")}
                      fill="#8b5cf6"
                      opacity={0.8}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="baseline"
                      name={t("Historical Baseline")}
                      stroke="#cbd5e1"
                      strokeDasharray="5 5"
                      strokeWidth={2}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border bg-panel p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">{t("Epidemic Sensitivity Multiplier")}</h3>
                <span className="rounded bg-indigo-500/10 text-indigo-600 px-2 py-1 text-xs font-bold">
                  {(epidemicMultiplier * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={epidemicMultiplier}
                onChange={(e) => setEpidemicMultiplier(parseFloat(e.target.value))}
                className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-2 font-semibold">
                <span>{t("Low Outbreak (50%)")}</span>
                <span>{t("Historical Baseline (100%)")}</span>
                <span>{t("Severe Epidemic Surge (250%)")}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Explainable AI Card */}
            <div className="rounded-2xl border bg-indigo-50/50 dark:bg-indigo-950/20 p-5 shadow-sm border-indigo-100 dark:border-indigo-900">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-5 w-5 text-indigo-500" />
                <h3 className="font-bold text-sm text-indigo-900 dark:text-indigo-300">
                  {t("Explainable AI (XAI) Insight")}
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-indigo-800 dark:text-indigo-400 font-medium">
                <strong>{t("Why did AI predict a spike?")}</strong>
                <br />
                {t(
                  "The model identified a 94% confidence correlation between the recent 3-day continuous rainfall (Monsoon onset) and historical outbreaks of vector-borne diseases in Ranchi district. Consequently, Paracetamol and ORS demands are amplified.",
                )}
              </p>
            </div>

            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning-foreground" />{" "}
                {t("Stock-Out Risk Analysis")}
              </h3>
              <div className="space-y-4">
                {stockOutRisks.map((item) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{item.name}</span>
                      <span
                        className={`${item.score > 80 ? "text-destructive" : item.score > 60 ? "text-warning-foreground" : "text-success"}`}
                      >
                        {item.severity}
                      </span>
                    </div>
                    <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${item.score > 80 ? "bg-destructive" : item.score > 60 ? "bg-warning" : "bg-success"}`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-muted-foreground flex justify-between font-medium">
                      <span>
                        {t("Depletion Risk")}: {item.score}%
                      </span>
                      <span>
                        ~{item.daysLeft} {t("days left")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Disease Trends */}
      {tab === "disease" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-panel p-6 shadow-sm h-[450px] flex flex-col">
            <h3 className="font-bold text-lg mb-2">{t("Epidemiological Trend Projection")}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              {t(
                "Projected weekly cases for vector and water-borne diseases during the monsoon transition.",
              )}
            </p>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={diseaseTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="malaria"
                    name={t("Malaria")}
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="dengue"
                    name={t("Dengue")}
                    stroke="#f59e0b"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="typhoid"
                    name={t("Typhoid")}
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="cholera"
                    name={t("Cholera")}
                    stroke="#8b5cf6"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <CloudLightning className="h-5 w-5 text-primary" />
                <h3 className="font-bold text-sm">{t("Seasonal Threat Matrix")}</h3>
              </div>
              <div className="space-y-3 mt-4">
                <div className="p-3 border rounded-xl bg-destructive/5 border-destructive/20">
                  <h4 className="text-xs font-bold text-destructive mb-1">
                    {t("Malaria Alert Level 4")}
                  </h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {t(
                      "Current stagnant water index is extremely high. AI predicts a 62% week-on-week compounding case increase. Immediate fogging in Zone A recommended.",
                    )}
                  </p>
                </div>
                <div className="p-3 border rounded-xl bg-warning/5 border-warning/20">
                  <h4 className="text-xs font-bold text-warning-foreground mb-1">
                    {t("Dengue Escalation")}
                  </h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {t(
                      "Cases expected to cross 40 per week by Week 5. Platelet reserves at District Hospital should be restocked.",
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Patient Footfall */}
      {tab === "footfall" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-panel p-6 shadow-sm h-[450px] flex flex-col">
            <h3 className="font-bold text-lg mb-2">
              {t("Facility Patient Footfall Extrapolation")}
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              {t(
                "Historical baseline vs AI Predicted load, mapping temperature/climate correlation.",
              )}
            </p>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={footfallData}>
                  <defs>
                    <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="predicted"
                    name={t("AI Predicted Footfall")}
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorPredicted)"
                    strokeWidth={3}
                  />
                  <Line
                    type="monotone"
                    dataKey="baseline"
                    name={t("Historical Baseline")}
                    stroke="#94a3b8"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-sm mb-2 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" /> {t("AI Confidence Score")}
              </h3>

              <div className="relative h-32 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="h-32 w-32 drop-shadow-sm">
                  <path
                    className="text-secondary stroke-current"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    strokeWidth="3"
                  />
                  <path
                    className="text-success stroke-current"
                    strokeDasharray="92, 100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <text
                    x="18"
                    y="20.5"
                    className="text-[9px] font-black fill-foreground"
                    textAnchor="middle"
                  >
                    92%
                  </text>
                </svg>
              </div>
              <p className="text-center text-xs text-muted-foreground mt-2">
                {t(
                  "High confidence. Data converges across meteorological APIs, historical clinical records, and adjacent district telemetry.",
                )}
              </p>
            </div>

            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> {t("System Actions")}
              </h3>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-start gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5 text-primary shrink-0" />{" "}
                  {t("Auto-scaled receptionist roster for July")}
                </li>
                <li className="flex items-start gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5 text-primary shrink-0" />{" "}
                  {t("Drafted advanced supply request to state depot")}
                </li>
              </ul>
            </div>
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
