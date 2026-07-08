import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/brand";
import { Mail, Send, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/forgot-password")({
  head: () => ({
    meta: [{ title: "Forgot Password — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: ForgotPage,
});

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Silent catch/ignore to prevent email enumeration
    await supabase.auth
      .resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      .catch(() => {});
    setLoading(false);
    setSent(true);
    toast.success("If that email is registered, you'll receive a reset link");
  }

  return (
    <AuthShell
      title="Forgot Your Password?"
      subtitle="We'll email you a secure reset link."
      right={
        <form onSubmit={onSubmit}>
          <div className="rounded-2xl border p-5">
            <label className="text-sm font-medium inline-flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" /> Official Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input mt-2"
              placeholder="name@health.gov.in"
            />
            <button
              disabled={loading}
              className="mt-4 w-full rounded-xl gradient-brand py-3 font-semibold text-white shadow-elevated inline-flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}{" "}
              Send Reset Link
            </button>
            {sent && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-success/40 bg-success/10 p-3 text-sm">
                <Check className="h-5 w-5 text-success" />
                <div>
                  <div className="font-medium text-success">Check your inbox</div>
                  <div className="text-xs text-muted-foreground">
                    If that email is registered, you'll receive a reset link.
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="mt-6 flex justify-between text-sm">
            <Link to="/" className="text-primary font-medium">
              ← Back to Login
            </Link>
            <span className="text-muted-foreground">Contact Administrator</span>
          </div>
        </form>
      }
    >
      <></>
    </AuthShell>
  );
}
