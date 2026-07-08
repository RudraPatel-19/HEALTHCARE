import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/brand";
import { Lock, Loader2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [{ title: "Reset Password — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (pw !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated");
    navigate({ to: "/app" });
  }

  return (
    <AuthShell
      title="Set a New Password"
      subtitle="Choose a strong password for your SmartHealth account."
      right={
        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-medium">
              <Lock className="h-4 w-4 text-muted-foreground" /> New Password
            </div>
            <input
              required
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="input"
              placeholder="Min 6 characters"
            />
          </label>
          <label className="block">
            <div className="mb-1.5 flex items-center gap-2 text-sm font-medium">
              <Lock className="h-4 w-4 text-muted-foreground" /> Confirm Password
            </div>
            <input
              required
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input"
              placeholder="Repeat password"
            />
          </label>
          <button
            disabled={loading}
            className="w-full rounded-xl gradient-brand py-3 font-semibold text-white shadow-elevated inline-flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}{" "}
            Update Password
          </button>
          <div className="text-center text-sm">
            <Link to="/" className="text-primary font-medium">
              ← Back to Login
            </Link>
          </div>
        </form>
      }
    >
      <></>
    </AuthShell>
  );
}
