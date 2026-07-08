import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell } from "@/components/brand";
import {
  Building2,
  Stethoscope,
  HeartPulse,
  Pill,
  FlaskConical,
  ArrowRight,
  Check,
  LogOut,
  HelpCircle,
  Loader2,
  Shield,
  Building,
  ClipboardList,
  Users,
  User,
} from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuthUser, useProfile, initials } from "@/hooks/use-auth";
import { toast } from "sonner";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/auth/role")({
  head: () => ({
    meta: [{ title: "Select Role — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: RolePage,
});

const ROLES = [
  {
    Icon: Shield,
    name: "Super Admin",
    value: "super_admin",
    color: "oklch(0.55 0.22 260)",
    perms: [
      "Global Auditing",
      "System Configuration",
      "User Control",
      "Resource Control",
      "Emergency Override",
    ],
  },
  {
    Icon: Building2,
    name: "District Admin",
    value: "district_admin",
    color: "var(--brand-blue)",
    perms: [
      "District Management",
      "Supply Redistribution",
      "GIS Analytics Dashboard",
      "Oversight & Audit",
      "Centre Registration",
    ],
  },
  {
    Icon: Building,
    name: "Hospital Admin",
    value: "hospital_admin",
    color: "oklch(0.6 0.18 200)",
    perms: [
      "Staff Allocation",
      "Bed Management",
      "Daily Attendance",
      "Centre Parameters",
      "Facility Inventory",
    ],
  },
  {
    Icon: Stethoscope,
    name: "Doctor",
    value: "doctor",
    color: "var(--brand-green)",
    perms: [
      "Patient Diagnostics",
      "Clinical Logs",
      "AI Recommendations",
      "Prescriptions Manager",
      "Referral Actions",
    ],
  },
  {
    Icon: HeartPulse,
    name: "Nurse",
    value: "nurse",
    color: "oklch(0.65 0.22 25)",
    perms: [
      "Vitals Tracking",
      "Patient Ward Allocation",
      "Medicine Administration",
      "Emergency Alerting",
      "Daily Checklist",
    ],
  },
  {
    Icon: Pill,
    name: "Pharmacist",
    value: "pharmacist",
    color: "oklch(0.75 0.16 55)",
    perms: [
      "Medicine Stock Intake",
      "Inventory Auditing",
      "Redistribution Requests",
      "Expiry Monitoring",
      "Supply Dispatch",
    ],
  },
  {
    Icon: FlaskConical,
    name: "Lab Technician",
    value: "lab_technician",
    color: "oklch(0.6 0.2 300)",
    perms: [
      "Sample Collection",
      "Test Outcomes Recording",
      "Lab Asset Status",
      "Report Uploading",
      "Critical Level Alerts",
    ],
  },
  {
    Icon: ClipboardList,
    name: "Receptionist",
    value: "receptionist",
    color: "oklch(0.7 0.15 140)",
    perms: [
      "Patient Admissions",
      "Appointments Scheduling",
      "Front-desk Logins",
      "Queue Control",
      "Vitals Queue",
    ],
  },
  {
    Icon: Users,
    name: "Health Worker",
    value: "health_worker",
    color: "oklch(0.6 0.15 80)",
    perms: [
      "Field Enquiries",
      "Local Redirection",
      "Community Outbreak Alerts",
      "Vitals Screening",
      "Offline Registration",
    ],
  },
  {
    Icon: User,
    name: "Patient",
    value: "patient",
    color: "oklch(0.5 0.18 10)",
    perms: [
      "Self Appointments Booking",
      "Prescriptions Overview",
      "Vitals Trackers",
      "Diagnostic Reports",
      "Feedback & Complaints",
    ],
  },
];

function RolePage() {
  const navigate = useNavigate();
  const [sel, setSel] = useState(0);
  const [saving, setSaving] = useState(false);
  const { data: user } = useAuthUser();
  const { data: profile } = useProfile();

  const name = profile?.full_name ?? user?.email ?? "User";

  async function handleContinue() {
    setSaving(true);
    try {
      const role = ROLES[sel].value;
      if (user?.id) {
        const { error: roleError } = await supabase
          .from("user_roles")
          .upsert({ user_id: user.id, role: role as any }, { onConflict: "user_id" });
        if (roleError) console.warn("Role save warning:", roleError.message);
      }
      toast.success(`${t("Verify & Login")} as ${t(ROLES[sel].name)}`);
      navigate({ to: "/app" });
    } catch {
      toast.error("Could not save role, continuing anyway");
      navigate({ to: "/app" });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  return (
    <AuthShell
      title={t("Select Your Role")}
      subtitle={t("Choose Your Language") + " / " + t("Select Your Role")}
      right={
        <div>
          <div className="rounded-2xl border p-4">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-full gradient-brand text-white text-lg font-bold">
                {initials(name)}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{name}</div>
                <div className="text-xs text-muted-foreground">{user?.email ?? "—"}</div>
              </div>
              {profile && (
                <div className="hidden sm:block text-right text-xs">
                  {(profile as any)?.health_centres?.district && (
                    <div>
                      <span className="text-muted-foreground">District:</span>{" "}
                      {(profile as any).health_centres.district}
                    </div>
                  )}
                  {(profile as any)?.health_centres?.name && (
                    <div>
                      <span className="text-muted-foreground">Centre:</span>{" "}
                      {(profile as any).health_centres.name}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ROLES.map(({ Icon, name, color, perms }, i) => (
              <button
                key={name}
                id={`role-${name.toLowerCase().replace(/\s/g, "-")}`}
                onClick={() => setSel(i)}
                className={`relative flex flex-col items-center rounded-2xl border-2 p-4 text-center transition ${sel === i ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
              >
                {sel === i && (
                  <div className="absolute -top-2 -right-2 grid h-6 w-6 place-items-center rounded-full bg-primary text-white">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                )}
                <div
                  className="grid h-12 w-12 place-items-center rounded-full"
                  style={{ background: `color-mix(in oklab, ${color} 15%, transparent)` }}
                >
                  <Icon className="h-6 w-6" style={{ color }} />
                </div>
                <div className="mt-2 text-sm font-semibold" style={{ color }}>
                  {t(name)}
                </div>
                <ul className="mt-2 space-y-1 text-[10px] text-muted-foreground">
                  {perms.slice(0, 3).map((p) => (
                    <li key={p}>• {p}</li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-xl border bg-secondary/40 p-3">
            <div className="text-xs font-semibold mb-1" style={{ color: ROLES[sel].color }}>
              {t(ROLES[sel].name)} Permissions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ROLES[sel].perms.map((p) => (
                <span
                  key={p}
                  className="rounded-full border px-2 py-0.5 text-[10px] text-muted-foreground"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          <button
            id="btn-continue-role"
            onClick={handleContinue}
            disabled={saving}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl gradient-brand py-3 font-semibold text-white shadow-elevated disabled:opacity-70"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {t("Verify & Login")} - {t(ROLES[sel].name)}
          </button>

          <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
            <button className="rounded-lg border py-2 flex items-center justify-center gap-1">
              <HelpCircle className="h-3 w-3" /> Help
            </button>
            <Link
              to="/auth/language"
              className="rounded-lg border py-2 flex items-center justify-center gap-1"
            >
              Switch Language
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg border py-2 flex items-center justify-center gap-1 text-destructive"
            >
              <LogOut className="h-3 w-3" /> Logout
            </button>
          </div>
        </div>
      }
    >
      <></>
    </AuthShell>
  );
}
