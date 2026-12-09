import { createRoot } from "react-dom/client";
import { analytics } from "@heycatch/sdk";
import { supabase } from "@/integrations/supabase/client";
import { canTrack, onConsentChange, readChoice, saveChoices } from "@/lib/consent";
import App from "./App.tsx";
import "./index.css";

// Preserve answers from the existing banner when adopting per-purpose consent.
try {
  const previous = JSON.parse(localStorage.getItem("recouply_cookie_consent") ?? "null");
  if (previous && typeof previous.analytics === "boolean" && readChoice("analytics") === null) {
    saveChoices({ analytics: previous.analytics ? "granted" : "denied" });
  }
  if (previous && typeof previous.marketing === "boolean" && readChoice("advertising") === null) {
    saveChoices({ advertising: previous.marketing ? "granted" : "denied" });
  }
} catch {
  // Unreadable preferences never grant permission.
}

analytics.init({
  projectKey: "hck_pk_mOXRNyxxerKcOFv4HqL_qzNlSI2IRHJj",
  install: { framework: "vite-react", frameworkVersion: "18", agent: "lovable" },
  optOutCapturingByDefault: true,
});

let consentRevision = 0;
async function syncAnalyticsConsent() {
  const revision = ++consentRevision;
  const allowed = await canTrack("analytics");
  if (revision !== consentRevision) return;
  if (!allowed) {
    analytics.optOutCapturing();
    analytics.resetIdentity();
    return;
  }
  analytics.optInCapturing();
  const { data: { session } } = await supabase.auth.getSession();
  if (revision !== consentRevision || readChoice("analytics") !== "granted") return;
  if (session?.user) {
    analytics.setIdentity(session.user.id, {
      email: session.user.email,
      name: session.user.user_metadata?.name ?? session.user.user_metadata?.full_name,
    }, { signup_date: session.user.created_at });
  }
}

const stopConsentListener = onConsentChange(() => { void syncAnalyticsConsent(); });
void syncAnalyticsConsent();
const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    analytics.resetIdentity();
  } else if ((event === "SIGNED_IN" || event === "INITIAL_SESSION" || event === "USER_UPDATED") && session && readChoice("analytics") === "granted") {
    analytics.setIdentity(session.user.id, {
      email: session.user.email,
      name: session.user.user_metadata?.name ?? session.user.user_metadata?.full_name,
    }, { signup_date: session.user.created_at });
  }
});
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopConsentListener();
    subscription.unsubscribe();
  });
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
