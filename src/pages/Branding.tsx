import { useState, useEffect } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { LogoUpload } from "@/components/ui/LogoUpload";
import { SenderIdentitySection } from "@/components/branding/SenderIdentitySection";
import { EmailPreviewPanel } from "@/components/branding/EmailPreviewPanel";
import { InvoiceTemplateBuilder } from "@/components/branding/InvoiceTemplateBuilder";
import { 
  Copy, 
  ExternalLink, 
  Palette, 
  Globe, 
  Mail,
  FileText,
  Eye,
  EyeOff,
  Save,
  AlertCircle,
  Bot,
  Zap,
  AlertTriangle,
  Link2,
  Loader2,
  Sparkles
} from "lucide-react";
import { cleanDomainInput } from "@/lib/creditLimit";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useEffectiveAccount } from "@/hooks/useEffectiveAccount";
import { useOnboardingStatus } from "@/hooks/useOnboardingStatus";
import { SetupRequiredBadge, SetupRequiredWrapper } from "@/components/onboarding/SetupRequiredBadge";

interface BrandingSettings {
  id: string;
  user_id: string;
  business_name: string;
  business_domain: string | null;
  industry: string | null;
  business_description: string | null;
  logo_url: string | null;
  primary_color: string | null;
  accent_color: string | null;
  email_signature: string | null;
  email_footer: string | null;
  from_name: string | null;
  from_email: string | null;
  reply_to_email: string | null;
  ar_page_public_token: string | null;
  ar_page_enabled: boolean;
  footer_disclaimer: string | null;
  escalation_contact_name: string | null;
  escalation_contact_email: string | null;
  escalation_contact_phone: string | null;
  ar_contact_email: string | null;
  supported_payment_methods: string[];
  stripe_payment_link: string | null;
  ar_page_last_updated_at: string | null;
  // Sender identity fields
  sending_mode: string | null;
  from_email_verified: boolean | null;
  from_email_verification_status: string | null;
  verified_from_email: string | null;
  last_test_email_sent_at: string | null;
  email_wrapper_enabled: boolean | null;
  // Email format preference
  email_format: "simple" | "enhanced" | null;
  // AI persona signatures
  use_persona_signatures: boolean | null;
  // Auto-approve drafts
  auto_approve_drafts: boolean | null;
  // Public invoice links
  public_invoice_links_enabled: boolean | null;
  // Payment portal link in outreach
  include_portal_link_in_outreach: boolean | null;
}

