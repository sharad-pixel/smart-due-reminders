import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileSpreadsheet, X } from "lucide-react";

const DISMISS_KEY = "recouply_ar_aging_guide_dismissed";

const FloatingGuidePromo = () => {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "true");
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "true");
    } catch {
      // The current view still dismisses the promotion without storage.
    }
  };

  if (dismissed) return null;

  return (
    <aside
      aria-label="Free accounts receivable aging report template"
      className="fixed bottom-24 left-4 z-40 w-auto rounded-full border border-primary/20 bg-card/95 shadow-xl backdrop-blur-md motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 sm:left-auto sm:right-4 sm:w-[min(21rem,calc(100vw-2rem))] sm:rounded-2xl"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss free template promotion"
        className="absolute -right-1 -top-1 rounded-full border border-border bg-card p-1 text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground sm:right-2 sm:top-2 sm:border-0 sm:bg-transparent sm:p-1.5 sm:shadow-none"
      >
        <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>
      <Link
        to="/blog/accounts-receivable-aging-report-template"
        aria-label="Open the free AR aging report template guide"
        className="group flex items-center gap-3 rounded-full p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:rounded-2xl sm:p-4 sm:pr-9"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FileSpreadsheet className="h-6 w-6" />
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-primary">Free spreadsheet</span>
          <span className="mt-0.5 block text-sm font-semibold text-foreground">AR aging report template</span>
          <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            Build yours in Excel or Sheets
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
      </Link>
    </aside>
  );
};

export default FloatingGuidePromo;
