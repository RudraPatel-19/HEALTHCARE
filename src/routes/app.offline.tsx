import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  WifiOff,
  Wifi,
  DatabaseZap,
  RefreshCw,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  HardDriveDownload,
  AlertCircle,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/offline")({
  head: () => ({
    meta: [{ title: "Offline Sync — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: OfflinePage,
});

function OfflinePage() {
  const [isOnline, setIsOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [queueCount, setQueueCount] = useState(14);

  // Simulated sync queue data
  const [queue, setQueue] = useState([
    { id: "SYNC-992", entity: "Patient Registration", time: "10 mins ago", status: "Pending" },
    { id: "SYNC-993", entity: "Medicine Indent", time: "15 mins ago", status: "Pending" },
    { id: "SYNC-994", entity: "Bed Reassignment", time: "1 hour ago", status: "Conflict" },
    { id: "SYNC-995", entity: "Attendance Log", time: "2 hours ago", status: "Pending" },
  ]);

  // Simulate Network toggle for demonstration purposes
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    setIsOnline(navigator.onLine);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const triggerSync = () => {
    if (!isOnline) {
      toast.error(t("Cannot Sync"), {
        description: t("You are currently offline. Please reconnect to the network."),
      });
      return;
    }
    setSyncing(true);
    toast.info(t("Sync Started"), {
      description: t("Pushing local IndexedDB changes to central server..."),
    });

    setTimeout(() => {
      setSyncing(false);
      setQueue((prev) =>
        prev.map((q) => (q.status === "Pending" ? { ...q, status: "Synced" } : q)),
      );
      setQueueCount(queue.filter((q) => q.status === "Conflict").length);
      toast.success(t("Sync Complete"), {
        description: t("Pending records have been successfully synchronized."),
      });
    }, 2500);
  };

  const resolveConflict = (id: string) => {
    setQueue((prev) => prev.map((q) => (q.id === id ? { ...q, status: "Synced" } : q)));
    toast.success(t("Conflict Resolved"), {
      description: t("Local data forced over server data."),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-elevated">
            {isOnline ? <Wifi className="h-6 w-6" /> : <WifiOff className="h-6 w-6" />}
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <DatabaseZap className="h-3.5 w-3.5 text-cyan-500" /> {t("PWA Infrastructure")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Offline Synchronization")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Monitor network status and manage local data queue stored in IndexedDB.")}
            </p>
          </div>
        </div>
        <button
          onClick={triggerSync}
          disabled={syncing || queueCount === 0 || !isOnline}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-bold shadow-elevated hover:bg-primary/90 transition disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />{" "}
          {syncing ? t("Syncing...") : t("Force Sync Now")}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Status */}
        <div className="space-y-6">
          <div
            className={`rounded-2xl border p-6 shadow-sm flex flex-col items-center justify-center text-center transition-colors duration-500 ${isOnline ? "bg-success/5 border-success/20 text-success" : "bg-destructive/5 border-destructive/20 text-destructive"}`}
          >
            <div
              className={`h-20 w-20 rounded-full flex items-center justify-center mb-4 ${isOnline ? "bg-success/20" : "bg-destructive/20"}`}
            >
              {isOnline ? (
                <Wifi className="h-10 w-10" />
              ) : (
                <WifiOff className="h-10 w-10 animate-pulse" />
              )}
            </div>
            <h2 className="text-2xl font-black">
              {isOnline ? t("System Online") : t("System Offline")}
            </h2>
            <p className="text-sm font-medium mt-1 opacity-80">
              {isOnline
                ? t("Connected to central database")
                : t("Operating on local IndexedDB cache")}
            </p>
          </div>

          <div className="rounded-2xl border bg-panel p-6 shadow-sm">
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
              <HardDriveDownload className="h-4 w-4 text-primary" /> {t("Storage Status")}
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-muted-foreground">IndexedDB Cache</span>
                  <span>45 MB / 500 MB</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[10%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-muted-foreground">Local Storage</span>
                  <span>2 MB / 5 MB</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 w-[40%]" />
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              {t(
                "SmartHealth utilizes a Service Worker to cache core application assets. Patient data is securely encrypted in IndexedDB until a network connection is restored.",
              )}
            </p>
          </div>
        </div>

        {/* Right Column: Sync Queue & Conflicts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm">
            <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <ArrowRightLeft className="h-4 w-4 text-primary" />{" "}
                {t("Data Synchronization Queue")}
              </h3>
              <span className="text-[10px] font-bold text-white bg-primary px-2 py-0.5 rounded-full">
                {queueCount} {t("Pending")}
              </span>
            </div>

            <div className="divide-y">
              {queue.map((q) => (
                <div
                  key={q.id}
                  className={`p-4 flex items-center justify-between transition ${q.status === "Conflict" ? "bg-destructive/5" : "hover:bg-secondary/30"}`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${q.status === "Synced" ? "bg-success/20 text-success" : q.status === "Conflict" ? "bg-destructive/20 text-destructive" : "bg-secondary text-muted-foreground"}`}
                    >
                      {q.status === "Synced" ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : q.status === "Conflict" ? (
                        <AlertTriangle className="h-5 w-5" />
                      ) : (
                        <DatabaseZap className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{q.entity}</p>
                      <p className="text-xs text-muted-foreground">
                        {q.id} • {t("Queued")} {q.time}
                      </p>
                    </div>
                  </div>

                  {q.status === "Conflict" ? (
                    <button
                      onClick={() => resolveConflict(q.id)}
                      className="px-4 py-1.5 rounded-lg bg-destructive text-white text-xs font-bold flex items-center gap-1.5 shadow-sm hover:bg-destructive/90"
                    >
                      <AlertCircle className="h-3.5 w-3.5" /> {t("Resolve Conflict")}
                    </button>
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${q.status === "Synced" ? "bg-success/20 text-success" : "bg-warning/20 text-warning-foreground"}`}
                    >
                      {q.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
            {queue.length > 0 && queue.every((q) => q.status === "Synced") && (
              <div className="p-6 text-center text-muted-foreground flex flex-col items-center">
                <CheckCircle2 className="h-12 w-12 text-success opacity-50 mb-2" />
                <p className="font-bold">{t("All data synchronized!")}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
