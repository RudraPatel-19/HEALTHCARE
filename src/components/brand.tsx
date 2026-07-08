import { Link } from "@tanstack/react-router";
import { Activity, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import heroImg from "@/assets/auth-hero.jpg";

export function SmartHealthLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-9 w-9" : "h-10 w-10";
  const text = size === "lg" ? "text-4xl" : size === "sm" ? "text-lg" : "text-2xl";
  return (
    <Link to="/" className="flex items-center gap-3">
      <div
        className={`${dims} rounded-xl gradient-brand grid place-items-center text-white shadow-elevated`}
      >
        <Activity className="h-5 w-5" strokeWidth={2.5} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold ${text}`}>
          <span style={{ color: "var(--brand-blue)" }}>Smart</span>
          <span style={{ color: "var(--brand-green)" }}>Health</span>
        </span>
        {size !== "sm" && (
          <span className="text-[11px] tracking-wide text-muted-foreground mt-1">
            AI-Driven Health Centre &amp; Supply Chain Management
          </span>
        )}
      </div>
    </Link>
  );
}

export function GovIndiaEmblem() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="grid h-14 w-14 place-items-center rounded-full border-2 border-foreground/60 text-[9px] font-bold text-foreground/70">
        GoI
      </div>
      <div className="text-center text-[11px] leading-tight">
        <div className="font-semibold">Government</div>
        <div className="font-semibold">of India</div>
      </div>
      <div className="rounded-md bg-[var(--brand-green)] px-2 py-1 text-[10px] font-semibold leading-tight text-white text-center">
        Digital India
        <br />
        Health Mission
      </div>
    </div>
  );
}

export function SecurityChip({ label = "Secure Access" }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl border bg-success/10 px-3 py-2">
      <ShieldCheck className="h-5 w-5 text-success" />
      <div className="text-xs leading-tight">
        <div className="font-semibold text-success">Secure</div>
        <div className="text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
  right,
  topRight,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  right: ReactNode;
  topRight?: ReactNode;
}) {
  return (
    <div className="min-h-screen auth-hero-bg relative">
      {/* Top-right badge outside card */}
      <div className="absolute right-6 top-6 z-10 hidden lg:block">
        {topRight ?? <GovIndiaEmblem />}
      </div>

      <div className="mx-auto grid min-h-screen max-w-[1440px] gap-8 px-6 py-8 lg:grid-cols-[1fr_600px] lg:pr-28">
        {/* Left hero */}
        <div className="hidden lg:flex flex-col justify-between">
          <SmartHealthLogo size="lg" />
          <div>
            <h1 className="font-display text-5xl font-bold leading-tight">
              Smarter <span style={{ color: "var(--brand-blue)" }}>Healthcare.</span>
              <br />
              Stronger <span style={{ color: "var(--brand-green)" }}>Communities.</span>
            </h1>
            <p className="mt-4 max-w-lg text-muted-foreground">
              AI-powered monitoring, efficient supply chain, real-time insights, and better health
              outcomes for every district.
            </p>
            <div className="mt-6 overflow-hidden rounded-3xl border bg-panel/70 shadow-elevated">
              <img
                src={heroImg}
                alt="Healthcare workers, district hospital, ambulance, delivery drone and medical supplies illustration"
                width={1024}
                height={1024}
                className="w-full h-auto max-h-[420px] object-cover"
              />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 max-w-2xl sm:grid-cols-4">
              {[
                ["AI-Powered Insights", "Predictive analytics"],
                ["Real-time Monitoring", "Live tracking"],
                ["Smart Inventory", "Automated tracking"],
                ["Better Healthcare", "Data-driven"],
              ].map(([t, d]) => (
                <div key={t} className="rounded-xl border bg-panel/80 backdrop-blur p-3">
                  <div className="text-xs font-semibold">{t}</div>
                  <div className="text-[10px] text-muted-foreground">{d}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>© 2026 SmartHealth</span>
            <span>·</span>
            <span>Government Healthcare Digital Platform</span>
            <span>·</span>
            <Link to="/legal/terms" className="hover:text-foreground">
              Terms
            </Link>
            <Link to="/legal/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link to="/legal/ip" className="hover:text-foreground">
              IP
            </Link>
          </div>
        </div>

        {/* Right card */}
        <div className="flex items-center">
          <div className="w-full rounded-3xl bg-panel shadow-elevated border p-8">
            <div className="flex items-start justify-between gap-4">
              <SmartHealthLogo size="sm" />
              <div className="lg:hidden">
                <GovIndiaEmblem />
              </div>
            </div>
            <div className="mt-6 text-center">
              <h2 className="font-display text-3xl font-bold">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            </div>
            <div className="mt-6">{right ?? children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
