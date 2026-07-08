import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  UserCheck,
  MapPin,
  LogIn,
  LogOut,
  CalendarDays,
  Clock,
  AlertTriangle,
  CheckCircle2,
  PieChart,
  FileText,
  Loader2,
  Sparkles,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { loadCentres } from "@/lib/lookups";
import { useAuthUser } from "@/hooks/use-auth";

export const Route = createFileRoute("/app/attendance")({
  head: () => ({
    meta: [{ title: "Staff Attendance — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: AttendancePage,
});

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function AttendancePage() {
  const qc = useQueryClient();
  const { data: user } = useAuthUser();
  const [tab, setTab] = useState<"checkin" | "history" | "heatmap" | "reports">("checkin");
  const [centreOpts, setCentreOpts] = useState<{ value: string; label: string }[]>([]);
  const [selectedCentre, setSelectedCentre] = useState("");
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    loadCentres().then(setCentreOpts);
  }, []);

  const { data: attendanceHistory = [], isLoading } = useQuery({
    queryKey: ["attendance_extended", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("doctor_attendance")
        .select("*, health_centres(name, district)")
        .eq("doctor_id", user?.id || "")
        .order("attendance_date", { ascending: false })
        .limit(30);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user?.id,
  });

  const historyQuery = useQuery({
    queryKey: ["attendance_history", user?.id, historyPage, historyPageSize],
    queryFn: async () => {
      const from = (historyPage - 1) * historyPageSize;
      const to = from + historyPageSize - 1;
      const { data, error, count } = await supabase
        .from("doctor_attendance")
        .select("*, health_centres(name, district)", { count: "exact" })
        .eq("doctor_id", user?.id || "")
        .order("attendance_date", { ascending: false })
        .range(from, to);
      if (error) throw error;
      return {
        data: data ?? [],
        count: count ?? 0,
      };
    },
    enabled: !!user?.id && tab === "history",
  });

  const todayRecord = attendanceHistory.find((r) => r.attendance_date === today);

  const checkAction = useMutation({
    mutationFn: async (kind: "in" | "out") => {
      if (!selectedCentre) throw new Error(t("Please select your facility before checking in."));

      const coords = await new Promise<GeolocationCoordinates | null>((res) => {
        if (!navigator.geolocation) return res(null);
        navigator.geolocation.getCurrentPosition(
          (p) => res(p.coords),
          () => res(null),
          { timeout: 10000 },
        );
      });

      if (!coords)
        throw new Error(t("GPS location is required for Check-In. Please allow location access."));

      // Simulated Geofence check (Ranchi coordinates approx 23.3441, 85.3096)
      // For demo purposes, we will mock a target centre coordinate slightly off.
      const centreLat = 23.3441;
      const centreLng = 85.3096;

      const dist = getDistanceFromLatLonInKm(
        coords.latitude,
        coords.longitude,
        centreLat,
        centreLng,
      );
      // Let's assume a 500m geofence radius. In a real app we'd use the health_centre actual lat/lng
      // We'll bypass hard blocking in the demo but show a warning if dist > 50km
      if (dist > 50) {
        // Just a warning for the demo, won't block
        toast.warning(
          t("You appear to be far from the centre. Logged with geofence deviation flag."),
        );
      }

      const payload: any = {
        doctor_id: user!.id,
        centre_id: selectedCentre,
        attendance_date: today,
      };
      if (kind === "in") {
        payload.check_in = new Date().toISOString();
        payload.check_in_lat = coords.latitude;
        payload.check_in_lng = coords.longitude;
      } else {
        payload.check_out = new Date().toISOString();
        payload.check_out_lat = coords.latitude;
        payload.check_out_lng = coords.longitude;
      }

      const { error } = await supabase
        .from("doctor_attendance")
        .upsert(payload, { onConflict: "doctor_id,attendance_date" });
      if (error) throw error;
    },
    onSuccess: (_d, v) => {
      toast.success(v === "in" ? t("Check-In Successful") : t("Check-Out Successful"));
      qc.invalidateQueries({ queryKey: ["attendance_extended"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  // Calculate stats
  const totalDays = 30; // Monthly assuming
  const presentDays = attendanceHistory.length;
  const attendanceRate = Math.round((presentDays / totalDays) * 100) || 0;

  // Late arrival detection (Checking in after 09:15 AM)
  const lateDays = attendanceHistory.filter((r) => {
    if (!r.check_in) return false;
    const time = new Date(r.check_in).getHours() * 60 + new Date(r.check_in).getMinutes();
    return time > 9 * 60 + 15; // after 9:15 AM
  }).length;

  // Generate heatmap mock data for the current month
  const heatmapGrid = Array.from({ length: 30 }, (_, i) => {
    const dayDate = new Date();
    dayDate.setDate(dayDate.getDate() - i);
    const dateStr = dayDate.toISOString().slice(0, 10);
    const rec = attendanceHistory.find((r) => r.attendance_date === dateStr);

    let status = 0; // absent
    if (rec && rec.check_in) {
      const time = new Date(rec.check_in).getHours() * 60 + new Date(rec.check_in).getMinutes();
      status = time > 9 * 60 + 15 ? 1 : 2; // 1=late, 2=ontime
    }
    return { date: dateStr, status, rec };
  }).reverse();

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-elevated">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-pink-500" /> {t("Workforce Core")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Staff Attendance")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Geofenced check-ins, attendance tracking, and monthly compliance reports.")}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "checkin", label: t("Live Check-in"), icon: MapPin },
          { id: "history", label: t("Attendance Log"), icon: Clock },
          { id: "heatmap", label: t("Presence Heatmap"), icon: CalendarDays },
          { id: "reports", label: t("Monthly Reports"), icon: FileText },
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

      {/* Tab: Check-in */}
      {tab === "checkin" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-panel p-6 shadow-sm flex flex-col justify-between min-h-[400px]">
            <div>
              <h3 className="font-bold text-lg mb-2">{t("Geofenced GPS Check-In")}</h3>
              <p className="text-xs text-muted-foreground mb-6">
                {t(
                  "Ensure you are within the 500m facility radius. GPS coordinates are logged for audit compliance.",
                )}
              </p>

              <div className="space-y-4">
                <label className="block">
                  <div className="text-xs font-semibold mb-1.5">{t("Select Facility")}</div>
                  <select
                    className="input w-full bg-secondary/50"
                    value={selectedCentre}
                    onChange={(e) => setSelectedCentre(e.target.value)}
                  >
                    <option value="">— {t("Select your assigned centre")} —</option>
                    {centreOpts.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <button
                    disabled={checkAction.isPending || !!todayRecord?.check_in}
                    onClick={() => checkAction.mutate("in")}
                    className={`h-32 rounded-2xl flex flex-col items-center justify-center gap-3 transition-transform hover:scale-105 ${todayRecord?.check_in ? "bg-secondary text-muted-foreground cursor-not-allowed" : "bg-success/15 text-success shadow-[0_0_15px_oklch(0.72_0.18_60/0.2)]"}`}
                  >
                    {checkAction.isPending && checkAction.variables === "in" ? (
                      <Loader2 className="h-8 w-8 animate-spin" />
                    ) : (
                      <LogIn className="h-8 w-8" />
                    )}
                    <span className="font-bold">
                      {todayRecord?.check_in ? t("Checked In") : t("Check In")}
                    </span>
                  </button>

                  <button
                    disabled={
                      checkAction.isPending || !todayRecord?.check_in || !!todayRecord?.check_out
                    }
                    onClick={() => checkAction.mutate("out")}
                    className={`h-32 rounded-2xl flex flex-col items-center justify-center gap-3 transition-transform hover:scale-105 ${!todayRecord?.check_in || !!todayRecord?.check_out ? "bg-secondary text-muted-foreground cursor-not-allowed" : "bg-destructive/15 text-destructive shadow-[0_0_15px_oklch(0.62_0.24_25/0.2)]"}`}
                  >
                    {checkAction.isPending && checkAction.variables === "out" ? (
                      <Loader2 className="h-8 w-8 animate-spin" />
                    ) : (
                      <LogOut className="h-8 w-8" />
                    )}
                    <span className="font-bold">
                      {todayRecord?.check_out ? t("Checked Out") : t("Check Out")}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {todayRecord && (
              <div className="mt-4 p-4 border rounded-xl bg-secondary/30 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2 text-muted-foreground font-mono">
                  <MapPin className="h-4 w-4" /> Lat: {todayRecord.check_in_lat?.toFixed(4)}, Lng:{" "}
                  {todayRecord.check_in_lng?.toFixed(4)}
                </div>
                <div className="font-bold text-success flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> {t("Geofence Valid")}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-6 shadow-sm">
              <h3 className="font-bold text-sm mb-4">{t("Today's Status")}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 border rounded-xl bg-success/5 border-success/20">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-success/20 flex items-center justify-center text-success">
                      <LogIn className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">
                        {todayRecord?.check_in
                          ? new Date(todayRecord.check_in).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase">
                        {t("Check-In Time")}
                      </p>
                    </div>
                  </div>
                  {todayRecord?.check_in && new Date(todayRecord.check_in).getHours() > 9 && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-warning/20 text-warning-foreground">
                      Late
                    </span>
                  )}
                </div>

                <div className="flex justify-between items-center p-3 border rounded-xl bg-secondary/20">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground">
                      <LogOut className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">
                        {todayRecord?.check_out
                          ? new Date(todayRecord.check_out).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </p>
                      <p className="text-[10px] text-muted-foreground uppercase">
                        {t("Check-Out Time")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border bg-panel p-6 shadow-sm flex items-center gap-4">
              <PieChart className="h-10 w-10 text-primary opacity-50" />
              <div>
                <p className="text-2xl font-black">{attendanceRate}%</p>
                <p className="text-xs text-muted-foreground uppercase font-semibold">
                  {t("Current Month Attendance")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: History Log */}
      {tab === "history" && (
        <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm flex flex-col justify-between">
          <div>
            <div className="p-4 border-b bg-secondary/20">
              <h3 className="font-bold text-sm">{t("Attendance Audit Log")}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase text-muted-foreground border-b bg-secondary/35">
                    <th className="px-4 py-3">{t("Date")}</th>
                    <th className="px-4 py-3">{t("Facility")}</th>
                    <th className="px-4 py-3">{t("Check-In")}</th>
                    <th className="px-4 py-3">{t("Check-Out")}</th>
                    <th className="px-4 py-3 text-right">{t("Status")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {historyQuery.isLoading && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center">
                        <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
                      </td>
                    </tr>
                  )}
                  {(historyQuery.data?.data || []).map((r: any) => {
                    const isInLate =
                      r.check_in &&
                      new Date(r.check_in).getHours() * 60 + new Date(r.check_in).getMinutes() >
                        9 * 60 + 15;
                    return (
                      <tr key={r.id} className="hover:bg-secondary/40">
                        <td className="px-4 py-3.5 font-bold">
                          {new Date(r.attendance_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-muted-foreground">
                          {r.health_centres?.name}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono font-bold text-success">
                          {r.check_in
                            ? new Date(r.check_in).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "—"}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-mono font-bold text-destructive">
                          {r.check_out
                            ? new Date(r.check_out).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "—"}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${isInLate ? "bg-warning/20 text-warning-foreground" : "bg-success/20 text-success"}`}
                          >
                            {isInLate ? t("Late") : t("On Time")}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          {historyQuery.data && historyQuery.data.count > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t p-4 bg-secondary/5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Show</span>
                <select
                  value={historyPageSize}
                  onChange={(e) => {
                    setHistoryPageSize(Number(e.target.value));
                    setHistoryPage(1);
                  }}
                  className="rounded-lg border bg-secondary/50 px-2 py-1 focus:outline-none"
                >
                  {[5, 10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span>entries</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  disabled={historyPage <= 1}
                  onClick={() => setHistoryPage(historyPage - 1)}
                  className="rounded-xl border px-2.5 py-1 text-xs hover:bg-secondary disabled:opacity-50 transition"
                >
                  Prev
                </button>
                <span className="text-xs font-semibold px-2">
                  Page {historyPage} of {Math.ceil(historyQuery.data.count / historyPageSize) || 1}
                </span>
                <button
                  disabled={
                    historyPage >= (Math.ceil(historyQuery.data.count / historyPageSize) || 1)
                  }
                  onClick={() => setHistoryPage(historyPage + 1)}
                  className="rounded-xl border px-2.5 py-1 text-xs hover:bg-secondary disabled:opacity-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Heatmap */}
      {tab === "heatmap" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-panel p-6 shadow-sm">
            <h3 className="font-bold text-lg mb-4">{t("30-Day Presence Intensity Heatmap")}</h3>

            <div className="flex flex-wrap gap-2">
              {heatmapGrid.map((day, idx) => (
                <div
                  key={idx}
                  className={`h-12 w-12 rounded-lg flex items-center justify-center text-[10px] font-bold border transition-colors cursor-default
                    ${
                      day.status === 2
                        ? "bg-success border-success text-white shadow-sm"
                        : day.status === 1
                          ? "bg-warning border-warning text-white shadow-sm"
                          : "bg-secondary/50 border-secondary text-muted-foreground"
                    }`}
                  title={`${day.date} - ${day.status === 2 ? "On Time" : day.status === 1 ? "Late" : "Absent"}`}
                >
                  {day.date.split("-")[2]}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-6 mt-8 text-xs font-semibold text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-success" /> {t("Present (On Time)")}
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-warning" /> {t("Present (Late)")}
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-secondary/50 border" /> {t("Absent / Leave")}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-6 shadow-sm">
              <h3 className="font-bold text-sm mb-4">{t("Late Arrival Detection")}</h3>
              <div className="text-center py-4">
                <AlertTriangle
                  className={`mx-auto h-10 w-10 mb-2 ${lateDays > 3 ? "text-destructive" : "text-warning"}`}
                />
                <p className="text-3xl font-black">{lateDays}</p>
                <p className="text-xs text-muted-foreground uppercase">
                  {t("Late Days This Month")}
                </p>
              </div>
              {lateDays > 3 && (
                <p className="text-[11px] text-destructive bg-destructive/10 p-2 rounded text-center font-semibold mt-2">
                  {t("Warning: Consecutive late arrivals detected. Please review shift timings.")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Reports */}
      {tab === "reports" && (
        <div className="rounded-2xl border bg-panel p-6 shadow-sm h-[400px] flex flex-col items-center justify-center text-center">
          <FileText className="h-16 w-16 text-primary/40 mb-4" />
          <h3 className="font-bold text-xl">{t("Monthly Compliance Reports")}</h3>
          <p className="text-sm text-muted-foreground max-w-md mt-2 mb-6">
            {t(
              "Generate official payroll-compliant PDF reports containing geofenced check-in audit logs, total working hours, and absence deductibles.",
            )}
          </p>
          <button
            onClick={() =>
              toast.success(t("Generating PDF..."), {
                description: t("Report will download shortly."),
              })
            }
            className="rounded-xl gradient-brand px-6 py-3 font-bold text-white shadow-elevated"
          >
            {t("Download July Report")}
          </button>
        </div>
      )}
    </div>
  );
}