export default function Branding() {
  usePageTitle("Branding");
  const queryClient = useQueryClient();
  const { effectiveAccountId, isTeamMember } = useEffectiveAccount();
  const onboardingStatus = useOnboardingStatus();
  const [formData, setFormData] = useState<Partial<BrandingSettings>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [pullingOfferings, setPullingOfferings] = useState(false);

  const { data: branding, isLoading } = useQuery({
    queryKey: ["branding-settings", effectiveAccountId],
    queryFn: async () => {
      if (!effectiveAccountId) return null;

      const { data, error } = await supabase
        .from("branding_settings")
        .select("*")
        .eq("user_id", effectiveAccountId)
        .maybeSingle();

      if (error) throw error;
      return data as BrandingSettings | null;
    },
    enabled: !!effectiveAccountId,
  });

  useEffect(() => {
    // Only sync server data into the form when the user has no pending edits,
    // otherwise refetches (e.g. after another query invalidation) would clobber
    // in-progress changes like the From Name field.
    if (branding && !hasChanges) {
      setFormData(branding);
    }
  }, [branding, hasChanges]);

  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<BrandingSettings>) => {
      if (!effectiveAccountId) throw new Error("No account");

      // Strip read-only / system-managed fields so we never accidentally send
      // values that conflict with RLS or column defaults.
      const {
        id: _id,
        user_id: _userId,
        created_at: _createdAt,
        updated_at: _updatedAt,
        ar_page_last_updated_at: _arUpdated,
        ...sanitized
      } = updates as any;

      const updateData = {
        ...sanitized,
        ar_page_last_updated_at: new Date().toISOString(),
      };

      if (branding) {
        const { error } = await supabase
          .from("branding_settings")
          .update(updateData)
          .eq("id", branding.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("branding_settings")
          .insert({
            ...updateData,
            user_id: effectiveAccountId,
            business_name: updateData.business_name || "My Company",
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ["branding-settings"] });
      queryClient.invalidateQueries({ queryKey: ["onboarding-status"] });
      toast.success("Branding settings saved");
    },
    onError: (error: Error) => {
      toast.error(`Failed to save: ${error.message}`);
    },
  });

  const handleChange = (field: keyof BrandingSettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  const handlePullOfferingsFromDomain = async () => {
    const cleaned = cleanDomainInput(formData.business_domain || "");
    if (!cleaned || !cleaned.includes(".")) {
      toast.error("Enter a valid website domain (e.g. recouply.ai)");
      return;
    }
    setPullingOfferings(true);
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
      const enriched = data?.data;
      if (!enriched) throw new Error("No business offerings were returned.");
      setFormData((prev) => ({
        ...prev,
        business_domain: enriched.domain || cleaned,
        business_name: enriched.business_name || prev.business_name,
        industry: enriched.industry || prev.industry,
        business_description: enriched.business_description?.slice(0, 1000) || prev.business_description,
      }));
      setHasChanges(true);
      toast.success(
        enriched.website_verified
          ? `Pulled offerings from ${enriched.pages_analyzed?.length || 1} page(s) on ${enriched.domain}. Click Save Changes to apply.`
          : `Drafted offerings for ${enriched.domain}. Review and click Save Changes.`,
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to pull business offerings");
    } finally {
      setPullingOfferings(false);
    }
  };

  const copyPublicLink = () => {
    if (!formData.ar_page_public_token) return;
    const link = `${window.location.origin}/ar/${formData.ar_page_public_token}`;
    navigator.clipboard.writeText(link);
    toast.success("Public link copied to clipboard");
  };

  const publicPageUrl = formData.ar_page_public_token 
    ? `${window.location.origin}/ar/${formData.ar_page_public_token}`
    : null;

  if (isTeamMember) {
    return (
      <Layout>
        <div className="container max-w-4xl py-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 text-muted-foreground">
                <AlertCircle className="h-5 w-5" />
                <p>Branding settings are managed by the account owner.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="container max-w-6xl py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-48" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container max-w-6xl py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Branding Settings</h1>
            <p className="text-muted-foreground">
              Customize your company branding, email identity, and public AR information page
            </p>
          </div>
          {hasChanges && (
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr,400px]">
          {/* Left Column - Settings */}
          <div className="space-y-8">
            {/* Business Profile - core fields required for setup */}
            <SetupRequiredWrapper show={!onboardingStatus.businessProfileConfigured}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Business Profile
                  </CardTitle>
                  <SetupRequiredBadge show={!onboardingStatus.businessProfileConfigured} />
                </div>
                <CardDescription>
                  Core information used across emails, invoices, and AI-generated outreach
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                  <Label htmlFor="business_domain" className="flex items-center gap-1.5 text-sm">
                    <Globe className="h-4 w-4 text-primary" />
                    Website Domain (AI Auto-Fill Offerings)
                  </Label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      id="business_domain"
                      value={formData.business_domain || ""}
                      onChange={(e) => handleChange("business_domain", e.target.value)}
                      placeholder="e.g. recouply.ai"
                      className="bg-background"
                      disabled={pullingOfferings}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handlePullOfferingsFromDomain}
                      disabled={pullingOfferings || !formData.business_domain?.trim()}
                      className="shrink-0 gap-1.5"
                    >
                      {pullingOfferings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
                      {pullingOfferings ? "Scanning..." : "Pull Web Info with AI"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Enter your domain to pull your company's offerings into Outreach AI automatically.
                  </p>
                </div>
                <div>
                  <Label htmlFor="business_name" className="flex items-center gap-2">
                    Business Name
                    <SetupRequiredBadge show={!formData.business_name} label="Required" />
                  </Label>
                  <Input
                    id="business_name"
                    value={formData.business_name || ""}
                    onChange={(e) => handleChange("business_name", e.target.value)}
                    placeholder="Acme Inc."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="industry" className="flex items-center gap-2">
                    Industry
                    <SetupRequiredBadge show={!formData.industry} label="Required" />
                  </Label>
                  <Input
                    id="industry"
                    value={formData.industry || ""}
                    onChange={(e) => handleChange("industry", e.target.value)}
                    placeholder="e.g. SaaS, Construction, Professional Services"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="business_description" className="flex items-center gap-2">
                    Business Description
                    <SetupRequiredBadge show={!formData.business_description} label="Required" />
                  </Label>
                  <Textarea
                    id="business_description"
                    value={formData.business_description || ""}
                    onChange={(e) => handleChange("business_description", e.target.value)}
                    placeholder="Briefly describe what your business does. AI uses this to personalize outreach."
                    rows={3}
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
            </SetupRequiredWrapper>

            {/* Sender Identity - NEW SECTION */}
            <SenderIdentitySection 
              formData={formData} 
              onChange={handleChange}
              missingFromName={!formData.from_name?.trim()}
              missingFromEmail={(formData.sending_mode || "recouply_default") === "customer_domain" && !formData.from_email?.trim()}
            />

            {/* Logo & Brand Colors */}
            <SetupRequiredWrapper show={!onboardingStatus.hasLogo}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Brand Identity
                  </CardTitle>
                  <SetupRequiredBadge show={!onboardingStatus.hasLogo} />
                </div>
                <CardDescription>
                  Your logo and colors appear on emails and the public AR page
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="flex items-center gap-2">
                    Company Logo
                    <SetupRequiredBadge show={!onboardingStatus.hasLogo} label="Upload required" />
                  </Label>
                  <div className="mt-2">
                    <LogoUpload
                      currentLogoUrl={formData.logo_url || null}
                      onLogoChange={(url) => handleChange("logo_url", url)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="primary_color">Primary Color</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        id="primary_color"
                        type="color"
                        value={formData.primary_color || "#111827"}
                        onChange={(e) => handleChange("primary_color", e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.primary_color || "#111827"}
                        onChange={(e) => handleChange("primary_color", e.target.value)}
                        placeholder="#111827"
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="accent_color">Accent Color</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        id="accent_color"
                        type="color"
                        value={formData.accent_color || "#6366f1"}
                        onChange={(e) => handleChange("accent_color", e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.accent_color || "#6366f1"}
                        onChange={(e) => handleChange("accent_color", e.target.value)}
                        placeholder="#6366f1"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            </SetupRequiredWrapper>

            {/* Email Content Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Content
                </CardTitle>
                <CardDescription>
                  Customize signatures and footers that appear in your emails
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Auto-Approve Drafts Toggle */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-primary/20">
                  <div className="flex items-center gap-3">
                    <Zap className="h-5 w-5 text-amber-500" />
                    <div>
                      <p className="font-medium">Auto-Approve Outreach Drafts</p>
                      <p className="text-sm text-muted-foreground">
                        New AI-generated drafts will be automatically approved and scheduled for sending
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.auto_approve_drafts || false}
                    onCheckedChange={(checked) => handleChange("auto_approve_drafts", checked)}
                  />
                </div>

                {formData.auto_approve_drafts && (
                  <Alert className="bg-amber-50 border-amber-200">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-amber-800 text-sm">
                      With auto-approve enabled, AI drafts will be sent automatically on their scheduled dates without manual review.
                    </AlertDescription>
                  </Alert>
                )}

                {/* AI Persona Signatures Toggle */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Bot className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Use AI Agent Persona Signatures</p>
                      <p className="text-sm text-muted-foreground">
                        Outreach emails will be signed with the assigned AI persona name (e.g., "Sam", "Katy") for a more personal touch
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.use_persona_signatures || false}
                    onCheckedChange={(checked) => handleChange("use_persona_signatures", checked)}
                  />
                </div>

                {/* Payment Portal Link in Outreach Toggle */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Link2 className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Include Payment Portal Link in Outreach</p>
                      <p className="text-sm text-muted-foreground">
                        Automatically append a payment portal link to all outreach emails
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.include_portal_link_in_outreach !== false}
                    onCheckedChange={(checked) => handleChange("include_portal_link_in_outreach", checked)}
                  />
                </div>

                {formData.include_portal_link_in_outreach !== false && (
                  <div className="ml-4 p-3 rounded-md bg-blue-50 border border-blue-200 text-sm text-blue-800">
                    <p className="font-medium mb-1">Preview of appended language:</p>
                    <p className="font-mono text-xs bg-white/60 rounded p-2 border">
                      📄 View all outstanding balances on your {formData.business_name || "Your Company"} payment portal: https://recouply.ai/debtor-portal<br/>
                      Use the email address this message was sent to for secure, encrypted access.
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="email_signature">Email Signature</Label>
                  <p className="text-xs text-muted-foreground mb-1">
                    {formData.use_persona_signatures 
                      ? "This signature will appear below the AI persona name"
                      : "This signature will appear at the end of your emails"
                    }
                  </p>
                  <Textarea
                    id="email_signature"
                    value={formData.email_signature || ""}
                    onChange={(e) => handleChange("email_signature", e.target.value)}
                    placeholder="Your custom email signature..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="email_footer">Email Footer</Label>
                  <Textarea
                    id="email_footer"
                    value={formData.email_footer || ""}
                    onChange={(e) => handleChange("email_footer", e.target.value)}
                    placeholder="Legal disclaimers, unsubscribe text, etc."
                    rows={2}
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Public AR Page */}
            <SetupRequiredWrapper show={!onboardingStatus.hasPaymentInstructions}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Public AR Information Page
                  </CardTitle>
                  <SetupRequiredBadge show={!onboardingStatus.hasPaymentInstructions} label="Payment instructions needed" />
                </div>
                <CardDescription>
                  Share payment instructions, documents, and contact info with customers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    {formData.ar_page_enabled ? (
                      <Eye className="h-5 w-5 text-green-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-muted-foreground" />
                    )}
                    <div>
                      <p className="font-medium">Page Status</p>
                      <p className="text-sm text-muted-foreground">
                        {formData.ar_page_enabled 
                          ? "Public page is live and accessible"
                          : "Public page is disabled"
                        }
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.ar_page_enabled || false}
                    onCheckedChange={(checked) => handleChange("ar_page_enabled", checked)}
                  />
                </div>

                {publicPageUrl && (
                  <div>
                    <Label>Public Link</Label>
                    <div className="flex gap-2 mt-1">
                      <Input
                        value={publicPageUrl}
                        readOnly
                        className="flex-1 bg-muted"
                      />
                      <Button variant="outline" onClick={copyPublicLink}>
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" asChild>
                        <a href={publicPageUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      This link is permanent and included in all email communications
                    </p>
                  </div>
                )}

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ar_contact_email">AR Contact Email</Label>
                    <Input
                      id="ar_contact_email"
                      type="email"
                      value={formData.ar_contact_email || ""}
                      onChange={(e) => handleChange("ar_contact_email", e.target.value)}
                      placeholder="ar@yourcompany.com"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="stripe_payment_link" className="flex items-center gap-2">
                      Stripe Payment Link
                      <SetupRequiredBadge
                        show={!formData.stripe_payment_link && !(formData.ar_page_enabled && formData.ar_page_public_token)}
                        label="Recommended"
                      />
                    </Label>
                    <Input
                      id="stripe_payment_link"
                      value={formData.stripe_payment_link || ""}
                      onChange={(e) => handleChange("stripe_payment_link", e.target.value)}
                      placeholder="https://pay.stripe.com/..."
                      className="mt-1"
                    />
                    {!formData.stripe_payment_link && formData.ar_page_enabled && formData.ar_page_public_token && (
                      <p className="text-xs text-muted-foreground mt-1">
                        No Stripe link set — outreach will default to your public AR portal link.
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label>Escalation Contact</Label>
                  <div className="grid gap-4 sm:grid-cols-3 mt-1">
                    <Input
                      value={formData.escalation_contact_name || ""}
                      onChange={(e) => handleChange("escalation_contact_name", e.target.value)}
                      placeholder="Name"
                    />
                    <Input
                      type="email"
                      value={formData.escalation_contact_email || ""}
                      onChange={(e) => handleChange("escalation_contact_email", e.target.value)}
                      placeholder="Email"
                    />
                    <Input
                      value={formData.escalation_contact_phone || ""}
                      onChange={(e) => handleChange("escalation_contact_phone", e.target.value)}
                      placeholder="Phone"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="footer_disclaimer">Footer Disclaimer</Label>
                  <Textarea
                    id="footer_disclaimer"
                    value={formData.footer_disclaimer || ""}
                    onChange={(e) => handleChange("footer_disclaimer", e.target.value)}
                    placeholder="Legal disclaimers for the public AR page..."
                    rows={2}
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
            </SetupRequiredWrapper>

            {/* Invoice Template Builder */}
            <InvoiceTemplateBuilder
              businessName={formData.business_name || formData.from_name || "Your Company"}
              logoUrl={formData.logo_url || null}
              effectiveAccountId={effectiveAccountId}
            />

            {/* AR Introduction Emails */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  AR Introduction Emails
                </CardTitle>
                <CardDescription>
                  Notify your clients that you're using Recouply.ai for enhanced accounts receivable communication
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Send branded introduction emails to your debtor accounts
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Includes your logo, company address, and a secure payment portal link
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 shrink-0"
                    onClick={() => window.location.href = "/ar-introduction"}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Manage
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="h-5 w-5" />
                  Public Invoice Links
                </CardTitle>
                <CardDescription>
                  Generate shareable branded invoice links for customers without Stripe
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    {formData.public_invoice_links_enabled ? (
                      <Eye className="h-5 w-5 text-green-600" />
                    ) : (
                      <EyeOff className="h-5 w-5 text-muted-foreground" />
                    )}
                    <div>
                      <p className="font-medium">Invoice Link Generation</p>
                      <p className="text-sm text-muted-foreground">
                        {formData.public_invoice_links_enabled
                          ? "Branded invoice links are active for all invoices"
                          : "Enable to create shareable links using your invoice template"
                        }
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.public_invoice_links_enabled || false}
                    onCheckedChange={(checked) => handleChange("public_invoice_links_enabled", checked)}
                  />
                </div>
                {formData.public_invoice_links_enabled && (
                  <p className="text-xs text-muted-foreground mt-3">
                    Each invoice will have a unique link that displays your branded template design.
                    Links for invoices without a Stripe payment link will use this template automatically.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Document Visibility Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Document Visibility
                </CardTitle>
                <CardDescription>
                  Control which documents appear on your public AR page
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="text-sm text-muted-foreground">
                    <p>
                      To make documents visible on your public AR page, go to the{" "}
                      <a href="/documents" className="text-primary hover:underline">
                        Documents
                      </a>{" "}
                      page, <strong>verify the document</strong>, then toggle the "Visible on Public AR Page" option.
                    </p>
                    <p className="mt-2">
                      <strong>Note:</strong> Only verified documents can be made public. Documents must be reviewed and verified before they appear on the AR page.
                    </p>
                    <p className="mt-2">
                      Only W-9s, ACH authorizations, wire instructions, and compliance documents 
                      should typically be made public.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Email Preview */}
          <div className="hidden lg:block">
            <EmailPreviewPanel 
              formData={formData} 
              onFormatChange={(format) => handleChange("email_format", format)}
            />
          </div>
        </div>
      </div>

      {/* Sticky Save Bar - always visible while there are unsaved changes */}
      {hasChanges && (
        <div className="fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 shadow-lg">
          <div className="container max-w-6xl py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              <span className="text-muted-foreground">You have unsaved branding changes</span>
            </div>
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      )}
    </Layout>
  );
}
