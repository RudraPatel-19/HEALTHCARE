import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { SmartHealthLogo } from "@/components/brand";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/legal")({
  component: LegalLayout,
});

function LegalLayout() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 sm:px-8 max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <SmartHealthLogo />
            <span className="hidden sm:inline-block ml-2 text-xs font-bold uppercase tracking-wider text-muted-foreground border-l pl-2 border-border">
              {t("Legal & Compliance")}
            </span>
          </div>
          <nav className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("Back to Home")}
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container px-4 sm:px-8 py-10 max-w-3xl mx-auto">
        <div className="mb-8 flex items-center justify-center">
          <div className="inline-flex items-center justify-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            <ShieldCheck className="mr-1.5 h-4 w-4" />
            {t("Official Documentation")}
          </div>
        </div>
        <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-h1:text-3xl prose-h2:text-xl prose-a:text-primary hover:prose-a:text-primary/80">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 mt-12 bg-muted/20">
        <div className="container flex flex-col items-center justify-center gap-4 px-4 max-w-5xl mx-auto md:flex-row md:justify-between text-center md:text-left">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} SmartHealth Enterprise. {t("All rights reserved.")}
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link
              to="/legal/terms"
              className="hover:text-foreground hover:underline transition-colors"
            >
              {t("Terms")}
            </Link>
            <Link
              to="/legal/privacy"
              className="hover:text-foreground hover:underline transition-colors"
            >
              {t("Privacy")}
            </Link>
            <Link
              to="/legal/ip"
              className="hover:text-foreground hover:underline transition-colors"
            >
              {t("Intellectual Property")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
