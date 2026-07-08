import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Calendar, Users, Stethoscope, Clock } from "lucide-react";
import { t } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

export function DoctorDashboard() {
  const { data: stats } = useQuery({
    queryKey: ["doctor-stats"],
    queryFn: async () => {
      const [{ count: apptsToday }] = await Promise.all([
        supabase.from("appointments").select("*", { count: "exact", head: true }),
      ]);
      return {
        apptsToday: apptsToday || 0,
      };
    },
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight">{t("Doctor Dashboard")}</h1>
        <p className="text-muted-foreground">
          {t("Overview of your daily schedule and patients.")}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Quick Action: New Prescription */}
        <Link
          to="/app/patients"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <Stethoscope className="h-8 w-8 text-primary" />
              <h3 className="font-bold">{t("New Prescription")}</h3>
              <p className="text-xs text-muted-foreground">
                {t("Prescribe medicine to a patient")}
              </p>
            </div>
          </div>
        </Link>

        {/* Quick Action: View Patients */}
        <Link
          to="/app/patients"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <Users className="h-8 w-8 text-blue-500" />
              <h3 className="font-bold">{t("My Patients")}</h3>
              <p className="text-xs text-muted-foreground">
                {t("View patient records and history")}
              </p>
            </div>
          </div>
        </Link>

        {/* Quick Action: Schedule */}
        <Link
          to="/app/appointments"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <Calendar className="h-8 w-8 text-purple-500" />
              <h3 className="font-bold">{t("Appointments")}</h3>
              <p className="text-xs text-muted-foreground">{t("Manage your daily schedule")}</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Today's Appointments */}
        <div className="rounded-2xl border bg-panel p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <Clock className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg">{t("Today's Appointments")}</h3>
          </div>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-4xl font-black text-foreground">{stats?.apptsToday ?? "-"}</span>
            <span className="text-muted-foreground mb-1">{t("Patients")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
