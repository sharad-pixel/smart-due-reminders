import { useEffect, useCallback, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

/**
 * Enterprise-grade session timeout management
 * Compliant with PCI-DSS 8.1.8 and FFIEC guidelines:
 * - 30-minute idle timeout
 * - 12-hour absolute session timeout
 * - Stable expired-session dialog until sign-in navigation
 * - Activity tracking on user interactions
 */

// Idle timeout: 30 minutes
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
// Absolute session timeout: 12 hours
const ABSOLUTE_TIMEOUT_MS = 12 * 60 * 60 * 1000;
// Debounce activity updates (avoid flooding)
const ACTIVITY_DEBOUNCE_MS = 60 * 1000;

const ACTIVITY_EVENTS = [
  "mousedown",
  "keydown",
  "scroll",
  "touchstart",
  "mousemove",
] as const;

const STORAGE_KEY_LAST_ACTIVITY = "recouply_last_activity";
const STORAGE_KEY_SESSION_START = "recouply_session_start";

export interface SessionTimeoutState {
  isWarningVisible: boolean;
  secondsRemaining: number;
  sessionStartedAt: number | null;
  lastActivityAt: number;
  extendSession: () => void;
}

export function useSessionTimeout(enabled = true): SessionTimeoutState {
  const navigate = useNavigate();
  const [isWarningVisible, setIsWarningVisible] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(120);
  const lastActivityRef = useRef<number>(Date.now());
  const sessionStartRef = useRef<number | null>(null);
  const debounceRef = useRef<number>(0);
  const warningToastRef = useRef<string | number | null>(null);
  const initRef = useRef(false);
  const expiredRef = useRef(false);
  const signingOutRef = useRef(false);

  // Record user activity
  const recordActivity = useCallback(() => {
    // An expired session cannot be revived by touching the dialog or another tab.
    if (expiredRef.current || signingOutRef.current) return;
    const now = Date.now();
    // Debounce to avoid performance issues
    if (now - debounceRef.current < 1000) return;
    debounceRef.current = now;
    lastActivityRef.current = now;
    localStorage.setItem(STORAGE_KEY_LAST_ACTIVITY, String(now));

    // If warning was showing and user is active, dismiss it
    if (isWarningVisible) {
      setIsWarningVisible(false);
      if (warningToastRef.current) {
        toast.dismiss(warningToastRef.current);
        warningToastRef.current = null;
      }
    }
  }, [isWarningVisible]);

  // "Login" handler on the Timed Out dialog — sign out cleanly and route to /login.
  const extendSession = useCallback(async () => {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    if (warningToastRef.current) {
      toast.dismiss(warningToastRef.current);
      warningToastRef.current = null;
    }
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      localStorage.removeItem(STORAGE_KEY_LAST_ACTIVITY);
      localStorage.removeItem(STORAGE_KEY_SESSION_START);
      navigate("/login", { replace: true });
      sessionStartRef.current = null;
      expiredRef.current = false;
      signingOutRef.current = false;
      setIsWarningVisible(false);
    } catch (e) {
      console.error("Sign out on timeout failed:", e);
      signingOutRef.current = false;
      toast.error("Unable to sign out. Please try again.");
    }
  }, [navigate]);

  // Force logout
  const forceLogout = useCallback(
    async (reason: string) => {
      try {
        // Log the timeout event
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          await supabase.from("audit_logs").insert({
            user_id: user.id,
            action_type: "session_timeout",
            resource_type: "session",
            metadata: { reason, idle_timeout_minutes: IDLE_TIMEOUT_MS / 60000 },
          });
        }
      } catch (e) {
        console.error("Failed to log session timeout:", e);
      }

      localStorage.removeItem(STORAGE_KEY_LAST_ACTIVITY);
      localStorage.removeItem(STORAGE_KEY_SESSION_START);
      await supabase.auth.signOut();
      navigate("/", { replace: true });
      toast.error(
        reason === "absolute_timeout"
          ? "Session expired. Maximum session duration reached. Please sign in again."
          : "Session expired due to inactivity. Please sign in again.",
      );
    },
    [navigate],
  );

  // Initialize session start tracking
  useEffect(() => {
    if (!enabled) return;

    const now = Date.now();

    // Restore last activity from localStorage (cross-tab sync)
    const storedActivity = localStorage.getItem(STORAGE_KEY_LAST_ACTIVITY);
    if (storedActivity) {
      const parsed = parseInt(storedActivity, 10);
      if (Number.isFinite(parsed) && parsed <= now) {
        lastActivityRef.current = parsed;
      } else {
        // Ignore malformed or future timestamps, not genuinely expired sessions.
        lastActivityRef.current = now;
        localStorage.setItem(STORAGE_KEY_LAST_ACTIVITY, String(now));
      }
    }

    // Preserve expired timestamps across reloads so hard limits cannot reset.
    const storedStart = localStorage.getItem(STORAGE_KEY_SESSION_START);
    if (storedStart) {
      const parsed = parseInt(storedStart, 10);
      if (Number.isFinite(parsed) && parsed <= now) {
        sessionStartRef.current = parsed;
      } else {
        // Discard invalid timestamps only.
        sessionStartRef.current = null;
        localStorage.removeItem(STORAGE_KEY_SESSION_START);
      }
    }

    // Listen for auth state to set session start
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
        if (expiredRef.current || signingOutRef.current) return;
        const eventNow = Date.now();
        // SIGNED_IN can also fire on tab focus; it is not necessarily a new login.
        if (sessionStartRef.current !== null) return;
        // For fresh SIGNED_IN or when no valid session start exists
        sessionStartRef.current = eventNow;
        lastActivityRef.current = eventNow;
        localStorage.setItem(STORAGE_KEY_SESSION_START, String(eventNow));
        localStorage.setItem(STORAGE_KEY_LAST_ACTIVITY, String(eventNow));
      } else if (event === "SIGNED_OUT") {
        sessionStartRef.current = null;
        localStorage.removeItem(STORAGE_KEY_SESSION_START);
        localStorage.removeItem(STORAGE_KEY_LAST_ACTIVITY);
        if (!signingOutRef.current) {
          expiredRef.current = false;
          setIsWarningVisible(false);
        }
      }
    });

    initRef.current = true;
    return () => {
      initRef.current = false;
      subscription.unsubscribe();
    };
  }, [enabled]);

  // Attach activity listeners
  useEffect(() => {
    if (!enabled) return;

    ACTIVITY_EVENTS.forEach((event) =>
      document.addEventListener(event, recordActivity, { passive: true }),
    );

    return () => {
      ACTIVITY_EVENTS.forEach((event) =>
        document.removeEventListener(event, recordActivity),
      );
    };
  }, [enabled, recordActivity]);

  // Periodic timeout check
  useEffect(() => {
    if (!enabled) return;

    // Use a fast 1s tick so the countdown updates smoothly and logout fires promptly.
    let checking = false;
    let disposed = false;
    const interval = setInterval(async () => {
      // Don't check until init has loaded localStorage values
      if (!initRef.current || expiredRef.current || signingOutRef.current || checking) return;

      checking = true;
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (disposed || expiredRef.current || signingOutRef.current) return;

      // No active session — make sure any stale warning is hidden and skip checks.
      if (!session) {
        if (isWarningVisible) setIsWarningVisible(false);
        return;
      }

      const now = Date.now();
      const lastActivity = lastActivityRef.current;
      const sessionStart = sessionStartRef.current;

      // Absolute timeout (12 hours) — show the Timed Out dialog and stop.
      // The user clicks "Login" to sign out and route to /login themselves.
      if (sessionStart && now - sessionStart >= ABSOLUTE_TIMEOUT_MS) {
        expiredRef.current = true;
        if (!isWarningVisible) setIsWarningVisible(true);
        return;
      }

      const idleTime = now - lastActivity;

      // Idle timeout (30 minutes) — show the Timed Out dialog instead of
      // silently logging out. The user clicks "Login" to complete sign out.
      if (idleTime >= IDLE_TIMEOUT_MS) {
        expiredRef.current = true;
        if (!isWarningVisible) setIsWarningVisible(true);
        return;
      }
      } catch (error) {
        console.error("Session timeout check failed:", error);
      } finally {
        checking = false;
      }
    }, 1000);

    return () => { disposed = true; clearInterval(interval); };
  }, [enabled, forceLogout, isWarningVisible]);

  // Update session activity in DB periodically (every 60s of activity)
  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(async () => {
      if (expiredRef.current || signingOutRef.current) return;
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) return;

      const now = Date.now();
      if (now - lastActivityRef.current < ACTIVITY_DEBOUNCE_MS) {
        // User was active recently, update session record
        await supabase
          .from("user_sessions")
          .update({ last_active_at: new Date().toISOString() })
          .eq("user_id", session.user.id)
          .eq("is_current", true);
      }
    }, ACTIVITY_DEBOUNCE_MS);

    return () => clearInterval(interval);
  }, [enabled]);

  // Cross-tab sync: listen for storage changes
  useEffect(() => {
    if (!enabled) return;

    const handleStorage = (e: StorageEvent) => {
      if (expiredRef.current || signingOutRef.current) return;
      if (e.key === STORAGE_KEY_LAST_ACTIVITY && e.newValue) {
        const activity = Number(e.newValue);
        if (!Number.isFinite(activity) || activity > Date.now()) return;
        lastActivityRef.current = Math.max(lastActivityRef.current, activity);
        if (isWarningVisible) {
          setIsWarningVisible(false);
        }
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [enabled, isWarningVisible]);

  return {
    isWarningVisible,
    secondsRemaining,
    sessionStartedAt: sessionStartRef.current,
    lastActivityAt: lastActivityRef.current,
    extendSession,
  };
}
