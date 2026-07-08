import { Link, Outlet, useRouterState, redirect, useNavigate } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Building2,
  Package,
  Brain,
  Shuffle,
  BedDouble,
  UserCheck,
  Users,
  FlaskConical,
  Mic,
  Bot,
  Siren,
  Calendar,
  MessageSquareWarning,
  Bell,
  FileBarChart,
  Map,
  PieChart,
  Settings,
  ShieldCheck,
  WifiOff,
  Sparkles,
  Search,
  Sun,
  Maximize2,
  ChevronDown,
  LogOut,
  User,
  Plug,
  Activity,
} from "lucide-react";
import { SmartHealthLogo } from "@/components/brand";
import { LogoutModal } from "@/components/logout-modal";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, initials, useMyRoles } from "@/hooks/use-auth";
import { useInactivityTimeout } from "@/hooks/use-inactivity";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [{ title: "Dashboard — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  ssr: false,
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/" });
  },
  component: AppLayout,
});

export const NAV_GROUPS: {
  label: string;
  items: { to: string; label: string; Icon: any; badge?: string }[];
}[] = [
  {
    label: "Overview",
    items: [
      { to: "/app", label: "Dashboard", Icon: LayoutDashboard },
      { to: "/app/centres", label: "Health Centres", Icon: Building2 },
      { to: "/app/inventory", label: "Medicine Inventory", Icon: Package, badge: "AI" },
      { to: "/app/forecasting", label: "AI Forecasting", Icon: Brain },
      { to: "/app/redistribution", label: "Redistribution", Icon: Shuffle },
    ],
  },
  {
    label: "Clinical",
    items: [
      { to: "/app/beds", label: "Bed Management", Icon: BedDouble },
      { to: "/app/patients", label: "Patients", Icon: User },
      { to: "/app/attendance", label: "Doctor Attendance", Icon: UserCheck },
      { to: "/app/footfall", label: "Patient Footfall", Icon: Users },
      { to: "/app/lab", label: "Laboratory", Icon: FlaskConical },
      { to: "/app/appointments", label: "Appointments", Icon: Calendar },
    ],
  },
  {
    label: "AI & Emergency",
    items: [
      { to: "/app/voice", label: "Voice AI", Icon: Mic },
      { to: "/app/assistant", label: "AI Assistant", Icon: Bot, badge: "New" },
      { to: "/app/emergency", label: "Emergency SOS", Icon: Siren },
      { to: "/app/complaints", label: "Complaints", Icon: MessageSquareWarning },
      { to: "/app/alerts", label: "Alerts", Icon: Bell },
    ],
  },
  {
    label: "Insights",
    items: [
      { to: "/app/reports", label: "Reports", Icon: FileBarChart },
      { to: "/app/maps", label: "Maps & GIS", Icon: Map },
      { to: "/app/analytics", label: "Analytics", Icon: PieChart },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/app/admin", label: "Admin Panel", Icon: ShieldCheck },
      { to: "/app/integrations", label: "Integrations", Icon: Plug, badge: "Hub" },
      { to: "/app/monitoring", label: "SRE Dashboard", Icon: Activity },
      { to: "/app/offline", label: "Offline Sync", Icon: WifiOff },
      { to: "/app/settings", label: "Settings", Icon: Settings },
      { to: "/app/profile", label: "Profile", Icon: Users },
    ],
  },
];

function isTabVisible(to: string, role: string): boolean {
  if (!role) return true;
  if (role === "super_admin" || role === "admin") return true;

  switch (to) {
    case "/app":
    case "/app/appointments":
    case "/app/assistant":
    case "/app/emergency":
    case "/app/complaints":
    case "/app/alerts":
    case "/app/offline":
    case "/app/settings":
    case "/app/profile":
      return true; // Everyone can see these core/user pages

    case "/app/admin":
    case "/app/integrations":
    case "/app/monitoring":
      return ["district_admin"].includes(role);

    case "/app/centres":
    case "/app/footfall":
    case "/app/reports":
    case "/app/analytics":
    case "/app/attendance":
      return ["district_admin", "hospital_admin", "receptionist"].includes(role);

    case "/app/inventory":
      return ["district_admin", "hospital_admin", "pharmacist", "nurse", "doctor"].includes(role);

    case "/app/forecasting":
    case "/app/redistribution":
      return ["district_admin", "hospital_admin", "pharmacist"].includes(role);

    case "/app/beds":
      return ["hospital_admin", "doctor", "nurse", "receptionist"].includes(role);

    case "/app/patients":
      return [
        "hospital_admin",
        "doctor",
        "nurse",
        "lab_technician",
        "pharmacist",
        "health_worker",
        "receptionist",
      ].includes(role);

    case "/app/lab":
      return ["hospital_admin", "doctor", "nurse", "lab_technician"].includes(role);

    case "/app/voice":
      return ["hospital_admin", "doctor", "nurse", "health_worker", "receptionist"].includes(role);

    case "/app/maps":
      return ["district_admin", "health_worker", "hospital_admin"].includes(role);

    default:
      return false; // Fail-secure for any new undocumented routes
  }
}

