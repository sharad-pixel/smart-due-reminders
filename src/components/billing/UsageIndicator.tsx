import { errorMessage } from "@/lib/errorMessage";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAccountId } from "@/hooks/useAccountId";
import { invokeFunction } from "@/lib/supportImpersonation";
import { billingUsageDisplay } from "@/lib/billingUsageDisplay";

interface UsageData {
  plan: string;
  invoiceAllowance: number | string;
  includedUsed: number;
  overageCount: number;
  prepaidUsed: number;
  walletBalance: number;
  totalUsed: number;
  remaining: number | string;
  isOverLimit: boolean;
  overageRate: number;
  subscriptionStatus?: string;
}

interface TermData {
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  billingInterval: string;
  cancelAtPeriodEnd: boolean;
}

export const UsageIndicator = () => {
  const { accountId } = useAccountId();
  const [adminOverride, setAdminOverride] = useState(false);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [term, setTerm] = useState<TermData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasLoadedRef = useRef(false);
  const navigate = useNavigate();

  const fetchUsage = useCallback(async () => {
    // Avoid flicker on background refreshes
    if (!hasLoadedRef.current) setLoading(true);
    setError(null);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setUsage(null);
        setTerm(null);
        setError("You need to sign in to view billing usage.");
        return;
      }

      if (!accountId) return;
      // Read the effective account's override, not the signed-in viewer's role.
      const [{ data, error }, { data: account, error: accountError }] = await Promise.all([
        invokeFunction("get-monthly-usage"),
        supabase.from("profiles_admin_safe").select("admin_override").eq("id", accountId).maybeSingle(),
      ]);
      if (error) throw error;
      if (accountError) throw accountError;
      if (!data) throw new Error("Usage data unavailable.");
      setAdminOverride(account?.admin_override === true);

      setUsage({
        plan: data.plan_name || "free",
        invoiceAllowance: data.included_allowance,
        includedUsed: data.included_invoices_used,
        overageCount: data.overage_invoices,
        prepaidUsed: Number(data.prepaid_credits_used ?? 0),
        walletBalance: Number(data.wallet_balance ?? 0),
        totalUsed: data.total_invoices_used,
        remaining: data.remaining_quota,
        isOverLimit: data.is_over_limit,
        overageRate: data.overage_rate ?? 1,
      });
      hasLoadedRef.current = true;

      // Fetch term data (non-blocking)
      const { data: chargesData, error: chargesError } =
        await invokeFunction("get-upcoming-charges");

      if (!chargesError && chargesData?.subscription) {
        setTerm({
          currentPeriodStart: chargesData.subscription.current_period_start,
          currentPeriodEnd: chargesData.subscription.current_period_end,
          billingInterval: chargesData.subscription.billing_interval || "month",
          cancelAtPeriodEnd: chargesData.subscription.cancel_at_period_end || false,
        });
      }
    } catch (err: unknown) {
      console.error("Error fetching usage:", err);
      setUsage(null);
      setError(errorMessage(err, "Couldn't load billing usage."));
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    fetchUsage();

    // Refresh usage every 30 seconds
    const interval = setInterval(fetchUsage, 30000);
    return () => clearInterval(interval);
  }, [fetchUsage]);

  const formatDateShort = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  if (loading && !hasLoadedRef.current) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 rounded bg-muted" />
          <div className="h-5 w-16 rounded bg-muted" />
        </div>
        <div className="h-2 rounded bg-muted" />
        <div className="h-8 rounded bg-muted" />
      </div>
    );
  }

  if (!usage) {
    return (
      <Alert className="py-2">
        <AlertCircle className="h-3 w-3" />
        <AlertDescription className="flex items-center justify-between gap-3 text-xs">
          <span className="flex-1">{error || "Usage data unavailable."}</span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => navigate("/login")}
            >
              Sign in
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={fetchUsage}
            >
              Retry
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  const display = billingUsageDisplay({ planName: usage.plan, adminOverride, allowance: usage.invoiceAllowance, includedUsed: usage.includedUsed, overageCredits: usage.overageCount });
  const { unlimited: isUnlimited, percentUsed, nearLimit: isNearLimit, overLimit: isOverLimit } = display;

  return (
    <div className="space-y-3">
      {/* Main Usage Display */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">AI Credit Usage</span>
          <Badge
            variant={isOverLimit ? "destructive" : "secondary"}
            className="text-xs capitalize"
          >
            {display.planLabel}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              <strong className="text-foreground">{usage.includedUsed}</strong> /{" "}
              {isUnlimited ? "∞" : usage.invoiceAllowance} AI credits used
            </span>
            <span>{isUnlimited ? "Unlimited" : `${display.remaining} left`}</span>
          </div>

          {/* Progress Bar */}
          {!isUnlimited && (
            <div className="w-full bg-secondary rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  isOverLimit
                    ? "bg-destructive"
                    : isNearLimit
                      ? "bg-accent"
                      : "bg-primary"
                }`}
                style={{ width: `${Math.min(percentUsed, 100)}%` }}
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 pt-2 border-t" data-testid="usage-buckets">
            <div className="rounded-md border p-2">
              <p className="text-[11px] text-muted-foreground">AI Included</p>
              <p className="text-sm font-semibold text-foreground">{usage.includedUsed}</p>
              <p className="text-[11px] text-muted-foreground">{isUnlimited ? "Unlimited" : `of ${usage.invoiceAllowance}`}</p>
            </div>
            <div className="rounded-md border p-2">
              <p className="text-[11px] text-muted-foreground">Pre-paid AI</p>
              <p className="text-sm font-semibold text-foreground">{usage.prepaidUsed}</p>
              <p className="text-[11px] text-muted-foreground">{usage.walletBalance} left</p>
            </div>
            <div className="rounded-md border p-2">
              <p className="text-[11px] text-muted-foreground">Overage</p>
              <p className="text-sm font-semibold text-foreground">{usage.overageCount}</p>
              <p className="text-[11px] text-muted-foreground">${(usage.overageCount * usage.overageRate).toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Billing Term Info */}
      {term && term.currentPeriodEnd && (
        <div className="pt-2 border-t">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>
              {adminOverride ? "Term ends" : term.cancelAtPeriodEnd ? "Ends" : "Renews"}: {" "}
              <strong className="text-foreground">
                {formatDateShort(term.currentPeriodEnd)}
              </strong>
            </span>
            <span className="text-muted-foreground/50">•</span>
            <span className="capitalize">
              {term.billingInterval === "year" ? "Annual" : "Monthly"}
            </span>
          </div>
        </div>
      )}

      {/* Warning Alert - Near Limit or Over Limit */}
      {(isNearLimit || isOverLimit) && display.showUpgrade && (
        <Alert variant={isOverLimit ? "destructive" : "default"} className="py-2">
          <AlertCircle className="h-3 w-3" />
          <AlertDescription className="flex items-center justify-between text-xs">
            <span className="flex-1 pr-2">
              {isOverLimit ? "Monthly plan credits exhausted" : "Approaching limit"}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={() => navigate("/upgrade")}
            >
              Upgrade
            </Button>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

