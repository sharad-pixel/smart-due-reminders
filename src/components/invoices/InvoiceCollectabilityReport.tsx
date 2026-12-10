import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getCachedReport, setCachedReport, canManualRefreshToday, markManualRefresh } from "@/lib/supabase/cachedReports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SortDirection } from "@/components/ui/sortable-table-head";
import { RefreshCw, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Brain, FileText, Target } from "lucide-react";
import { toast } from "sonner";

interface InvoiceReport {
  invoice_id: string;
  invoice_number: string;
  amount: number;
  due_date: string;
  days_past_due: number;
  status: string;
  aging_bucket: string;
  debtor_name: string;
  debtor_id: string;
  collectability_score: number;
  collectability_tier: string;
  ai_summary: string;
  payment_likelihood: string;
  recommended_action: string;
  risk_factors: string[];
  account_payment_score: number | null;
  account_risk_tier: string | null;
}

interface AggregateStats {
  total_invoices: number;
  total_amount: number;
  avg_collectability_score: number;
  high_collectability_count: number;
  medium_collectability_count: number;
  low_collectability_count: number;
  very_low_collectability_count: number;
  total_at_risk: number;
  avg_days_past_due: number;
}

export function InvoiceCollectabilityReport() {
  const [_expanded, _setExpanded] = useState(false);
  const [generatingAI, setGeneratingAI] = useState(false);
  const [hasRefreshedToday, setHasRefreshedToday] = useState(false);
  const [lastGeneratedAt, setLastGeneratedAt] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<string | null>("collectability_score");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const REPORT_TYPE = "invoice_collectability";

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["invoice-collectability-report"],
    queryFn: async () => {
      // 1. Check for a valid cached report first
      const cached = await getCachedReport<{ reports: InvoiceReport[]; aggregate: AggregateStats }>(REPORT_TYPE);
      if (cached) {
        setLastGeneratedAt(cached.generated_at);
        setHasRefreshedToday(!canManualRefreshToday(cached.last_manual_refresh_at));
      }
      if (cached && !cached.is_stale) {
        return cached.data;
      }

      // 2. Cache is stale or missing — regenerate
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const { data, error } = await supabase.functions.invoke("invoice-collectability-report", {
        body: { generate_ai_summary: false },
      });

      if (error) throw error;
      const result = data as { reports: InvoiceReport[]; aggregate: AggregateStats };

      // 3. Store in cache
      await setCachedReport(REPORT_TYPE, result);
      setLastGeneratedAt(new Date().toISOString());

      return result;
    },
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  const _handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortDirection(null);
        setSortKey(null);
      } else {
        setSortDirection("asc");
      }
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const _sortedReports = useMemo(() => {
    const reports = data?.reports || [];
    if (!sortKey || !sortDirection) return reports;

    return [...reports].sort((a, b) => {
      let aValue: any = a[sortKey as keyof InvoiceReport];
      let bValue: any = b[sortKey as keyof InvoiceReport];

      if (aValue === null || aValue === undefined) return sortDirection === "asc" ? 1 : -1;
      if (bValue === null || bValue === undefined) return sortDirection === "asc" ? -1 : 1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });
  }, [data?.reports, sortKey, sortDirection]);

  const canRefresh = !hasRefreshedToday;

  const handleGenerateAISummaries = async () => {
    if (!canRefresh) {
      toast.error("Daily manual refresh already used. Reports update automatically at 1:00 PM UTC when there is sufficient data.");
      return;
    }

    setGeneratingAI(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const { data: result, error } = await supabase.functions.invoke("invoice-collectability-report", {
        body: { generate_ai_summary: true, refresh_request_id: crypto.randomUUID() },
      });

      if (error) throw error;

      // Update cache with AI-enriched results
      if (result) {
        await setCachedReport(REPORT_TYPE, result);
        await markManualRefresh(REPORT_TYPE);
        setHasRefreshedToday(true);
        setLastGeneratedAt(new Date().toISOString());
      }

      refetch();
      toast.success("AI summaries generated. Next automatic refresh at 1:00 PM UTC.");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate AI summaries");
    } finally {
      setGeneratingAI(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    if (score >= 40) return "text-orange-600";
    return "text-red-600";
  };

  const _getTierBadge = (tier: string) => {
    switch (tier) {
      case "High":
        return <Badge className="bg-green-500/10 text-green-600 border-green-500/20">High</Badge>;
      case "Medium":
        return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Medium</Badge>;
      case "Low":
        return <Badge className="bg-orange-500/10 text-orange-600 border-orange-500/20">Low</Badge>;
      case "Very Low":
        return <Badge className="bg-red-500/10 text-red-600 border-red-500/20">Very Low</Badge>;
      default:
        return <Badge variant="outline">{tier}</Badge>;
    }
  };

  const _getLikelihoodIcon = (likelihood: string) => {
    switch (likelihood) {
      case "Very Likely":
      case "Likely":
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case "Moderate":
        return <Target className="h-4 w-4 text-yellow-500" />;
      default:
        return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Invoice Collectability Report
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </CardContent>
      </Card>
    );
  }

  const aggregate = data?.aggregate;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Invoice Collectability Report
          </CardTitle>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateAISummaries}
                disabled={generatingAI || isFetching || !canRefresh}
                title={!canRefresh ? "Manual refresh already used today" : "Refresh report with AI insights"}
              >
                {generatingAI ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Brain className="h-4 w-4 mr-2" />
                )}
                {canRefresh ? "Refresh AI · 1 credit" : "Refreshed Today"}
              </Button>
            </div>
             <p className="text-[10px] text-muted-foreground leading-tight">
               Reports update daily at <strong>1:00 PM UTC</strong> when sufficient data is available for meaningful analysis.{" "}
               {canRefresh ? "1 manual refresh per day." : "Daily manual refresh used."}
               {lastGeneratedAt && (
                 <> Last generated: {new Date(lastGeneratedAt).toLocaleString()}</>
               )}
             </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Aggregate Stats */}
        {aggregate && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                <FileText className="h-3 w-3" />
                Total Invoices
              </div>
              <div className="text-xl font-bold">{aggregate.total_invoices}</div>
              <div className="text-xs text-muted-foreground">
                ${aggregate.total_amount.toLocaleString()}
              </div>
            </div>
            
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                <Target className="h-3 w-3" />
                Avg Collectability
              </div>
              <div className={`text-xl font-bold ${getScoreColor(aggregate.avg_collectability_score)}`}>
                {aggregate.avg_collectability_score}%
              </div>
              <Progress 
                value={aggregate.avg_collectability_score} 
                className="h-1.5 mt-1"
              />
            </div>
            
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                <AlertTriangle className="h-3 w-3" />
                At Risk Amount
              </div>
              <div className="text-xl font-bold text-red-600">
                ${aggregate.total_at_risk.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                {aggregate.low_collectability_count + aggregate.very_low_collectability_count} invoices
              </div>
            </div>
            
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                <CheckCircle2 className="h-3 w-3" />
                Collectability Breakdown
              </div>
              <div className="flex gap-1 mt-1">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <div className="h-6 bg-green-500 rounded" style={{ width: `${(aggregate.high_collectability_count / aggregate.total_invoices) * 100}%`, minWidth: aggregate.high_collectability_count ? "8px" : "0" }} />
                    </TooltipTrigger>
                    <TooltipContent>Low Risk: {aggregate.high_collectability_count}</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <div className="h-6 bg-yellow-500 rounded" style={{ width: `${(aggregate.medium_collectability_count / aggregate.total_invoices) * 100}%`, minWidth: aggregate.medium_collectability_count ? "8px" : "0" }} />
                    </TooltipTrigger>
                    <TooltipContent>Medium: {aggregate.medium_collectability_count}</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <div className="h-6 bg-orange-500 rounded" style={{ width: `${(aggregate.low_collectability_count / aggregate.total_invoices) * 100}%`, minWidth: aggregate.low_collectability_count ? "8px" : "0" }} />
                    </TooltipTrigger>
                    <TooltipContent>Low: {aggregate.low_collectability_count}</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <div className="h-6 bg-red-500 rounded" style={{ width: `${(aggregate.very_low_collectability_count / aggregate.total_invoices) * 100}%`, minWidth: aggregate.very_low_collectability_count ? "8px" : "0" }} />
                    </TooltipTrigger>
                    <TooltipContent>Very Low: {aggregate.very_low_collectability_count}</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Avg {aggregate.avg_days_past_due} days past due
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
