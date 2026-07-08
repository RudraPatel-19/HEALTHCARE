import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AuthShell } from "@/components/brand";
import { Globe, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/language")({
  head: () => ({
    meta: [{ title: "Choose Language — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: LanguagePage,
});

const LANGS = [
  { native: "English", en: "English", code: "en" },
  { native: "हिन्दी", en: "Hindi", code: "hi" },
  { native: "ગુજરાતી", en: "Gujarati", code: "gu" },
  { native: "मराठी", en: "Marathi", code: "mr" },
  { native: "বাংলা", en: "Bengali", code: "bn" },
  { native: "தமிழ்", en: "Tamil", code: "ta" },
  { native: "తెలుగు", en: "Telugu", code: "te" },
  { native: "ಕನ್ನಡ", en: "Kannada", code: "kn" },
  { native: "മലയാളം", en: "Malayalam", code: "ml" },
  { native: "ਪੰਜਾਬੀ", en: "Punjabi", code: "pa" },
  { native: "ଓଡ଼ିଆ", en: "Odia", code: "or" },
  { native: "অসমীয়া", en: "Assamese", code: "as" },
];

function LanguagePage() {
  const navigate = useNavigate();
  const [sel, setSel] = useState(0);
  const [saving, setSaving] = useState(false);

  async function handleContinue() {
    setSaving(true);
    try {
      const lang = LANGS[sel].code;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("profiles").update({ language: lang }).eq("id", user.id);
      }
      localStorage.setItem("smarthealth_lang", lang);
      toast.success(`Language set to ${LANGS[sel].en}`);
    } catch {
      // Non-fatal — proceed
    } finally {
      setSaving(false);
      navigate({ to: "/auth/role" });
    }
  }

  return (
    <AuthShell
      title="Choose Your Language"
      subtitle="Select your preferred language for the SmartHealth platform. You can change it anytime in Settings."
      right={
        <div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {LANGS.map(({ native, en }, i) => (
              <button
                key={en}
                id={`lang-${en.toLowerCase()}`}
                onClick={() => setSel(i)}
                className={`flex items-center justify-between rounded-xl border-2 px-3 py-3 text-left transition ${sel === i ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"}`}
              >
                <div>
                  <div className="text-sm font-semibold">{native}</div>
                  <div className="text-[11px] text-muted-foreground">{en}</div>
                </div>
                <div
                  className={`grid h-5 w-5 place-items-center rounded-full ${sel === i ? "bg-primary text-white" : "border"}`}
                >
                  {sel === i && <Check className="h-3 w-3" />}
                </div>
              </button>
            ))}
          </div>

          <button
            id="btn-lang-continue"
            onClick={handleContinue}
            disabled={saving}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl gradient-brand py-3 font-semibold text-white shadow-elevated disabled:opacity-70"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
            Continue in {LANGS[sel].en}
          </button>

          <div className="mt-3 text-center text-xs text-muted-foreground">
            Secure · Reliable · Accessible · For Every Healthcare Professional
          </div>

          <div className="mt-3 text-center">
            <Link to="/" className="text-xs text-primary font-medium">
              ← Back to Login
            </Link>
          </div>
        </div>
      }
    >
      <></>
    </AuthShell>
  );
}