function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [isOffline, setIsOffline] = useState(
    typeof window !== "undefined" ? !navigator.onLine : false,
  );
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { data: profile } = useProfile();
  const { data: roles } = useMyRoles();
  const activeRole = roles?.[0] || localStorage.getItem("smarthealth_demo_role") || "doctor";

  const navigate = useNavigate();
  useInactivityTimeout();
  const name = profile?.full_name ?? "SmartHealth User";
  const centre = (profile as any)?.health_centres?.name ?? t("District General Hospital");
  const avatarUrl = (profile as any)?.avatar_url;

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-panel lg:flex">
        <div className="px-5 py-5 border-b">
          <SmartHealthLogo />
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {NAV_GROUPS.map((g) => {
            const visibleItems = g.items.filter(({ to }) => isTabVisible(to, activeRole));
            if (visibleItems.length === 0) return null;
            return (
              <div key={g.label}>
                <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t(g.label)}
                </div>
                <div className="space-y-0.5">
                  {visibleItems.map(({ to, label, Icon, badge }) => {
                    const active = pathname === to || (to !== "/app" && pathname.startsWith(to));
                    return (
                      <Link
                        key={to}
                        to={to}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${active ? "gradient-brand text-white shadow-elevated" : "text-foreground/80 hover:bg-secondary"}`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="flex-1">{t(label)}</span>
                        {badge && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${active ? "bg-white/20" : "bg-primary/10 text-primary"}`}
                          >
                            {badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center gap-3 rounded-xl bg-secondary p-2">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="h-8 w-8 rounded-full object-cover border border-primary"
              />
            ) : (
              <div className="grid h-8 w-8 place-items-center rounded-full gradient-brand text-white text-xs font-bold">
                {initials(name)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="truncate text-xs font-semibold">{name}</div>
              <div className="truncate text-[10px] text-muted-foreground">{centre}</div>
            </div>
            <button
              onClick={() => setLogoutOpen(true)}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-panel/80 px-4 backdrop-blur lg:px-8">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input placeholder={t("Search medicines, centres, patients…")} className="input pl-9" />
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-xl border hover:bg-secondary">
            <Sun className="h-4 w-4" />
          </button>
          <button
            onClick={() => navigate({ to: "/app/alerts" })}
            className="relative grid h-10 w-10 place-items-center rounded-xl border hover:bg-secondary"
          >
            <Bell className="h-4 w-4" />
          </button>
          <button className="grid h-10 w-10 place-items-center rounded-xl border hover:bg-secondary">
            <Maximize2 className="h-4 w-4" />
          </button>
          <Link
            to="/app/profile"
            className="flex items-center gap-2 rounded-xl border pl-1 pr-3 py-1 hover:bg-secondary"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="h-8 w-8 rounded-full object-cover border border-primary"
              />
            ) : (
              <div className="grid h-8 w-8 place-items-center rounded-full gradient-brand text-white text-xs font-bold">
                {initials(name)}
              </div>
            )}
            <div className="hidden sm:block leading-none text-left">
              <div className="text-xs font-semibold">{name}</div>
              <div className="text-[10px] text-muted-foreground">{centre}</div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
        </header>

        {isOffline && (
          <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-2.5 text-center text-xs font-medium text-destructive flex items-center justify-center gap-2 animate-pulse">
            <WifiOff className="h-4 w-4" />
            <span>
              {t(
                "You are currently working offline. All data will be saved locally and synchronized automatically once network connection is restored.",
              )}
            </span>
          </div>
        )}
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
        <footer className="border-t bg-panel px-8 py-4 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
          <div>{t("SmartHealth © 2026 · Government Healthcare Digital Platform")}</div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-success" /> {t("Backend: Online")}
            </span>
            <span>v1.0.0</span>
          </div>
        </footer>
      </div>
      <LogoutModal open={logoutOpen} onClose={() => setLogoutOpen(false)} />
    </div>
  );
}
