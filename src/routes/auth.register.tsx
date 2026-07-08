import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthShell } from "@/components/brand";
import { UserPlus, Loader2, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { validateSignupServer } from "../lib/auth-validation.server";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Register — SmartHealth" },
      { name: "description", content: "Create your SmartHealth healthcare professional account." },
    ],
  }),
  component: RegisterPage,
});

function checkStrength(p: string) {
  const criteria = {
    length: p.length >= 8,
    upper: /[A-Z]/.test(p),
    lower: /[a-z]/.test(p),
    number: /[0-9]/.test(p),
    special: /[^A-Za-z0-9]/.test(p),
  };
  const score = Object.values(criteria).filter(Boolean).length;
  return { score, criteria };
}

function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [values, setValues] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    role: "doctor",
    department: "",
    centre: "",
    district: "",
  });

  const set =
    (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues({ ...values, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (values.password !== values.confirm) {
      toast.error(t("Passwords do not match"));
      return;
    }
    const { score } = checkStrength(values.password);
    if (score < 5) {
      toast.error(t("Password is not strong enough. Please satisfy all guidelines."));
      return;
    }
    setLoading(true);

    // Clear any leftover demo session storage
    localStorage.removeItem("smarthealth_demo_session");
    localStorage.removeItem("smarthealth_demo_email");
    localStorage.removeItem("smarthealth_demo_name");

    try {
      const sanitized = await validateSignupServer({ data: values });
      const { data, error } = await supabase.auth.signUp({
        email: sanitized.email,
        password: sanitized.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            full_name: sanitized.full_name,
            phone: sanitized.phone,
            language: "en",
            role: sanitized.role,
          },
        },
      });
      setLoading(false);

      if (error) {
        toast.error(error.message);
        return;
      }

      if (data.session) {
        toast.success(t("Account created — welcome!"));
        navigate({ to: "/auth/language" });
      } else {
        toast.success(
          t("Registration successful! Please check your email to verify your account."),
        );
        navigate({ to: "/" });
      }
    } catch (err: any) {
      setLoading(false);
      toast.error(err.message || "Invalid signup details");
    }
  }

  const { score: passScore, criteria: passCriteria } = checkStrength(values.password);

  return (
    <AuthShell
      title={t("Create an account")}
      subtitle={t("Register using official details")}
      right={
        <form className="space-y-6" onSubmit={onSubmit}>
          <Section n={1} title={t("Personal Information")}>
            <TwoCol>
              <F label={t("Full Name")}>
                <input
                  required
                  value={values.full_name}
                  onChange={set("full_name")}
                  className="input"
                  placeholder="Enter full name"
                />
              </F>
              <F label={t("Mobile Number")}>
                <input
                  value={values.phone}
                  onChange={set("phone")}
                  className="input"
                  placeholder="+91 98765 43210"
                />
              </F>
              <F label={t("Official Email")}>
                <input
                  required
                  type="email"
                  value={values.email}
                  onChange={set("email")}
                  className="input"
                  placeholder="name@health.gov.in"
                />
              </F>
              <F label={t("Designation")}>
                <input
                  value={values.department}
                  onChange={set("department")}
                  className="input"
                  placeholder="e.g. Chief Medical Officer"
                />
              </F>
            </TwoCol>
          </Section>
          <Section n={2} title={t("Professional Information")}>
            <TwoCol>
              <F label={t("Role")}>
                <select value={values.role} onChange={set("role")} className="input">
                  <option value="super_admin">{t("Super Admin")}</option>
                  <option value="district_admin">{t("District Admin")}</option>
                  <option value="hospital_admin">{t("Hospital Admin")}</option>
                  <option value="doctor">{t("Doctor")}</option>
                  <option value="nurse">{t("Nurse")}</option>
                  <option value="pharmacist">{t("Pharmacist")}</option>
                  <option value="lab_technician">{t("Laboratory Technician")}</option>
                  <option value="receptionist">{t("Receptionist")}</option>
                  <option value="health_worker">{t("Health Worker")}</option>
                  <option value="patient">{t("Patient")}</option>
                </select>
              </F>
              <F label={t("Assigned Health Centre")}>
                <input
                  value={values.centre}
                  onChange={set("centre")}
                  className="input"
                  placeholder="PHC / CHC / Hospital name"
                />
              </F>
              <F label="District">
                <input
                  value={values.district}
                  onChange={set("district")}
                  className="input"
                  placeholder="District"
                />
              </F>
            </TwoCol>
          </Section>
          <Section n={3} title="Account Password">
            <TwoCol>
              <F label={t("Password")}>
                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={values.password}
                    onChange={set("password")}
                    className="input w-full pr-10"
                    placeholder="Min 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </F>
              <F label="Confirm Password">
                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={values.confirm}
                    onChange={set("confirm")}
                    className="input w-full pr-10"
                    placeholder="Repeat password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </F>
            </TwoCol>

            {/* Password Strength Indicator Widget */}
            {values.password && (
              <div className="mt-3 space-y-2 rounded-xl border bg-secondary/30 p-3 text-xs">
                <div className="flex items-center justify-between font-semibold">
                  <span>Password Security Strength:</span>
                  <span
                    className={
                      passScore <= 2
                        ? "text-destructive"
                        : passScore <= 4
                          ? "text-warning"
                          : "text-success"
                    }
                  >
                    {passScore <= 2 ? "Weak" : passScore <= 4 ? "Medium" : "Strong"}
                  </span>
                </div>
                {/* Visual score meter bar */}
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        idx <= passScore
                          ? passScore <= 2
                            ? "bg-destructive"
                            : passScore <= 4
                              ? "bg-warning"
                              : "bg-success"
                          : "bg-border"
                      }`}
                    />
                  ))}
                </div>
                {/* Criteria checkboxes */}
                <div className="grid grid-cols-2 gap-1 mt-2 text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    {passCriteria.length ? (
                      <CheckCircle2 className="h-3 w-3 text-success" />
                    ) : (
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span>Min 8 characters</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {passCriteria.upper ? (
                      <CheckCircle2 className="h-3 w-3 text-success" />
                    ) : (
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span>Uppercase letter</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {passCriteria.lower ? (
                      <CheckCircle2 className="h-3 w-3 text-success" />
                    ) : (
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span>Lowercase letter</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {passCriteria.number ? (
                      <CheckCircle2 className="h-3 w-3 text-success" />
                    ) : (
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span>Number digit</span>
                  </div>
                  <div className="flex items-center gap-1 col-span-2">
                    {passCriteria.special ? (
                      <CheckCircle2 className="h-3 w-3 text-success" />
                    ) : (
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span>Special character (symbol)</span>
                  </div>
                </div>
              </div>
            )}
          </Section>
          <label className="flex items-center gap-2 text-sm">
            <input required type="checkbox" /> I agree to the Terms & Privacy Policy
          </label>
          <button
            disabled={loading}
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl gradient-brand py-3 font-semibold text-white shadow-elevated disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}{" "}
            {t("Create an account")}
          </button>
          <div className="text-center text-sm">
            Already have an account?{" "}
            <Link to="/" className="text-primary font-semibold">
              {t("Sign In")}
            </Link>
          </div>
        </form>
      }
    >
      <></>
    </AuthShell>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-full gradient-brand text-xs font-bold text-white">
          {n}
        </span>
        <h3 className="font-semibold">{title}</h3>
      </div>
      {children}
    </div>
  );
}
function TwoCol({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-xs font-medium">{label}</div>
      {children}
    </label>
  );
}
