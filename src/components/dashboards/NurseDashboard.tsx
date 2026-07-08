import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BedDouble, UserPlus, UserMinus, Sparkles, Activity } from "lucide-react";
import { t } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

export function NurseDashboard() {
  const { data: stats } = useQuery({
    queryKey: ["nurse-stats"],
    queryFn: async () => {
      const [{ count: bedsOccupied }, { count: bedsTotal }] = await Promise.all([
        supabase.from("beds").select("*", { count: "exact", head: true }).eq("status", "occupied"),
        supabase.from("beds").select("*", { count: "exact", head: true }),
      ]);
      return {
        occupied: bedsOccupied || 0,
        total: bedsTotal || 0,
      };
    },
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight">{t("Ward Management")}</h1>
        <p className="text-muted-foreground">{t("Quick actions and overview of ward capacity.")}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Quick Action: Admit */}
        <Link
          to="/app/beds"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <UserPlus className="h-8 w-8 text-primary" />
              <h3 className="font-bold">{t("Admit Patient")}</h3>
              <p className="text-xs text-muted-foreground">
                {t("Assign a patient to an available bed")}
              </p>
            </div>
          </div>
        </Link>

        {/* Quick Action: Discharge */}
        <Link
          to="/app/beds"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-destructive/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <UserMinus className="h-8 w-8 text-destructive" />
              <h3 className="font-bold">{t("Discharge Patient")}</h3>
              <p className="text-xs text-muted-foreground">{t("Free up an occupied bed")}</p>
            </div>
          </div>
        </Link>

        {/* Quick Action: Mark Bed Ready */}
        <Link
          to="/app/beds"
          className="group relative overflow-hidden rounded-2xl border bg-panel p-6 shadow-sm transition-all hover:scale-105 hover:shadow-elevated"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-success/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative flex items-center justify-between">
            <div className="space-y-2">
              <Sparkles className="h-8 w-8 text-success" />
              <h3 className="font-bold">{t("Mark Bed Ready")}</h3>
              <p className="text-xs text-muted-foreground">
                {t("Set maintenance beds to available")}
              </p>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Ward Occupancy */}
        <div className="rounded-2xl border bg-panel p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="rounded-xl bg-primary/10 p-2 text-primary">
              <BedDouble className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg">{t("Bed Occupancy")}</h3>
          </div>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-4xl font-black text-foreground">{stats?.occupied ?? "-"}</span>
            <span className="text-muted-foreground mb-1">
              / {stats?.total ?? "-"} {t("Beds")}
            </span>
          </div>
          <div className="h-3 w-full bg-secondary rounded-full overflow-hidden mt-4">
            <div
              className="h-full bg-primary rounded-full transition-all duration-1000"
              style={{
                width: `${stats?.total ? (stats.occupied / stats.total) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        {/* Recent Vitals Update */}
        <div className="rounded-2xl border bg-panel p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="rounded-xl bg-warning/10 p-2 text-warning-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-lg">{t("Recent Activities")}</h3>
          </div>
          <p className="text-sm text-muted-foreground italic">
            {t("No recent activities to show.")}
          </p>
        </div>
      </div>
    </div>
  );
}
