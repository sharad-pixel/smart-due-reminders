import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Building2, Briefcase, AlertCircle, Globe, Sparkles, Loader2, Save, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cleanDomainInput } from "@/lib/creditLimit";

export function AITemplateContextCard() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [domainInput, setDomainInput] = useState("");
  const [industryInput, setIndustryInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");
  const [pulling, setPulling] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: context, isLoading } = useQuery({
    queryKey: ["ai-template-context"],
    staleTime: 60_000,
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: _eff } = user
        ? await supabase.rpc('get_effective_account_id', { p_user_id: user.id })
        : { data: null };
      const accountId = (_eff as string | null) || user?.id;
      if (!user) return null;

      const { data, error } = await supabase
        .from("branding_settings")
        .select("id, industry, business_description, business_name, business_domain")
        .eq("user_id", accountId)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as {
        id: string;
        industry: string | null;
        business_description: string | null;
        business_name: string;
        business_domain: string | null;
      } | null;
    },
  });

  const openEditor = () => {
    setDomainInput(context?.business_domain || "");
    setIndustryInput(context?.industry || "");
    setDescriptionInput(context?.business_description || "");
    setEditing(true);
  };

  const handlePullFromDomain = async () => {
    const cleaned = cleanDomainInput(domainInput);
    if (!cleaned || !cleaned.includes(".")) {
      toast.error("Enter a valid domain (e.g. recouply.ai)");
      return;
    }
    setPulling(true);
    try {
      const { data, error } = await supabase.functions.invoke("enrich-business-offerings", {
        body: { domain: cleaned },
      });
      if (error) {
        let msg = error.message;
        if (error instanceof FunctionsHttpError) {
          try {
            const parsed = JSON.parse(await error.context.text());
            if (parsed?.error) msg = parsed.error;
          } catch {
            // keep default message
          }
        }
        throw new Error(msg);
      }
      const enriched = data?.data;
      if (!enriched) throw new Error("No business info returned");
      setDomainInput(enriched.domain || cleaned);
      if (enriched.industry) setIndustryInput(enriched.industry);
      if (enriched.business_description) setDescriptionInput(enriched.business_description.slice(0, 1000));
      toast.success("Pulled offerings from website — review and save.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to pull website info");
    } finally {
      setPulling(false);
    }
  };

  const handleSave = async () => {
    if (!descriptionInput.trim()) {
      toast.error("Business context description cannot be empty");
      return;
    }
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: _eff } = user
        ? await supabase.rpc('get_effective_account_id', { p_user_id: user.id })
        : { data: null };
      const accountId = (_eff as string | null) || user?.id;
      if (!accountId) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("branding_settings")
        .update({
          business_domain: cleanDomainInput(domainInput) || null,
          industry: industryInput.trim() || null,
          business_description: descriptionInput.trim().slice(0, 1000),
        })
        .eq("user_id", accountId);
      if (error) throw error;

      queryClient.invalidateQueries({ queryKey: ["ai-template-context"] });
      queryClient.invalidateQueries({ queryKey: ["branding-offerings"] });
      queryClient.invalidateQueries({ queryKey: ["branding-settings"] });
      setEditing(false);
      toast.success("AI outreach context updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save context");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-20" />
        </CardContent>
      </Card>
    );
  }

  const hasContext = context?.industry && context?.business_description;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-primary" />
              AI Template Context
            </CardTitle>
            <CardDescription>Business context used to generate outreach templates</CardDescription>
          </div>
          {!editing && (
            <Button type="button" variant="outline" size="sm" onClick={openEditor} className="gap-1.5 text-xs">
              <Globe className="h-3.5 w-3.5" />
              Pull from Domain
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {editing ? (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Enter company domain (e.g. recouply.ai)"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                disabled={pulling}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handlePullFromDomain}
                disabled={pulling || !domainInput.trim()}
                className="shrink-0 gap-1.5"
              >
                {pulling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-primary" />}
                {pulling ? "Scanning..." : "Pull Web Info"}
              </Button>
            </div>
            <Input
              placeholder="Industry (e.g. SaaS / Software)"
              value={industryInput}
              onChange={(e) => setIndustryInput(e.target.value)}
            />
            <Textarea
              rows={4}
              maxLength={1000}
              placeholder="Business offerings used by Outreach AI..."
              value={descriptionInput}
              onChange={(e) => setDescriptionInput(e.target.value.slice(0, 1000))}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{descriptionInput.length}/1,000</span>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)} disabled={saving}>
                  <X className="h-3.5 w-3.5 mr-1" />
                  Cancel
                </Button>
                <Button type="button" size="sm" onClick={handleSave} disabled={saving || !descriptionInput.trim()}>
                  {saving ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1" />}
                  Save Context
                </Button>
              </div>
            </div>
          </div>
        ) : hasContext ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-sm font-medium">{context.business_name}</span>
              <Badge variant="secondary" className="text-[10px]">{context.industry}</Badge>
              {context.business_domain && (
                <Badge variant="outline" className="text-[10px] gap-1">
                  <Globe className="h-2.5 w-2.5" />
                  {context.business_domain}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {context.business_description}
            </p>
          </div>
        ) : (
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-destructive" />
            <p>
              No industry context configured yet. Click <strong>"Generate Templates"</strong> above to provide your business details — this helps AI agents craft outreach that references your products and services naturally.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
