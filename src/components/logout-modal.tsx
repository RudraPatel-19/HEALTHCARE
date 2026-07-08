import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  LogOut,
  X,
  AlertTriangle,
  ShieldCheck,
  Lock,
  Building2,
  FileCheck,
  CheckCircle2,
  Home,
  LogIn,
  Loader2,
} from "lucide-react";
import { SmartHealthLogo } from "@/components/brand";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, initials } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";

export function LogoutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  if (!open) return null;

  const name = profile?.full_name ?? "SmartHealth User";
  const centre = (profile as any)?.health_centres?.name ?? "No centre assigned";

  async function doLogout() {
    setLoading(true);
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setLoading(false);
    setDone(true);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-panel p-6 shadow-elevated">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border hover:bg-secondary"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex justify-center">
          <SmartHealthLogo size="sm" />
        </div>

        {!done ? (
          <>
            <div className="mt-4 grid place-items-center">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-destructive/10">
                <LogOut className="h-8 w-8 text-destructive" />
              </div>
            </div>
            <h3 className="mt-3 text-center text-xl font-bold">Confirm Logout</h3>
            <p className="text-center text-sm text-muted-foreground">
              Are you sure you want to sign out of your SmartHealth account?
            </p>

            <div className="mt-4 rounded-2xl border p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full gradient-brand text-white font-bold">
                  {initials(name)}
                </div>
                <div>
                  <div className="font-semibold text-sm">{name}</div>
                  <div className="text-[11px] text-muted-foreground">{centre}</div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <ul className="space-y-1">
                  <li>Unsaved changes may be lost.</li>
                  <li>Your session will end securely.</li>
                  <li>You'll need to log in again to access SmartHealth.</li>
                </ul>
              </div>
            </div>

            <button
              onClick={doLogout}
              disabled={loading}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-destructive py-3 font-semibold text-white shadow-elevated disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}{" "}
              Logout Securely
            </button>
            <button
              onClick={onClose}
              className="mt-2 w-full rounded-xl border py-3 text-sm font-medium hover:bg-secondary"
            >
              Cancel
            </button>

            <div className="mt-4 grid grid-cols-4 gap-2 rounded-xl border bg-secondary/50 p-3">
              {[
                { I: Lock, l: "Secure Session" },
                { I: ShieldCheck, l: "Encrypted Logout" },
                { I: Building2, l: "Gov Standards" },
                { I: FileCheck, l: "Protected Data" },
              ].map(({ I, l }) => (
                <div key={l} className="text-center">
                  <I className="mx-auto h-4 w-4 text-success" />
                  <div className="mt-1 text-[9px] font-medium leading-tight">{l}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="mt-4 grid place-items-center">
              <div className="grid h-20 w-20 place-items-center rounded-full bg-success/15">
                <CheckCircle2 className="h-12 w-12 text-success" />
              </div>
            </div>
            <h3 className="mt-4 text-center text-xl font-bold">
              You have been logged out successfully!
            </h3>
            <p className="mt-1 text-center text-sm text-muted-foreground">
              Thank you for using SmartHealth. Your session has ended securely.
            </p>
            <button
              onClick={() => {
                onClose();
                setDone(false);
                navigate({ to: "/", replace: true });
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl gradient-brand py-3 font-semibold text-white shadow-elevated"
            >
              <LogIn className="h-4 w-4" /> Login Again
            </button>
            <button
              onClick={() => {
                onClose();
                setDone(false);
                navigate({ to: "/", replace: true });
              }}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium hover:bg-secondary"
            >
              <Home className="h-4 w-4" /> Return to Home
            </button>
          </>
        )}
      </div>
    </div>
  );
}
