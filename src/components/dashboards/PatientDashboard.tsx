import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Calendar, FileText, Pill, Heart } from "lucide-react";
import { t } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/use-auth";

export function PatientDashboard() {
  const { data: profile } = useProfile();

  const { data: stats } = useQuery({
    queryKey: ["patient-stats"],
    queryFn: async () => {
      const [{ count: appts }] = await Promise.all([
        supabase
          .from("appointments")
          .select("*", { count: "exact", head: true })
          .eq("patient_id", profile?.id || ""),
      ]);
      return {
        appts: appts || 0,
      };
    },
    enabled: !!profile?.id,
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight">{t("My Health Dashboard")}</h1>
        <p className="text-muted-foreground">
          {t("Welcome back, ")} {profile?.full_name || t("Patient")}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Quick Action: Book Appointment */}
        <Link
          to="/app/appointments"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <Calendar className="h-8 w-8 text-primary" />
              <h3 className="font-bold">{t("Book Appointment")}</h3>
              <p className="text-xs text-muted-foreground">{t("Schedule a visit with a doctor")}</p>
            </div>
          </div>
        </Link>

        {/* Quick Action: My Records */}
        <Link
          to="/app/profile"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <FileText className="h-8 w-8 text-blue-500" />
              <h3 className="font-bold">{t("My Records")}</h3>
              <p className="text-xs text-muted-foreground">{t("View your medical history")}</p>
            </div>
          </div>
        </Link>

        {/* Quick Action: Prescriptions */}
        <Link
          to="/app/profile"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <Pill className="h-8 w-8 text-purple-500" />
              <h3 className="font-bold">{t("Prescriptions")}</h3>
              <p className="text-xs text-muted-foreground">{t("View your active medications")}</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-panel p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <Heart className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg">{t("Health Overview")}</h3>
          </div>
          <p className="text-sm text-muted-foreground italic">{t("No recent health updates.")}</p>
        </div>
      </div>
    </div>
  );
}
