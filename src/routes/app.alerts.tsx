import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Bell,
  Radio,
  Settings,
  Mail,
  Smartphone,
  MessageSquare,
  AlertOctagon,
  AlertTriangle,
  Info,
  CheckCircle2,
  Send,
  Loader2,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/alerts")({
  head: () => ({
    meta: [
      { title: "Notifications & Alerts — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AlertsPage,
});

function AlertsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"inbox" | "broadcast" | "settings">("inbox");
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all");

  const alertsQuery = useQuery({
    queryKey: ["alerts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("alerts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 5000,
  });

  const alerts = alertsQuery.data || [];

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unreadAlerts = alerts.filter((a) => !a.resolved);
      if (unreadAlerts.length === 0) return;
      const { error } = await supabase
        .from("alerts")
        .update({ resolved: true })
        .in(
          "id",
          unreadAlerts.map((a) => a.id),
        );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
      toast.success(t("All alerts marked as read."));
    },
  });

  const markAllRead = () => markAllReadMutation.mutate();

  const [broadcastMsg, setBroadcastMsg] = useState("");
  const broadcastSeverity = useState<"critical" | "warning" | "info">("info");

  const broadcastMutation = useMutation({
    mutationFn: async (msg: string) => {
      const { error } = await supabase.from("alerts").insert({
        title: "Broadcast Message",
        message: msg,
        severity: broadcastSeverity[0],
        resolved: false,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
      toast.success(t("Broadcast Sent"), {
        description: t("Message has been pushed to all selected facilities."),
      });
      setBroadcastMsg("");
    },
  });

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;
    broadcastMutation.mutate(broadcastMsg);
  };

  const getIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertOctagon className="h-5 w-5 text-destructive" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-warning-foreground" />;
      default:
        return <Info className="h-5 w-5 text-primary" />;
    }
  };

  const filteredAlerts = filter === "all" ? alerts : alerts.filter((a) => a.severity === filter);

  // Distribution counts
  const countCritical = alerts.filter((a) => a.severity === "critical").length;
  const countWarning = alerts.filter((a) => a.severity === "warning").length;
  const countInfo = alerts.filter((a) => a.severity === "info").length;

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-elevated">
            <Bell className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 text-indigo-500" /> {t("Communications")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Notifications & Alerts")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Manage your unified inbox, push alerts, and broadcast messages.")}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "inbox", label: t("Alert Inbox"), icon: Bell },
          { id: "broadcast", label: t("Broadcast Message"), icon: Radio },
          { id: "settings", label: t("Channel Preferences"), icon: Settings },
        ].map((tItem) => {
          const Icon = tItem.icon;
          const unreadCount = alerts.filter((a) => !a.resolved).length;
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
              {tItem.id === "inbox" && unreadCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-destructive text-white text-[10px]">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab: Inbox */}
      {tab === "inbox" && (
        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3 rounded-2xl border bg-panel overflow-hidden shadow-sm h-[600px] flex flex-col">
            <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${filter === "all" ? "bg-primary text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter("critical")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${filter === "critical" ? "bg-destructive text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
                >
                  Critical
                </button>
                <button
                  onClick={() => setFilter("warning")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${filter === "warning" ? "bg-warning text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
                >
                  Warning
                </button>
                <button
                  onClick={() => setFilter("info")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${filter === "info" ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
                >
                  Info
                </button>
              </div>
              <button
                onClick={markAllRead}
                disabled={markAllReadMutation.isPending}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> {t("Mark all as read")}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y">
              {alertsQuery.isLoading && (
                <div className="p-8 text-center text-muted-foreground">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                </div>
              )}
              {filteredAlerts.length === 0 && !alertsQuery.isLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                  <Bell className="h-12 w-12 opacity-20 mb-4" />
                  <p>{t("No alerts match the selected filter.")}</p>
                </div>
              ) : (
                filteredAlerts.map((a) => (
                  <div
                    key={a.id}
                    className={`p-5 flex gap-4 transition hover:bg-secondary/30 ${!a.resolved ? "bg-primary/5" : ""}`}
                  >
                    <div className={`mt-1 shrink-0 ${!a.resolved ? "animate-bounce" : ""}`}>
                      {getIcon(a.severity)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h3
                          className={`font-bold ${!a.resolved ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          {a.title}
                        </h3>
                        <span className="text-[10px] font-semibold text-muted-foreground whitespace-nowrap">
                          {new Date(a.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p
                        className={`text-sm ${!a.resolved ? "text-foreground font-medium" : "text-muted-foreground"}`}
                      >
                        {a.message}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-4">{t("Alert Distribution")}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <AlertOctagon className="h-4 w-4 text-destructive" /> Critical
                  </div>
                  <span className="font-mono text-sm font-bold">{countCritical}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <AlertTriangle className="h-4 w-4 text-warning-foreground" /> Warning
                  </div>
                  <span className="font-mono text-sm font-bold">{countWarning}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                    <Info className="h-4 w-4 text-primary" /> Informational
                  </div>
                  <span className="font-mono text-sm font-bold">{countInfo}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Broadcast */}
      {tab === "broadcast" && (
        <div className="max-w-2xl mx-auto rounded-2xl border bg-panel p-6 shadow-sm">
          <h3 className="font-bold text-lg mb-2">{t("Broadcast Message")}</h3>
          <p className="text-sm text-muted-foreground mb-6">
            {t(
              "Send a high-priority alert to specific facilities or the entire network. This will trigger push notifications.",
            )}
          </p>
          <form onSubmit={handleBroadcast} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                  {t("Target Audience")}
                </div>
                <select className="input">
                  <option>All Network Facilities</option>
                  <option>Only PHCs</option>
                  <option>Only CHCs</option>
                  <option>Specific District: Ranchi</option>
                </select>
              </label>
              <label className="block">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                  {t("Alert Level")}
                </div>
                <select className="input">
                  <option>Informational</option>
                  <option>Warning</option>
                  <option>Critical (Code Red)</option>
                </select>
              </label>
            </div>
            <label className="block">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                {t("Message Content")}
              </div>
              <textarea
                required
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                className="input h-32 resize-none"
                placeholder={t("Enter the broadcast message here...")}
              />
            </label>
            <button
              disabled={!broadcastMsg}
              type="submit"
              className="w-full h-12 rounded-xl gradient-brand text-white font-bold shadow-elevated flex items-center justify-center gap-2 disabled:opacity-50 transition"
            >
              <Send className="h-4 w-4" /> {t("Send Broadcast")}
            </button>
          </form>
        </div>
      )}

      {/* Tab: Settings */}
      {tab === "settings" && (
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl border bg-panel p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-6">{t("Notification Channels")}</h3>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-xl hover:bg-secondary/30 transition">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold">{t("Push Notifications")}</h4>
                    <p className="text-xs text-muted-foreground">
                      {t("Receive real-time alerts on your mobile device or desktop browser.")}
                    </p>
                  </div>
                </div>
                <input type="checkbox" className="toggle" defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-xl hover:bg-secondary/30 transition">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold">{t("SMS Alerts")}</h4>
                    <p className="text-xs text-muted-foreground">
                      {t("Critical alerts (Code Red) will be sent via SMS.")}
                    </p>
                  </div>
                </div>
                <input type="checkbox" className="toggle" defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-xl hover:bg-secondary/30 transition">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold">{t("Email Summaries")}</h4>
                    <p className="text-xs text-muted-foreground">
                      {t("Receive a daily digest of all warnings and informational alerts.")}
                    </p>
                  </div>
                </div>
                <input type="checkbox" className="toggle" />
              </div>
            </div>

            <div className="mt-8 border-t pt-6 flex justify-end">
              <button
                onClick={() => toast.success(t("Preferences Saved"))}
                className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold shadow-elevated hover:bg-primary/90 transition"
              >
                {t("Save Preferences")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
