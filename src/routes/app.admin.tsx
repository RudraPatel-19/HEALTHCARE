import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ShieldCheck,
  Users,
  Building2,
  Database,
  Lock,
  Activity,
  UserPlus,
  Key,
  HardDriveDownload,
  ToggleLeft,
  ListOrdered,
  Search,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/admin")({
  head: () => ({
    meta: [{ title: "Admin Console — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [tab, setTab] = useState<"users" | "config" | "audit">("users");

  const users = [
    {
      id: "USR-01",
      name: "Dr. Arvind Pathak",
      role: "Doctor",
      centre: "PHC Namkum",
      status: "Active",
    },
    { id: "USR-02", name: "Sunita Devi", role: "Nurse", centre: "PHC Namkum", status: "Active" },
    {
      id: "USR-03",
      name: "Ramesh Kumar",
      role: "District Admin",
      centre: "HQ Ranchi",
      status: "Active",
    },
    {
      id: "USR-04",
      name: "Rahul Singh",
      role: "Pharmacist",
      centre: "CHC Ormanjhi",
      status: "Locked",
    },
  ];

  const auditLogs = [
    {
      time: "2023-10-12 14:32",
      user: "Ramesh Kumar",
      action: "UPDATE_SYSTEM_FLAG",
      details: "Disabled legacy authentication.",
      ip: "192.168.1.45",
    },
    {
      time: "2023-10-12 13:15",
      user: "SYSTEM",
      action: "DB_BACKUP_SUCCESS",
      details: "Automated snapshot saved to S3.",
      ip: "internal",
    },
    {
      time: "2023-10-12 11:05",
      user: "Rahul Singh",
      action: "FAILED_LOGIN",
      details: "Incorrect password entered 5 times. Account locked.",
      ip: "45.112.5.3",
    },
    {
      time: "2023-10-12 09:30",
      user: "Dr. Arvind Pathak",
      action: "ACCESS_EHR",
      details: "Viewed patient record PR-8821.",
      ip: "192.168.1.12",
    },
  ];

  const handleBackup = () => {
    toast.success(t("Backup Initiated"), {
      description: t("Database snapshot is being securely compiled."),
    });
  };

  const handleApiKey = () => {
    toast.success(t("API Key Generated"), {
      description: t("New integration key has been copied to clipboard."),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-slate-700 to-black text-white shadow-elevated">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-slate-700" /> {t("Superuser Access")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("System Administration")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Manage users, configure global system flags, and review security audit logs.")}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "users", label: t("User & Role Management"), icon: Users },
          { id: "config", label: t("System Config"), icon: Database },
          { id: "audit", label: t("Security Audit Log"), icon: Activity },
        ].map((tItem) => {
          const Icon = tItem.icon;
          return (
            <button
              key={tItem.id}
              onClick={() => setTab(tItem.id as any)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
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

      {/* Tab: Users */}
      {tab === "users" && (
        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3 rounded-2xl border bg-panel overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
              <h3 className="font-bold text-sm">{t("System Users")}</h3>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    placeholder={t("Search users...")}
                    className="input pl-9 h-8 text-xs w-[200px]"
                  />
                </div>
                <button className="h-8 px-3 rounded-lg bg-primary text-white text-xs font-bold flex items-center gap-2 shadow-elevated">
                  <UserPlus className="h-3.5 w-3.5" /> Add User
                </button>
              </div>
            </div>

            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground bg-secondary/10 border-b">
                <tr>
                  <th className="py-3 px-4 font-bold tracking-wider">{t("User Details")}</th>
                  <th className="py-3 px-4 font-bold tracking-wider">{t("Role")}</th>
                  <th className="py-3 px-4 font-bold tracking-wider">{t("Facility")}</th>
                  <th className="py-3 px-4 font-bold tracking-wider text-right">{t("Status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y text-muted-foreground">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-secondary/20 transition">
                    <td className="py-3 px-4">
                      <p className="font-bold text-foreground">{u.name}</p>
                      <p className="text-[10px] font-mono mt-0.5">{u.id}</p>
                    </td>
                    <td className="py-3 px-4 font-medium">{u.role}</td>
                    <td className="py-3 px-4 flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" /> {u.centre}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.status === "Active" ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"}`}
                      >
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-4">{t("Role Hierarchy")}</h3>
              <ul className="text-xs space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-500" /> Super Admin
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-orange-500" /> District Admin
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500" /> Hospital Admin
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" /> Doctor / Nurse
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-indigo-500" /> Pharmacist
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Config */}
      {tab === "config" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Feature Flags */}
          <div className="rounded-2xl border bg-panel shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-secondary/20 flex items-center gap-2">
              <ToggleLeft className="h-4 w-4 text-primary" />
              <h3 className="font-bold text-sm">{t("System Feature Flags")}</h3>
            </div>
            <div className="p-6 space-y-6">
              <label className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{t("Enable AI Prescriptions")}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("Allow Voice AI to automatically draft prescriptions.")}
                  </p>
                </div>
                <input type="checkbox" className="toggle" defaultChecked />
              </label>
              <label className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{t("Public Dashboard Access")}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("Make high-level footfall analytics visible without login.")}
                  </p>
                </div>
                <input type="checkbox" className="toggle" />
              </label>
              <label className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{t("Aggressive Sync Mode")}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("Poll database every 10 seconds (High bandwidth).")}
                  </p>
                </div>
                <input type="checkbox" className="toggle" />
              </label>
            </div>
          </div>

          <div className="space-y-6">
            {/* Database Management */}
            <div className="rounded-2xl border bg-panel shadow-sm overflow-hidden">
              <div className="p-4 border-b bg-secondary/20 flex items-center gap-2">
                <HardDriveDownload className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-sm">{t("Database & Maintenance")}</h3>
              </div>
              <div className="p-6">
                <p className="text-sm text-muted-foreground mb-4">
                  {t("Generate an immediate offline snapshot of the entire PostgreSQL database.")}
                </p>
                <button
                  onClick={handleBackup}
                  className="w-full flex justify-center items-center gap-2 py-2.5 rounded-xl border border-primary text-primary font-bold hover:bg-primary/10 transition"
                >
                  <Database className="h-4 w-4" /> {t("Trigger Manual Backup")}
                </button>
              </div>
            </div>

            {/* API Keys */}
            <div className="rounded-2xl border bg-panel shadow-sm overflow-hidden">
              <div className="p-4 border-b bg-secondary/20 flex items-center gap-2">
                <Key className="h-4 w-4 text-primary" />
                <h3 className="font-bold text-sm">{t("API Integrations")}</h3>
              </div>
              <div className="p-6">
                <p className="text-sm text-muted-foreground mb-4">
                  {t("Generate an authentication token for external systems (e.g., LIS Machines).")}
                </p>
                <button
                  onClick={handleApiKey}
                  className="w-full flex justify-center items-center gap-2 py-2.5 rounded-xl bg-primary text-white font-bold shadow-elevated hover:bg-primary/90 transition"
                >
                  <Key className="h-4 w-4" /> {t("Generate New API Key")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Audit */}
      {tab === "audit" && (
        <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm">
          <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-primary" />
              <h3 className="font-bold text-sm">{t("Immutable Security Audit Log")}</h3>
            </div>
            <span className="text-[10px] font-bold text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
              {t("Viewing Last 48 Hours")}
            </span>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted-foreground bg-secondary/10 border-b">
              <tr>
                <th className="py-3 px-4 font-bold tracking-wider">{t("Timestamp")}</th>
                <th className="py-3 px-4 font-bold tracking-wider">{t("User")}</th>
                <th className="py-3 px-4 font-bold tracking-wider">{t("Action")}</th>
                <th className="py-3 px-4 font-bold tracking-wider">{t("Details")}</th>
                <th className="py-3 px-4 font-bold tracking-wider text-right">{t("IP Address")}</th>
              </tr>
            </thead>
            <tbody className="divide-y text-muted-foreground">
              {auditLogs.map((log, i) => (
                <tr key={i} className="hover:bg-secondary/20 transition">
                  <td className="py-3 px-4 font-mono text-[11px] whitespace-nowrap">{log.time}</td>
                  <td className="py-3 px-4 font-bold text-foreground">{log.user}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold bg-secondary uppercase ${log.action.includes("FAILED") ? "text-destructive border border-destructive/20" : "text-foreground"}`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs">{log.details}</td>
                  <td className="py-3 px-4 text-right font-mono text-[10px]">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
