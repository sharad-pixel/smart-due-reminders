import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useEffectiveAccount } from "@/hooks/useEffectiveAccount";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, Globe, Loader2, Save, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { BUSINESS_INDUSTRIES, cleanDomainInput } from "@/lib/creditLimit";

interface EnrichedOfferings {
  domain: string;
  business_name: string;
  industry: string;
  business_description: string;
  key_offerings: string[];
  target_customers: string;
  website_verified: boolean;
  pages_analyzed: string[];
  fetch_notes: string;
}

export function BusinessOfferingsCard() {
  const queryClient = useQueryClient();
  const { effectiveAccountId, isTeamMember } = useEffectiveAccount();

  const [domain, setDomain] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [dirty, setDirty] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [lastEnrichment, setLastEnrichment] = useState<EnrichedOfferings | null>(null);

  const { data: branding, isLoading } = useQuery({
    queryKey: ["branding-offerings", effectiveAccountId],
    enabled: !!effectiveAccountId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("branding_settings")
        .select("id, business_name, business_domain, industry, business_description")
        .eq("user_id", effectiveAccountId!)
        .maybeSingle();
      if (error && error.code !== "PGRST116") throw error;
      return data;
    },
  });

  useEffect(() => {
    if (branding && !dirty) {
      setDomain(branding.business_domain || "");
      setBusinessName(branding.business_name || "");
      setIndustry(branding.industry || "");
      setBusinessDescription(branding.business_description || "");
    }
  }, [branding, dirty]);

  const handlePullFromDomain = async () => {
    const cleaned = cleanDomainInput(domain);
    if (!cleaned || !cleaned.includes(".")) {
      toast.error("Enter a valid company domain (e.g. recouply.ai)");
      return;
    }

    setPulling(true);
    try {
      const { data, error } = await supabase.functions.invoke("enrich-business-offerings", {
        body: { domain: cleaned },
      });

      if (error) {
        let message = error.message;
        if (error instanceof FunctionsHttpError) {
          try {
            const parsed = JSON.parse(await error.context.text());
            if (parsed?.error) message = parsed.error;
          } catch {
            // keep default error message
          }
        }
        throw new Error(message);
      }

      const enriched = data?.data as EnrichedOfferings | undefined;
      if (!enriched) throw new Error("No business offerings were returned.");

      setDomain(enriched.domain || cleaned);
      if (enriched.business_name) setBusinessName(enriched.business_name);
      if (enriched.industry) setIndustry(enriched.industry);
      if (enriched.business_description) setBusinessDescription(enriched.business_description.slice(0, 1000));
      setLastEnrichment(enriched);
      setDirty(true);

      toast.success(
        enriched.website_verified
          ? `Pulled offerings from ${enriched.pages_analyzed.length} page(s) on ${enriched.domain}. Review and click Save.`
          : `Generated draft offerings for ${enriched.domain}. Review carefully before saving.`,
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to pull business offerings");
    } finally {
      setPulling(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!effectiveAccountId) throw new Error("No active account");
      if (!businessDescription.trim()) throw new Error("Business offerings description is required");

      const payload = {
        business_name: businessName.trim() || branding?.business_name || "My Company",
        business_domain: cleanDomainInput(domain) || null,
        industry: industry || null,
        business_description: businessDescription.trim().slice(0, 1000),
      };

      if (branding?.id) {
        const { error } = await supabase
          .from("branding_settings")
          .update(payload)
          .eq("id", branding.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("branding_settings")
          .insert({ ...payload, user_id: effectiveAccountId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      setDirty(false);
      queryClient.invalidateQueries({ queryKey: ["branding-offerings"] });
      queryClient.invalidateQueries({ queryKey: ["branding-settings"] });
      queryClient.invalidateQueries({ queryKey: ["ai-template-context"] });
      queryClient.invalidateQueries({ queryKey: ["onboarding-status"] });
      toast.success("Business offerings saved — AI outreach will use this context.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to save business offerings");
    },
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              Business Offerings & Outreach AI Context
            </CardTitle>
            <CardDescription className="mt-1">
              Enter your company website domain to pull your products and services with AI so outreach messages reference your real offerings naturally.
            </CardDescription>
          </div>
          {branding?.business_domain && (
            <Badge variant="outline" className="gap-1 text-xs">
              <Globe className="h-3 w-3" />
              {branding.business_domain}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {!isTeamMember && (
              <div className="rounded-lg border bg-muted/30 p-3.5 space-y-2.5">
                <Label htmlFor="profile-business-domain" className="text-sm font-medium flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-primary" />
                  Company Website Domain
                </Label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    id="profile-business-domain"
                    placeholder="e.g. recouply.ai"
                    value={domain}
                    onChange={(e) => {
                      setDomain(e.target.value);
                      setDirty(true);
                    }}
                    disabled={pulling}
                    className="bg-background"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handlePullFromDomain}
                    disabled={pulling || !domain.trim()}
                    className="shrink-0 gap-1.5"
                  >
                    {pulling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
                    {pulling ? "Scanning Website..." : "Pull Web Info with AI"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Reads public pages on your domain (homepage, about, products/services) and drafts your outreach context for review.
                </p>
              </div>
            )}

            {lastEnrichment && (
              <div className="rounded-md border bg-muted/20 p-3 space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  {lastEnrichment.website_verified ? (
                    <Badge variant="secondary" className="gap-1 text-[11px]">
                      <CheckCircle2 className="h-3 w-3 text-primary" />
                      Verified from {lastEnrichment.pages_analyzed.length} live page(s)
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 text-[11px]">
                      <AlertCircle className="h-3 w-3 text-destructive" />
                      Website could not be read directly — review carefully
                    </Badge>
                  )}
                  {lastEnrichment.target_customers && (
                    <span className="text-muted-foreground">Serves: {lastEnrichment.target_customers}</span>
                  )}
                </div>
                {lastEnrichment.key_offerings.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {lastEnrichment.key_offerings.map((item, idx) => (
                      <Badge key={idx} variant="outline" className="font-normal text-[11px]">
                        {item}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="offerings-business-name">Business Name</Label>
                <Input
                  id="offerings-business-name"
                  value={businessName}
                  onChange={(e) => {
                    setBusinessName(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Acme Inc."
                  disabled={isTeamMember}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="offerings-industry">Industry</Label>
                <Select
                  value={industry || ""}
                  onValueChange={(val) => {
                    setIndustry(val);
                    setDirty(true);
                  }}
                  disabled={isTeamMember}
                >
                  <SelectTrigger id="offerings-industry">
                    <SelectValue placeholder="Select your industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_INDUSTRIES.map((ind) => (
                      <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="offerings-description">Business Offerings & Context for Outreach AI</Label>
                <span className="text-xs text-muted-foreground">{businessDescription.length}/1,000</span>
              </div>
              <Textarea
                id="offerings-description"
                rows={4}
                maxLength={1000}
                value={businessDescription}
                onChange={(e) => {
                  setBusinessDescription(e.target.value.slice(0, 1000));
                  setDirty(true);
                }}
                placeholder="Describe your products, services, and how you help customers. Outreach AI uses this to craft relevant, natural messages."
                disabled={isTeamMember}
              />
            </div>

            {isTeamMember ? (
              <p className="text-xs text-muted-foreground">
                Workspace business offerings are managed by the account owner.
              </p>
            ) : (
              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-xs text-muted-foreground">
                  Used across AI Templates, automated collection drafts, and expansion outreach.
                </p>
                <Button
                  onClick={() => saveMutation.mutate()}
                  disabled={saveMutation.isPending || !businessDescription.trim()}
                  className="shrink-0 gap-1.5"
                >
                  {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Offerings
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}