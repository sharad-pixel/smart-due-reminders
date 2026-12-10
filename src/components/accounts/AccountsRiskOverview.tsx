import { useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Sparkles, Loader2, TrendingUp, Wallet, MailWarning, Gauge } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { computePortfolioRisk, TIER_LABEL, type RiskAccountInput, type RiskTier } from "@/lib/accounts/portfolioRisk";
import { cn } from "@/lib/utils";

const TIER_STYLE: Record<RiskTier, string> = {
  low: "bg-green-500",
  moderate: "bg-yellow-500",
  elevated: "bg-orange-500",
  high: "bg-destructive",
};

const money = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : n >= 10_000 ? `$${Math.round(n / 1000)}K` : `$${Math.round(n).toLocaleString()}`;

interface Briefing {
  headline: string;
  overall_risk: string;
  summary: string;
  watchlist: { account: string; why: string }[];
  actions: { action: string; priority: string }[];
}

interface Props {
  accounts: RiskAccountInput[];
  activeTier: RiskTier | null;
  onTierSelect: (tier: RiskTier | null) => void;
}

export const AccountsRiskOverview = ({ accounts, activeTier, onTierSelect }: Props) => {
  const navigate = useNavigate();
  const risk = useMemo(() => computePortfolioRisk(accounts), [accounts]);

  const briefing = useMutation({
    mutationFn: async (): Promise<Briefing> => {
      const { data, error } = await supabase.functions.invoke("accounts-risk-briefing", { body: { refresh_request_id: crypto.randomUUID() } });
      if (error) {
        const body = await (error as any).context?.json?.().catch(() => null);
        throw new Error(body?.error || "Could not build the risk briefing.");
      }
      if (data?.error) throw new Error(data.error);
      return data.briefing;
    },
  });

  if (risk.accountsWithBalance === 0) return null;

  const kpis = [
    { icon: Wallet, label: "Open receivables", value: money(risk.totalOpen), sub: `${risk.accountsWithBalance} accounts with balance` },
    { icon: ShieldAlert, label: "At-risk exposure", value: money(risk.atRiskExposure), sub: `${risk.atRiskPct}% of open receivables`, tone: risk.atRiskPct >= 30 ? "text-destructive" : risk.atRiskPct >= 15 ? "text-orange-500" : "" },
    { icon: Gauge, label: "Weighted risk score", value: risk.weightedScore ?? "—", sub: "Balance-weighted · higher is riskier" },
    { icon: TrendingUp, label: "Over credit limit", value: risk.overLimitCount, sub: risk.unreachableCount ? `${risk.unreachableCount} with unreachable email` : "Accounts above their limit", tone: risk.overLimitCount ? "text-orange-500" : "" },
  ];
  const tiers = (Object.keys(risk.tiers) as RiskTier[]);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-primary" /> Portfolio risk</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-lg border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><k.icon className="h-3.5 w-3.5" />{k.label}</div>
                <div className={cn("text-xl font-semibold tabular-nums mt-1", k.tone)}>{k.value}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{k.sub}</div>
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
              <span>Balance by risk tier — click to filter accounts</span>
              {activeTier && <button className="text-primary hover:underline" onClick={() => onTierSelect(null)}>Clear filter</button>}
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
              {tiers.map((t) => risk.tiers[t].balance > 0 && (
                <div key={t} className={cn(TIER_STYLE[t], "h-full transition-opacity", activeTier && activeTier !== t && "opacity-30")}
                  style={{ width: `${(risk.tiers[t].balance / risk.totalOpen) * 100}%` }} />
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
              {tiers.map((t) => (
                <button key={t} type="button" onClick={() => onTierSelect(activeTier === t ? null : t)}
                  className={cn("rounded-md border px-2.5 py-2 text-left transition-colors hover:bg-muted/50", activeTier === t && "border-primary bg-primary/5")}>
                  <div className="flex items-center gap-1.5 text-xs font-medium"><span className={cn("h-2 w-2 rounded-full", TIER_STYLE[t])} />{TIER_LABEL[t]}</div>
                  <div className="text-sm font-semibold tabular-nums">{money(risk.tiers[t].balance)}</div>
                  <div className="text-[11px] text-muted-foreground">{risk.tiers[t].count} accounts</div>
                </button>
              ))}
            </div>
          </div>

          {risk.topAtRisk.length > 0 && (
            <div>
              <div className="text-xs text-muted-foreground mb-2">Highest exposure accounts</div>
              <div className="divide-y rounded-lg border">
                {risk.topAtRisk.map((a) => (
                  <button key={a.id} type="button" onClick={() => navigate(`/debtors/${a.id}`)}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-muted/40">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{a.company_name || a.name}</div>
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {a.reasons.slice(0, 3).map((r) => <Badge key={r} variant="outline" className="text-[10px] font-normal">{r}</Badge>)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold tabular-nums">{money(a.total_open_balance || 0)}</div>
                      <div className="text-[11px] text-muted-foreground">Risk {a.payment_score ?? "—"} · {TIER_LABEL[a.tier]}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> AI risk briefing</CardTitle>
          <Button size="sm" variant="outline" onClick={() => briefing.mutate()} disabled={briefing.isPending}>
            {briefing.isPending ? <><Loader2 className="h-3 w-3 mr-1.5 animate-spin" />Analyzing</> : briefing.data ? "Refresh · 1 credit" : "Generate · 1 credit"}
          </Button>
        </CardHeader>
        <CardContent className="flex-1 space-y-3 text-sm">
          {!briefing.data && !briefing.isPending && !briefing.error && (
            <p className="text-muted-foreground">
              AI reviews balances, aging, risk scores, credit limits and contact health across your accounts, then gives you a watchlist and prioritized next steps.
            </p>
          )}
          {briefing.isPending && (
            <div className="space-y-2">{[0, 1, 2, 3].map((i) => <div key={i} className="h-3 rounded bg-muted animate-pulse" style={{ width: `${90 - i * 15}%` }} />)}</div>
          )}
          {briefing.error && <p className="text-destructive">{(briefing.error as Error).message}</p>}
          {briefing.data && (
            <>
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium leading-snug">{briefing.data.headline}</p>
                <Badge variant={briefing.data.overall_risk === "High" || briefing.data.overall_risk === "Elevated" ? "destructive" : "secondary"}>{briefing.data.overall_risk}</Badge>
              </div>
              <p className="text-muted-foreground">{briefing.data.summary}</p>
              {briefing.data.watchlist.length > 0 && (
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">Watchlist</div>
                  <ul className="space-y-1.5">
                    {briefing.data.watchlist.slice(0, 5).map((w, i) => (
                      <li key={i}><span className="font-medium">{w.account}</span> <span className="text-muted-foreground">— {w.why}</span></li>
                    ))}
                  </ul>
                </div>
              )}
              {briefing.data.actions.length > 0 && (
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">Recommended actions</div>
                  <ul className="space-y-1.5">
                    {briefing.data.actions.slice(0, 5).map((a, i) => (
                      <li key={i} className="flex gap-2">
                        <Badge variant={a.priority === "High" ? "destructive" : "outline"} className="text-[10px] h-5 shrink-0">{a.priority}</Badge>
                        <span>{a.action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-[11px] text-muted-foreground">AI estimate from your account data. Review before acting.</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
