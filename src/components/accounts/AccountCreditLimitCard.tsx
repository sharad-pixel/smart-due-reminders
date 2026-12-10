import { useState, useEffect } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ShieldCheck,
  Globe,
  Loader2,
  Save,
  Building2,
  Users,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Info,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import {
  calculateCreditUtilization,
  cleanDomainInput,
  CreditAssessmentRecord,
  parseCreditLimitInput,
  suggestDomainFromEmail,
} from "@/lib/creditLimit";

interface AccountCreditLimitCardProps {
  debtorId: string;
  debtorName: string;
  debtorEmail?: string | null;
  openBalance: number;
  creditLimit: number | null;
  creditLimitRecommendation: number | null;
  creditLimitNotes: string | null;
  creditLimitUpdatedAt: string | null;
  domain: string | null;
  creditAssessmentData: CreditAssessmentRecord | null;
  onUpdated: () => void;
}

const riskBadgeStyles: Record<string, string> = {
  Low: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
  Moderate: "bg-sky-500/10 text-sky-700 border-sky-500/30",
  Elevated: "bg-amber-500/10 text-amber-700 border-amber-500/30",
  High: "bg-destructive/10 text-destructive border-destructive/30",
};

const formatCurrency = (val: number) =>
  `$${val.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export function AccountCreditLimitCard({
  debtorId,
  debtorName,
  debtorEmail,
  openBalance,
  creditLimit,
  creditLimitRecommendation,
  creditLimitNotes,
  creditLimitUpdatedAt,
  domain,
  creditAssessmentData,
  onUpdated,
}: AccountCreditLimitCardProps) {
  const [limitInput, setLimitInput] = useState(creditLimit != null ? String(creditLimit) : "");
  const [notesInput, setNotesInput] = useState(creditLimitNotes || "");
  const [domainInput, setDomainInput] = useState(domain || "");
  const [savingLimit, setSavingLimit] = useState(false);
  const [assessing, setAssessing] = useState(false);
  const [assessment, setAssessment] = useState<CreditAssessmentRecord | null>(creditAssessmentData);

  useEffect(() => {
    setLimitInput(creditLimit != null ? String(creditLimit) : "");
    setNotesInput(creditLimitNotes || "");
    setDomainInput(domain || "");
    setAssessment(creditAssessmentData);
  }, [debtorId, creditLimit, creditLimitNotes, domain, creditAssessmentData]);

  const emailSuggestedDomain = suggestDomainFromEmail(debtorEmail);
  const metrics = calculateCreditUtilization(openBalance, creditLimit);

  const persistCreditLimit = async (nextLimit: number | null, nextNotes: string) => {
    setSavingLimit(true);
    try {
      const cleanedDom = cleanDomainInput(domainInput) || null;
      const { error } = await supabase
        .from("debtors")
        .update({
          credit_limit: nextLimit,
          credit_limit_notes: nextNotes.trim() || null,
          credit_limit_updated_at: new Date().toISOString(),
          ...(cleanedDom ? { domain: cleanedDom } : {}),
        })
        .eq("id", debtorId);

      if (error) throw error;
      toast.success(
        nextLimit != null
          ? `Credit limit set to ${formatCurrency(nextLimit)} for ${debtorName}`
          : "Credit limit cleared",
      );
      onUpdated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save credit limit");
    } finally {
      setSavingLimit(false);
    }
  };

  const handleSaveCreditLimit = async () => {
    const parsed = parseCreditLimitInput(limitInput);
    if (parsed.error) {
      toast.error(parsed.error);
      return;
    }
    await persistCreditLimit(parsed.value, notesInput);
  };

  const handleAssessDomain = async () => {
    const cleaned = cleanDomainInput(domainInput);
    if (!cleaned || !cleaned.includes(".")) {
      toast.error("Enter a valid customer website domain (e.g. company.com)");
      return;
    }

    setAssessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("assess-customer-credit", {
        body: { debtor_id: debtorId, domain: cleaned, refresh_request_id: crypto.randomUUID() },
      });

      if (error) {
        let message = error.message;
        if (error instanceof FunctionsHttpError) {
          try {
            const parsed = JSON.parse(await error.context.text());
            if (parsed?.error) message = parsed.error;
          } catch {
            // keep default message
          }
        }
        throw new Error(message);
      }

      if (!data?.assessment) {
        throw new Error("No credit assessment returned");
      }

      setDomainInput(data.assessment.domain || cleaned);
      setAssessment(data.assessment as CreditAssessmentRecord);
      const syncedCount = Array.isArray(data.synced_context_fields) ? data.synced_context_fields.length : 0;
      toast.success(
        syncedCount > 0
          ? `AI credit assessment complete — synced ${syncedCount} field(s) to Customer Intelligence Data`
          : "AI credit assessment complete",
      );
      onUpdated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to assess customer credit");
    } finally {
      setAssessing(false);
    }
  };

  const handleApplyRecommendedLimit = async () => {
    const rec = assessment?.credit_assessment.recommended_credit_limit ?? creditLimitRecommendation;
    if (!rec || rec <= 0) return;
    setLimitInput(String(rec));
    const defaultNote = notesInput.trim()
      ? notesInput
      : `Applied from AI credit assessment (${assessment?.domain || domainInput || "account history"})`;
    setNotesInput(defaultNote);
    await persistCreditLimit(rec, defaultNote);
  };

  const utilizationBarValue = metrics.utilizationPct != null ? Math.min(100, metrics.utilizationPct) : 0;
  const recommendedLimit = assessment?.credit_assessment.recommended_credit_limit ?? creditLimitRecommendation;

  return (
    <Card className="min-w-0 border-border/60">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Credit Limit & AI Credit Assessment</CardTitle>
          </div>
          {metrics.status === "critical" && (
            <Badge variant="destructive" className="gap-1 text-xs">
              <AlertTriangle className="h-3 w-3" />
              Over Credit Limit
            </Badge>
          )}
          {metrics.status === "warning" && (
            <Badge variant="outline" className="gap-1 text-xs bg-amber-500/10 text-amber-700 border-amber-500/30">
              <AlertTriangle className="h-3 w-3" />
              {metrics.utilizationPct}% Utilized
            </Badge>
          )}
          {metrics.status === "healthy" && (
            <Badge variant="outline" className="gap-1 text-xs bg-emerald-500/10 text-emerald-700 border-emerald-500/30">
              <CheckCircle2 className="h-3 w-3" />
              Within Limit ({metrics.utilizationPct}%)
            </Badge>
          )}
        </div>
        <CardDescription className="text-xs">
          Manage this customer's credit limit to mitigate expansion risk, and assess their public company profile via website domain.
        </CardDescription>
      </CardHeader>

      <CardContent className="min-w-0 space-y-5 p-4 sm:p-6 pt-0 sm:pt-0">
        {/* Credit Utilization Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Active Credit Limit</p>
            <p className="text-lg font-semibold mt-0.5">
              {metrics.creditLimit != null ? formatCurrency(metrics.creditLimit) : "Not set"}
            </p>
            {creditLimitUpdatedAt && (
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Updated {new Date(creditLimitUpdatedAt).toLocaleDateString()}
              </p>
            )}
          </div>
          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Current Open Exposure</p>
            <p className="text-lg font-semibold mt-0.5">{formatCurrency(metrics.openBalance)}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {metrics.utilizationPct != null ? `${metrics.utilizationPct}% of limit` : "Set a limit to track utilization"}
            </p>
          </div>
          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">
              {metrics.isOverLimit ? "Amount Over Limit" : "Available Credit Headroom"}
            </p>
            <p className={`text-lg font-semibold mt-0.5 ${metrics.isOverLimit ? "text-destructive" : ""}`}>
              {metrics.availableCredit != null
                ? metrics.isOverLimit
                  ? formatCurrency(Math.abs(metrics.availableCredit))
                  : formatCurrency(metrics.availableCredit)
                : "—"}
            </p>
            {recommendedLimit != null && recommendedLimit > 0 && (
              <p className="text-[11px] text-primary mt-0.5">
                AI Recommended: {formatCurrency(recommendedLimit)}
              </p>
            )}
          </div>
        </div>

        {metrics.creditLimit != null && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Credit Utilization</span>
              <span className={metrics.isOverLimit ? "font-semibold text-destructive" : "font-medium"}>
                {metrics.utilizationPct}% ({formatCurrency(metrics.openBalance)} / {formatCurrency(metrics.creditLimit)})
              </span>
            </div>
            <Progress value={utilizationBarValue} className="h-2" />
          </div>
        )}

        {/* Set / Edit Credit Limit Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[200px,minmax(0,1fr),auto] gap-3 items-end">
          <div className="space-y-1.5">
            <Label htmlFor="account-credit-limit" className="text-xs">Credit Limit (USD)</Label>
            <Input
              id="account-credit-limit"
              type="text"
              inputMode="decimal"
              placeholder="e.g. 50000"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value.replace(/[^0-9.,]/g, ""))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="account-credit-notes" className="text-xs">Credit Policy Notes (optional)</Label>
            <Input
              id="account-credit-notes"
              placeholder="e.g. Approved Net 30 up to $50k; require deposit on expansions above limit"
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              maxLength={300}
            />
          </div>
          <Button onClick={handleSaveCreditLimit} disabled={savingLimit} className="gap-1.5 shrink-0 sm:col-span-2 xl:col-span-1 sm:justify-self-end">
            {savingLimit ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Limit
          </Button>
        </div>

        <Separator />

        {/* AI Domain Credit Assessment */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-primary" />
                AI Domain Credit Assessment
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Enter the customer's website domain so AI assesses industry, estimated employees, annual revenue, and public profile alongside Recouply payment history.
              </p>
            </div>
            {!domainInput && emailSuggestedDomain && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => setDomainInput(emailSuggestedDomain)}
              >
                Use {emailSuggestedDomain}
              </Button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row min-w-0 gap-2">
            <Input
              id="customer-credit-domain"
              className="min-w-0 flex-1"
              placeholder="e.g. acmecorp.com"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              disabled={assessing}
            />
            <Button
              type="button"
              variant="secondary"
              onClick={handleAssessDomain}
              disabled={assessing || !domainInput.trim()}
              className="gap-1.5 shrink-0"
            >
              {assessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
              {assessing ? "Assessing Credit..." : "Assess Credit with AI · 1 credit"}
            </Button>
          </div>
        </div>

        {/* Persisted AI Credit Assessment Results */}
        {assessment && (
          <div className="min-w-0 rounded-lg border bg-muted/20 p-3 sm:p-4 space-y-4 break-words">
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr),minmax(0,18rem)] items-start gap-4">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-sm">
                    {assessment.company_profile.company_name || debtorName}
                  </span>
                  <Badge
                    variant="outline"
                    className={`max-w-full whitespace-normal text-xs ${riskBadgeStyles[assessment.credit_assessment.credit_risk_rating] || ""}`}
                  >
                    {assessment.credit_assessment.credit_risk_rating} Credit Risk
                  </Badge>
                  <Badge variant="secondary" className="text-[11px]">
                    {assessment.credit_assessment.confidence} Confidence
                  </Badge>
                  <Badge variant="outline" className="max-w-full whitespace-normal break-all text-[11px] gap-1">
                    {assessment.website_verified ? (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-primary" />
                        Verified via {assessment.domain}
                      </>
                    ) : (
                      <>
                        <Info className="h-3 w-3" />
                        Estimated ({assessment.domain})
                      </>
                    )}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {assessment.company_profile.public_summary}
                </p>
              </div>

              {assessment.credit_assessment.recommended_credit_limit > 0 && (
                <div className="min-w-0 flex flex-col items-start gap-2 border-t pt-3 xl:border-t-0 xl:border-l xl:pl-4 xl:pt-0">
                  <div className="min-w-0 text-left">
                    <p className="text-[11px] text-muted-foreground">Recommended Credit Limit</p>
                    <p className="text-xl font-bold text-primary">
                      {formatCurrency(assessment.credit_assessment.recommended_credit_limit)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Suggested Terms: {assessment.credit_assessment.recommended_payment_terms}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleApplyRecommendedLimit}
                    disabled={savingLimit}
                    className="min-h-11 h-auto max-w-full whitespace-normal text-xs"
                  >
                    Apply Recommended Limit
                  </Button>
                </div>
              )}
            </div>

            {/* Public Company Profile Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-2.5 [&>div]:min-w-0">
              <div className="rounded-md bg-background/80 border p-2.5">
                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Building2 className="h-3 w-3" /> Industry
                </p>
                <p className="text-xs font-medium mt-0.5">{assessment.company_profile.industry || "Unknown"}</p>
              </div>
              <div className="rounded-md bg-background/80 border p-2.5">
                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" /> Est. Employees
                </p>
                <p className="text-xs font-medium mt-0.5">
                  {assessment.company_profile.employee_estimate_detail || assessment.company_profile.employee_count_range}
                </p>
              </div>
              <div className="rounded-md bg-background/80 border p-2.5">
                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-3 w-3" /> Est. Annual Revenue
                </p>
                <p className="text-xs font-medium mt-0.5">
                  {assessment.company_profile.annual_revenue_detail || assessment.company_profile.annual_revenue_range}
                </p>
              </div>
              <div className="rounded-md bg-background/80 border p-2.5">
                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> Profile & HQ
                </p>
                <p className="text-xs font-medium mt-0.5 break-words" title={`${assessment.company_profile.headquarters} · ${assessment.company_profile.ownership_type}`}>
                  {[assessment.company_profile.headquarters, assessment.company_profile.ownership_type]
                    .filter((v) => v && v.toLowerCase() !== "unknown")
                    .join(" · ") || assessment.company_profile.business_model || "N/A"}
                </p>
              </div>
            </div>

            {/* Rationale & Expansion Guidance */}
            <div className="space-y-2 text-xs">
              <p className="leading-relaxed">
                <strong className="text-foreground">Underwriting Rationale:</strong>{" "}
                <span className="text-muted-foreground">{assessment.credit_assessment.rationale}</span>
              </p>
              {assessment.credit_assessment.expansion_guidance && (
                <p className="leading-relaxed">
                  <strong className="text-foreground">Expansion Risk Guidance:</strong>{" "}
                  <span className="text-muted-foreground">{assessment.credit_assessment.expansion_guidance}</span>
                </p>
              )}
            </div>

            {/* Signals & Risk Factors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {assessment.credit_assessment.positive_signals.length > 0 && (
                <div className="space-y-1">
                  <p className="font-medium text-emerald-700">Positive Signals</p>
                  <ul className="space-y-1 text-muted-foreground">
                    {assessment.credit_assessment.positive_signals.map((sig, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-600 mt-0.5">•</span>
                        <span>{sig}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {assessment.credit_assessment.risk_factors.length > 0 && (
                <div className="space-y-1">
                  <p className="font-medium text-amber-700">Risk Factors</p>
                  <ul className="space-y-1 text-muted-foreground">
                    {assessment.credit_assessment.risk_factors.map((rf, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-600 mt-0.5">•</span>
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <p className="text-[11px] text-muted-foreground/80 italic">
              {assessment.credit_assessment.disclaimer ||
                "AI credit assessments combine public website signals and internal Recouply payment history. They are estimates — not formal credit bureau reports or financial advice."}{" "}
              Assessed {new Date(assessment.assessed_at).toLocaleString()}.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}