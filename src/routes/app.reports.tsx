import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  FileText,
  FileSpreadsheet,
  Download,
  Filter,
  BarChart,
  Calendar,
  Activity,
  Bed,
  Users,
  TestTube,
  Truck,
  Box,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/reports")({
  head: () => ({
    meta: [{ title: "Reports & Analytics — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const [selectedCategory, setSelectedCategory] = useState("medicine");
  const [dateRange, setDateRange] = useState("Last 30 Days");

  const categories = [
    { id: "medicine", label: "Medicine Usage", icon: Box },
    { id: "inventory", label: "General Inventory", icon: Box },
    { id: "attendance", label: "Staff Attendance", icon: Users },
    { id: "beds", label: "Bed Occupancy", icon: Bed },
    { id: "ai", label: "AI Forecasts", icon: Activity },
    { id: "footfall", label: "Patient Footfall", icon: Users },
    { id: "lab", label: "Laboratory Tests", icon: TestTube },
    { id: "transfer", label: "Stock Transfers", icon: Truck },
  ];

  const handleExport = (format: string) => {
    toast.success(`${format.toUpperCase()} Export Started`, {
      description: `Your ${categories.find((c) => c.id === selectedCategory)?.label} report is being generated.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-elevated">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <BarChart className="h-3.5 w-3.5 text-blue-500" /> {t("Analytics Engine")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("System Reports")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Generate, preview, and export comprehensive reports across all operational modules.",
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Left Sidebar: Categories */}
        <div className="lg:col-span-1 space-y-4">
          <div className="rounded-2xl border bg-panel p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
              {t("Report Categories")}
            </h3>
            <div className="space-y-1">
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      selectedCategory === cat.id
                        ? "bg-primary text-white shadow-md"
                        : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" /> {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Content: Preview & Export */}
        <div className="lg:col-span-3 space-y-6">
          {/* Filter Bar */}
          <div className="rounded-2xl border bg-panel p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="bg-transparent text-sm font-bold focus:outline-none cursor-pointer"
                >
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                  <option>This Quarter</option>
                  <option>Year to Date</option>
                </select>
              </div>
              <div className="h-4 w-px bg-border" />
              <button className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary transition">
                <Filter className="h-4 w-4" /> {t("Advanced Filters")}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport("pdf")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-secondary/30 text-xs font-bold hover:bg-red-500 hover:text-white hover:border-red-500 transition"
              >
                <FileText className="h-3.5 w-3.5" /> PDF
              </button>
              <button
                onClick={() => handleExport("csv")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-secondary/30 text-xs font-bold hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
              </button>
              <button
                onClick={() => handleExport("excel")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-secondary/30 text-xs font-bold hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>
            </div>
          </div>

          {/* Report Preview */}
          <div className="rounded-2xl border bg-panel shadow-sm overflow-hidden flex flex-col h-[500px]">
            <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
              <h3 className="font-bold text-sm">
                {categories.find((c) => c.id === selectedCategory)?.label} {t("Preview")}
              </h3>
              <span className="text-[10px] font-bold text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                {t("Showing Top 10 Records")}
              </span>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {/* Simulated Tabular Data based on category */}
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-muted-foreground sticky top-0 bg-panel border-b">
                  <tr>
                    <th className="pb-3 pr-4 font-bold tracking-wider">{t("ID")}</th>
                    <th className="pb-3 px-4 font-bold tracking-wider">{t("Description")}</th>
                    <th className="pb-3 px-4 font-bold tracking-wider">{t("Metric 1")}</th>
                    <th className="pb-3 px-4 font-bold tracking-wider">{t("Metric 2")}</th>
                    <th className="pb-3 pl-4 font-bold tracking-wider text-right">{t("Status")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-muted-foreground">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <tr key={i} className="hover:bg-secondary/20 transition">
                      <td className="py-3 pr-4 font-mono font-medium text-foreground">
                        {selectedCategory.substring(0, 3).toUpperCase()}-{1000 + i}
                      </td>
                      <td className="py-3 px-4">
                        {selectedCategory === "medicine"
                          ? "Paracetamol 500mg"
                          : selectedCategory === "attendance"
                            ? "Dr. Ramesh Kumar"
                            : selectedCategory === "beds"
                              ? "Ward A, Bed 04"
                              : "Sample Data Row"}
                      </td>
                      <td className="py-3 px-4">{(Math.random() * 100).toFixed(0)} Units</td>
                      <td className="py-3 px-4">{(Math.random() * 1000).toFixed(0)}</td>
                      <td className="py-3 pl-4 text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-success/20 text-success">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t bg-secondary/20 text-center">
              <button
                onClick={() => handleExport("pdf")}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-bold shadow-elevated hover:bg-primary/90 transition"
              >
                <Download className="h-4 w-4" /> {t("Download Full Report")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
