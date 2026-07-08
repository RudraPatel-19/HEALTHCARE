import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  ShieldCheck,
  Users,
  LockKeyhole,
  Loader2,
  Phone,
  ArrowRight,
  Globe,
} from "lucide-react";
import { AuthShell } from "@/components/brand";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign In — SmartHealth" },
      {
        name: "description",
        content: "Secure government login to the SmartHealth AI health platform.",
      },
    ],
  }),
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/app" });
  },
  component: LoginPage,
});

type Tab = "password" | "otp";

function LoginPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("password");

  // Password login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  // OTP login state
  const [otpPhone, setOtpPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpVerifyLoading, setOtpVerifyLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  function startCountdown() {
    setCountdown(30);
    const t = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(t);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }

  async function onPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    if (!password) {
      toast.error("Please enter your password");
      return;
    }
    setLoading(true);

    // Clear any leftover demo session storage
    localStorage.removeItem("smarthealth_demo_session");
    localStorage.removeItem("smarthealth_demo_email");
    localStorage.removeItem("smarthealth_demo_name");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      setLoading(false);

      if (error) {
        toast.error(error.message || "Invalid credentials");
        return;
      }

      if (data.session) {
        toast.success("Welcome back to SmartHealth");
        navigate({ to: "/app" });
      } else {
        toast.error("Failed to establish a secure session. Please try again.");
      }
    } catch (err: any) {
      setLoading(false);
      toast.error(err.message || "An unexpected error occurred");
    }
  }

  async function sendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    const phone = otpPhone.trim();
    if (!phone) {
      toast.error("Enter your mobile number or email");
      return;
    }
    setOtpLoading(true);
    let error: any = null;
    if (phone.includes("@")) {
      const res = await supabase.auth.signInWithOtp({ email: phone });
      error = res.error;
    } else {
      const formattedPhone = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;
      const res = await supabase.auth.signInWithOtp({ phone: formattedPhone });
      error = res.error;
    }
    setOtpLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setOtpSent(true);
    startCountdown();
    toast.success("OTP sent! Check your " + (phone.includes("@") ? "email inbox" : "SMS messages"));
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.length < 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }
    setOtpVerifyLoading(true);
    const phone = otpPhone.trim();
    let error: any = null;
    if (phone.includes("@")) {
      const res = await supabase.auth.verifyOtp({ email: phone, token: otpCode, type: "email" });
      error = res.error;
    } else {
      const formattedPhone = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;
      const res = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token: otpCode,
        type: "sms",
      });
      error = res.error;
    }
    setOtpVerifyLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Verified! Redirecting…");
    navigate({ to: "/app" });
  }

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to your SmartHealth government account"
      right={
        <div>
          {/* Tab switcher */}
          <div className="flex rounded-xl border p-1 mb-6">
            <button
              onClick={() => setTab("password")}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${tab === "password" ? "gradient-brand text-white shadow-elevated" : "text-muted-foreground hover:text-foreground"}`}
            >
              <LockKeyhole className="inline h-4 w-4 mr-1.5" />
              Password
            </button>
            <button
              onClick={() => setTab("otp")}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${tab === "otp" ? "gradient-brand text-white shadow-elevated" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Phone className="inline h-4 w-4 mr-1.5" />
              OTP / Phone
            </button>
          </div>

          {tab === "password" && (
            <form className="space-y-4" onSubmit={onPasswordSubmit}>
              <Field label="Official Email" icon={<Mail className="h-4 w-4" />}>
                <input
                  required
                  id="login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="name@gov.in"
                  className="input"
                />
              </Field>
              <Field label="Password" icon={<Lock className="h-4 w-4" />}>
                <div className="relative">
                  <input
                    required
                    id="login-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type={showPw ? "text" : "password"}
                    placeholder="Enter your password"
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </Field>
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked className="accent-[var(--brand-blue)]" />
                  Remember Me
                </label>
                <Link to="/auth/forgot-password" className="text-primary font-medium">
                  Forgot Password?
                </Link>
              </div>
              <button
                id="btn-login"
                type="submit"
                disabled={loading}
                className="w-full rounded-xl gradient-brand py-3 text-white font-semibold shadow-elevated inline-flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LockKeyhole className="h-4 w-4" />
                )}
                Secure Login
              </button>
            </form>
          )}

          {tab === "otp" && (
            <div>
              {!otpSent ? (
                <form className="space-y-4" onSubmit={sendOtp}>
                  <Field label="Mobile Number or Email" icon={<Phone className="h-4 w-4" />}>
                    <input
                      required
                      id="otp-contact"
                      value={otpPhone}
                      onChange={(e) => setOtpPhone(e.target.value)}
                      type="text"
                      placeholder="+91 98765 43210 or name@gov.in"
                      className="input"
                    />
                  </Field>
                  <p className="text-xs text-muted-foreground">
                    We'll send a 6-digit OTP to your registered mobile or official email.
                  </p>
                  <button
                    id="btn-send-otp"
                    type="submit"
                    disabled={otpLoading}
                    className="w-full rounded-xl gradient-brand py-3 text-white font-semibold shadow-elevated inline-flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {otpLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                    Send OTP
                  </button>
                </form>
              ) : (
                <form className="space-y-4" onSubmit={verifyOtp}>
                  <div className="rounded-xl bg-secondary/60 px-4 py-3 text-sm flex items-center justify-between">
                    <span>
                      OTP sent to <strong>{otpPhone}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode("");
                      }}
                      className="text-primary text-xs font-medium"
                    >
                      Change
                    </button>
                  </div>
                  <div>
                    <div className="mb-2 text-sm font-medium text-center">
                      Enter 6-digit verification code
                    </div>
                    <OtpBoxes value={otpCode} onChange={setOtpCode} />
                  </div>
                  <button
                    id="btn-verify-otp"
                    type="submit"
                    disabled={otpVerifyLoading || otpCode.length < 6}
                    className="w-full rounded-xl gradient-brand py-3 text-white font-semibold shadow-elevated inline-flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {otpVerifyLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LockKeyhole className="h-4 w-4" />
                    )}
                    Verify & Login
                  </button>
                  <div className="text-center text-xs text-muted-foreground">
                    Didn't receive?{" "}
                    {countdown > 0 ? (
                      <span className="text-success font-medium">
                        Resend in {String(countdown).padStart(2, "0")}s
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sendOtp()}
                        className="text-primary font-medium"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Link
              to="/auth/language"
              className="w-full rounded-xl border py-3 font-semibold inline-flex items-center justify-center gap-3 hover:bg-secondary"
            >
              <Globe className="h-4 w-4 text-muted-foreground" /> Choose Language
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2">
            {[
              { Icon: Building2, a: "Government", b: "Secure" },
              { Icon: Lock, a: "Encrypted", b: "Login" },
              { Icon: Users, a: "Role-Based", b: "Auth" },
              { Icon: ShieldCheck, a: "SSL", b: "Secured" },
            ].map(({ Icon, a, b }) => (
              <div key={a} className="rounded-xl border bg-secondary/60 p-3 text-center">
                <Icon className="mx-auto h-5 w-5" style={{ color: "var(--brand-green)" }} />
                <div className="mt-1 text-[10px] font-semibold">{a}</div>
                <div className="text-[10px] text-muted-foreground">{b}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center text-sm">
            New here?{" "}
            <Link to="/auth/register" className="text-primary font-semibold">
              Create an account
            </Link>
          </div>
        </div>
      }
    >
      <></>
    </AuthShell>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-center gap-2 text-sm font-medium">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        {label}
      </div>
      {children}
    </label>
  );
}

function OtpBoxes({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const arr = value.padEnd(6, " ").split("").slice(0, 6);

  function handleChange(i: number, v: string) {
    const char = v.slice(-1);
    const next = value.padEnd(6, " ").split("").slice(0, 6);
    next[i] = char;
    onChange(next.join("").trimEnd());
    if (char && char !== " " && i < 5) document.getElementById(`otp-box-${i + 1}`)?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !arr[i]?.trim() && i > 0) {
      document.getElementById(`otp-box-${i - 1}`)?.focus();
    }
  }

  return (
    <div className="flex justify-center gap-2">
      {arr.map((d, i) => (
        <input
          key={i}
          id={`otp-box-${i}`}
          value={d.trim()}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="h-14 w-12 rounded-xl border text-center text-2xl font-semibold focus:border-primary focus:outline-none"
          inputMode="numeric"
          maxLength={1}
          autoComplete={i === 0 ? "one-time-code" : "off"}
        />
      ))}
    </div>
  );
}
