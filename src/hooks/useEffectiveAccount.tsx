import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { validateImpersonation } from "@/lib/supportImpersonation";
import { invokeFunction } from "@/lib/supportImpersonation";
import { useQueryClient } from "@tanstack/react-query";
import { sharedSubscriptionRequest } from "@/lib/sharedSubscriptionRequest";

interface EffectiveAccountInfo {
  effectiveAccountId: string | null;
  isTeamMember: boolean;
  ownerName: string | null;
  ownerEmail: string | null;
  ownerCompanyName: string | null;
  ownerPlanType: string | null;
  ownerSubscriptionStatus: string | null;
  ownerAvatarUrl: string | null;
  memberRole: string | null;
  ownerUserId: string | null;
  organizationId: string | null;
  organizationName: string | null;
  loading: boolean;
  // Business profile fields from parent account
  ownerBusinessName: string | null;
  ownerBusinessPhone: string | null;
  ownerBusinessAddressLine1: string | null;
  ownerBusinessAddressLine2: string | null;
  ownerBusinessCity: string | null;
  ownerBusinessState: string | null;
  ownerBusinessPostalCode: string | null;
  ownerBusinessCountry: string | null;
  ownerStripePaymentLinkUrl: string | null;
  ownerLogoUrl: string | null;
  ownerFromName: string | null;
  ownerFromEmail: string | null;
  ownerReplyToEmail: string | null;
  ownerEmailSignature: string | null;
  ownerEmailFooter: string | null;
}

const EMPTY_ACCOUNT: EffectiveAccountInfo = {
    effectiveAccountId: null,
    isTeamMember: false,
    ownerName: null,
    ownerEmail: null,
    ownerCompanyName: null,
    ownerPlanType: null,
    ownerSubscriptionStatus: null,
    ownerAvatarUrl: null,
    memberRole: null,
    ownerUserId: null,
    organizationId: null,
    organizationName: null,
    loading: true,
    ownerBusinessName: null,
    ownerBusinessPhone: null,
    ownerBusinessAddressLine1: null,
    ownerBusinessAddressLine2: null,
    ownerBusinessCity: null,
    ownerBusinessState: null,
    ownerBusinessPostalCode: null,
    ownerBusinessCountry: null,
    ownerStripePaymentLinkUrl: null,
    ownerLogoUrl: null,
    ownerFromName: null,
    ownerFromEmail: null,
    ownerReplyToEmail: null,
    ownerEmailSignature: null,
    ownerEmailFooter: null,
  };

const EffectiveAccountContext = createContext<EffectiveAccountInfo | null>(null);

export function EffectiveAccountProvider({ children }: { children: ReactNode }) {
  const accountInfo = useEffectiveAccountState();
  return <EffectiveAccountContext.Provider value={accountInfo}>{children}</EffectiveAccountContext.Provider>;
}

export const useEffectiveAccount = () => {
  const account = useContext(EffectiveAccountContext);
  if (!account) throw new Error("useEffectiveAccount requires EffectiveAccountProvider");
  return account;
};

