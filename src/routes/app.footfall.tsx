import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Clock, Activity, Calendar, Sparkles, TrendingUp, Download } from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export const Route = createFileRoute("/app/footfall")({
  head: () => ({
    meta: [
      { title: "Patient Footfall Analytics — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FootfallPage,
});

function FootfallPage() {
  const [timeRange, setTimeRange] = useState<"daily" | "weekly" | "monthly">("monthly");

  // Mock Data
  const departmentData = [
    { name: t("OPD"), value: 450, color: "#3b82f6" },
    { name: t("Emergency"), value: 120, color: "#ef4444" },
    { name: t("ICU"), value: 45, color: "#f59e0b" },
    { name: t("Maternity"), value: 80, color: "#10b981" },
    { name: t("Pediatrics"), value: 105, color: "#8b5cf6" },
  ];

  const peakHourData = [
    { time: "08:00", patients: 45, waitTime: 12 },
    { time: "10:00", patients: 120, waitTime: 35 },
    { time: "12:00", patients: 85, waitTime: 20 },
    { time: "14:00", patients: 65, waitTime: 15 },
    { time: "16:00", patients: 150, waitTime: 45 },
    { time: "18:00", patients: 110, waitTime: 25 },
    { time: "20:00", patients: 40, waitTime: 10 },
  ];

  const trendData = [
    { day: "Mon", currentWeek: 850, lastWeek: 780 },
    { day: "Tue", currentWeek: 920, lastWeek: 810 },
    { day: "Wed", currentWeek: 880, lastWeek: 860 },
    { day: "Thu", currentWeek: 950, lastWeek: 900 },
    { day: "Fri", currentWeek: 1100, lastWeek: 950 },
    { day: "Sat", currentWeek: 600, lastWeek: 550 },
    { day: "Sun", currentWeek: 450, lastWeek: 400 },
  ];

  const exportReport = () => {
    toast.success(t("Report Generated"), {
      description: t("Footfall analytics report downloaded successfully."),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-elevated">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> {t("Facility Insights")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Patient Footfall Analytics")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Track patient volumes, queue lengths, and department-wise traffic patterns.")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            className="input max-w-[150px] h-10"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
          >
            <option value="daily">{t("Today")}</option>
            <option value="weekly">{t("This Week")}</option>
            <option value="monthly">{t("This Month")}</option>
          </select>
          <button
            onClick={exportReport}
            className="rounded-xl border bg-panel px-4 py-2 text-sm font-semibold hover:bg-secondary inline-flex items-center gap-2 h-10"
          >
            <Download className="h-4 w-4" /> {t("Export PDF")}
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> {t("Total Patients")}
            </div>
            <span className="text-[10px] font-bold text-success bg-success/20 px-2 py-0.5 rounded-full">
              +12%
            </span>
          </div>
          <div className="text-3xl font-black text-blue-600">
            {timeRange === "daily" ? "845" : timeRange === "weekly" ? "5,820" : "24,150"}
          </div>
        </div>
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {t("Avg Wait Time")}
            </div>
            <span className="text-[10px] font-bold text-destructive bg-destructive/20 px-2 py-0.5 rounded-full">
              +5 mins
            </span>
          </div>
          <div className="text-3xl font-black text-warning-foreground">
            28 <span className="text-lg font-bold text-muted-foreground">{t("mins")}</span>
          </div>
        </div>
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5" /> {t("Emergency Cases")}
            </div>
          </div>
          <div className="text-3xl font-black text-destructive">
            {timeRange === "daily" ? "120" : timeRange === "weekly" ? "840" : "3,200"}
          </div>
        </div>
        <div className="rounded-2xl border bg-panel p-5 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> {t("Active Queue")}
            </div>
          </div>
          <div className="text-3xl font-black text-foreground">
            64 <span className="text-lg font-bold text-muted-foreground">{t("waiting")}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Department Distribution */}
        <div className="rounded-2xl border bg-panel p-6 shadow-sm flex flex-col justify-between h-[400px]">
          <div>
            <h3 className="text-lg font-bold mb-2">{t("Department Load")}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              {t("Distribution of patient visits across departments.")}
            </p>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-4">
            {departmentData.map((d) => (
              <div
                key={d.name}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground"
              >
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />{" "}
                {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Peak Hour Analysis */}
        <div className="lg:col-span-2 rounded-2xl border bg-panel p-6 shadow-sm flex flex-col justify-between h-[400px]">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-bold mb-2">{t("Peak Hour & Wait Time Analysis")}</h3>
              <p className="text-xs text-muted-foreground mb-4">
                {t(
                  "Correlation between hourly patient volume and average waiting time in minutes.",
                )}
              </p>
            </div>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peakHourData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="patients"
                  name={t("Patient Volume")}
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="waitTime"
                  name={t("Avg Wait Time (mins)")}
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Patient Trends */}
      <div className="rounded-2xl border bg-panel p-6 shadow-sm h-[450px] flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold mb-2">{t("Comparative Patient Trends")}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              {t("Comparing current week patient footfall against the previous week baseline.")}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold bg-secondary/50 px-3 py-1.5 rounded-lg">
            <TrendingUp className="h-4 w-4 text-success" />
            <span className="text-success">+8.5% Growth</span>
          </div>
        </div>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="currentWeek"
                name={t("Current Week")}
                stroke="#8b5cf6"
                fillOpacity={1}
                fill="url(#colorCurrent)"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="lastWeek"
                name={t("Last Week")}
                stroke="#94a3b8"
                strokeDasharray="5 5"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
