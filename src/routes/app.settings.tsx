import { createFileRoute } from "@tanstack/react-router";
import { Settings, Globe, Moon, Sun, Monitor, BellRing, Sliders, Shield, Save } from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [{ title: "System Settings — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [theme, setTheme] = useState("system");
  const [language, setLanguage] = useState("en-IN");

  const handleSave = () => {
    toast.success(t("Settings Saved"), { description: t("System preferences have been updated.") });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gray-500 to-slate-700 text-white shadow-elevated">
            <Settings className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-slate-500" /> {t("Configuration")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("System Settings")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Customize language, appearance, and global alert thresholds.")}
            </p>
          </div>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-bold shadow-elevated hover:bg-primary/90 transition"
        >
          <Save className="h-4 w-4" /> {t("Save Changes")}
        </button>
      </div>

      <div className="space-y-6">
        {/* Appearance & Language */}
        <div className="rounded-2xl border bg-panel p-6 shadow-sm space-y-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Monitor className="h-5 w-5 text-primary" /> {t("Appearance & Language")}
          </h3>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                {t("Interface Theme")}
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setTheme("light")}
                  className={`flex-1 py-2 rounded-lg border font-bold text-sm flex justify-center items-center gap-2 transition ${theme === "light" ? "border-primary bg-primary/10 text-primary" : "hover:bg-secondary"}`}
                >
                  <Sun className="h-4 w-4" /> Light
                </button>
                <button
                  onClick={() => setTheme("dark")}
                  className={`flex-1 py-2 rounded-lg border font-bold text-sm flex justify-center items-center gap-2 transition ${theme === "dark" ? "border-primary bg-primary/10 text-primary" : "hover:bg-secondary"}`}
                >
                  <Moon className="h-4 w-4" /> Dark
                </button>
                <button
                  onClick={() => setTheme("system")}
                  className={`flex-1 py-2 rounded-lg border font-bold text-sm flex justify-center items-center gap-2 transition ${theme === "system" ? "border-primary bg-primary/10 text-primary" : "hover:bg-secondary"}`}
                >
                  <Monitor className="h-4 w-4" /> Auto
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                {t("System Language")}
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="input pl-9 font-bold"
                >
                  <option value="en-IN">English (India)</option>
                  <option value="hi-IN">हिन्दी (Hindi)</option>
                  <option value="bn-IN">বাংলা (Bengali)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Global Thresholds */}
        <div className="rounded-2xl border bg-panel p-6 shadow-sm space-y-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <BellRing className="h-5 w-5 text-primary" /> {t("Alert Thresholds")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t(
              "Configure when the system should trigger warning alerts for various operational metrics.",
            )}
          </p>

          <div className="space-y-4 max-w-lg">
            <div>
              <label className="flex justify-between text-sm font-bold mb-2">
                {t("Medicine Low Stock Warning (%)")}
                <span className="text-primary">20%</span>
              </label>
              <input
                type="range"
                min="5"
                max="50"
                defaultValue="20"
                className="w-full accent-primary"
              />
            </div>
            <div className="pt-2">
              <label className="flex justify-between text-sm font-bold mb-2">
                {t("Bed Occupancy Critical Alert (%)")}
                <span className="text-destructive">90%</span>
              </label>
              <input
                type="range"
                min="70"
                max="100"
                defaultValue="90"
                className="w-full accent-destructive"
              />
            </div>
            <div className="pt-2">
              <label className="flex justify-between text-sm font-bold mb-2">
                {t("Wait Time SLA Violation (Minutes)")}
                <span className="text-warning-foreground">45 min</span>
              </label>
              <input
                type="range"
                min="15"
                max="120"
                defaultValue="45"
                className="w-full accent-warning"
              />
            </div>
          </div>
        </div>

        {/* Privacy & Sync */}
        <div className="rounded-2xl border bg-panel p-6 shadow-sm space-y-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" /> {t("Privacy & Data Sync")}
          </h3>

          <div className="space-y-4">
            <label className="flex items-center justify-between p-4 border rounded-xl hover:bg-secondary/30 transition cursor-pointer">
              <div>
                <h4 className="font-bold text-sm">{t("Auto-Sync Analytics Data")}</h4>
                <p className="text-xs text-muted-foreground">
                  {t("Periodically push local offline telemetry to the central database.")}
                </p>
              </div>
              <input type="checkbox" className="toggle" defaultChecked />
            </label>
            <label className="flex items-center justify-between p-4 border rounded-xl hover:bg-secondary/30 transition cursor-pointer">
              <div>
                <h4 className="font-bold text-sm">{t("Strict Privacy Mode (HIPAA/GDPR)")}</h4>
                <p className="text-xs text-muted-foreground">
                  {t("Mask patient names and identifiers in all aggregate reports.")}
                </p>
              </div>
              <input type="checkbox" className="toggle" defaultChecked />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