const useEffectiveAccountState = () => {
  const queryClient = useQueryClient();
  const [accountInfo, setAccountInfo] = useState<EffectiveAccountInfo>(EMPTY_ACCOUNT);
  const generation = useRef(0);

  useEffect(() => {
    let mounted = true;

    const fetchEffectiveAccount = async () => {
      const requestGeneration = ++generation.current;
      const isCurrent = () => mounted && requestGeneration === generation.current;
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user ?? null;

        if (!user) {
          if (isCurrent()) {
            setAccountInfo({ ...EMPTY_ACCOUNT, loading: false });
          }
          return;
        }

        // Support impersonation: a Recouply admin viewing a customer workspace
        // via an active support_access_grant.
        const impersonatedId = await validateImpersonation();

        const { data: effectiveData, error: effectiveError } = impersonatedId
          ? { data: impersonatedId, error: null as any }
          : await supabase.rpc('get_effective_account_id', { p_user_id: user.id });

        if (effectiveError) {
          console.error("Error getting effective account:", effectiveError);
          if (isCurrent()) {
            setAccountInfo(prev => ({
              ...prev,
              effectiveAccountId: user.id,
              isTeamMember: false,
              loading: false,
            }));
          }
          return;
        }

        const effectiveAccountId = effectiveData as string;
        const isTeamMember = effectiveAccountId !== user.id;
        const { data: organizationId } = await supabase.rpc('get_user_organization_id', { p_user_id: effectiveAccountId || user.id });

        let organizationName: string | null = null;
        if (organizationId) {
          const { data: organization } = await supabase
            .from('organizations')
            .select('name')
            .eq('id', organizationId)
            .maybeSingle();
          organizationName = organization?.name || null;
        }

        let syncedSubscription: any = null;
        const { data: { session: activeSession } } = await supabase.auth.getSession();
        if (activeSession?.access_token) {
          const { data } = await sharedSubscriptionRequest(queryClient, user.id, effectiveAccountId || user.id, () => invokeFunction('sync-subscription'));
          syncedSubscription = data;
        }

        if (isTeamMember) {
          const [{ data: ownerInfoRows }, { data: brandingSettings }, { data: memberData }] = await Promise.all([
            supabase.rpc('get_owner_account_info', { p_account_id: effectiveAccountId }),
            supabase
              .from('branding_settings')
              .select('logo_url, from_name, from_email, reply_to_email, email_signature, email_footer')
              .eq('user_id', effectiveAccountId)
              .maybeSingle(),
            supabase
              .from('account_users')
              .select('role')
              .eq('user_id', user.id)
              .eq('account_id', effectiveAccountId)
              .eq('status', 'active')
              .maybeSingle(),
          ]);

          const ownerProfile = Array.isArray(ownerInfoRows) ? ownerInfoRows[0] : null;
          const resolvedPlanType = syncedSubscription?.plan_type || ownerProfile?.plan_type || null;
          const resolvedSubscriptionStatus = syncedSubscription?.subscription_status || ownerProfile?.subscription_status || null;

          if (isCurrent()) {
            setAccountInfo({
              effectiveAccountId,
              isTeamMember: true,
              ownerName: ownerProfile?.name || null,
              ownerEmail: ownerProfile?.email || null,
              ownerCompanyName: ownerProfile?.company_name || null,
              ownerPlanType: resolvedPlanType,
              ownerSubscriptionStatus: resolvedSubscriptionStatus,
              ownerAvatarUrl: ownerProfile?.avatar_url || null,
              memberRole: memberData?.role || null,
              ownerUserId: ownerProfile?.id || effectiveAccountId,
              organizationId: organizationId || null,
              organizationName,
              loading: false,
              ownerBusinessName: ownerProfile?.business_name || null,
              ownerBusinessPhone: ownerProfile?.business_phone || null,
              ownerBusinessAddressLine1: ownerProfile?.business_address_line1 || null,
              ownerBusinessAddressLine2: ownerProfile?.business_address_line2 || null,
              ownerBusinessCity: ownerProfile?.business_city || null,
              ownerBusinessState: ownerProfile?.business_state || null,
              ownerBusinessPostalCode: ownerProfile?.business_postal_code || null,
              ownerBusinessCountry: ownerProfile?.business_country || null,
              ownerStripePaymentLinkUrl: ownerProfile?.stripe_payment_link_url || null,
              ownerLogoUrl: brandingSettings?.logo_url || null,
              ownerFromName: brandingSettings?.from_name || null,
              ownerFromEmail: brandingSettings?.from_email || null,
              ownerReplyToEmail: brandingSettings?.reply_to_email || null,
              ownerEmailSignature: brandingSettings?.email_signature || null,
              ownerEmailFooter: brandingSettings?.email_footer || null,
            });
          }
        } else {
          const { data: ownBranding } = await supabase
            .from('branding_settings')
            .select('logo_url, from_name, from_email, reply_to_email, email_signature, email_footer')
            .eq('user_id', effectiveAccountId)
            .maybeSingle();

          const resolvedPlanType = syncedSubscription?.plan_type || null;
          const resolvedSubscriptionStatus = syncedSubscription?.subscription_status || null;

          if (isCurrent()) {
            setAccountInfo(prev => ({
              ...prev,
              effectiveAccountId,
              isTeamMember: false,
              ownerPlanType: resolvedPlanType,
              ownerSubscriptionStatus: resolvedSubscriptionStatus,
              ownerUserId: effectiveAccountId,
              organizationId: organizationId || null,
              organizationName,
              ownerAvatarUrl: null,
              ownerLogoUrl: ownBranding?.logo_url || null,
              ownerFromName: ownBranding?.from_name || null,
              ownerFromEmail: ownBranding?.from_email || null,
              ownerReplyToEmail: ownBranding?.reply_to_email || null,
              ownerEmailSignature: ownBranding?.email_signature || null,
              ownerEmailFooter: ownBranding?.email_footer || null,
              loading: false,
            }));
          }
        }
      } catch (error) {
        console.error("Error in useEffectiveAccount:", error);
        if (isCurrent()) {
          setAccountInfo(prev => ({ ...prev, loading: false }));
        }
      }
    };

    fetchEffectiveAccount();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        window.setTimeout(() => { void fetchEffectiveAccount(); }, 0);
      }
    });

    const onImpersonationChange = () => fetchEffectiveAccount();
    window.addEventListener("support-impersonation-change", onImpersonationChange);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener("support-impersonation-change", onImpersonationChange);
    };
  }, [queryClient]);

  return accountInfo;
};
