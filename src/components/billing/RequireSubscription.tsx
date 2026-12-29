import { ReactNode, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isImpersonating } from '@/lib/supportImpersonation';
import { Loader2 } from 'lucide-react';
import { TeamMemberLockoutModal } from '@/components/security/TeamMemberLockoutModal';
import { useAccess } from '@/contexts/AccessContext';

interface RequireSubscriptionProps {
  children: ReactNode;
}

/**
 * OPTIMIZED: Keeps failed-payment accounts locked while allowing free accounts unlimited access.
 * 
 * Uses AccessContext to cache verification state and avoid redundant checks on every route change.
 * Only performs full verification on:
 * - Initial page load
 * - Auth state changes (login/logout)
 * - Cache expiration (5 minutes)
 * 
 * EXEMPT PATHS: /profile, /settings, /upgrade, /billing, /checkout, etc.
 * These are always accessible when logged in.
 */
export function RequireSubscription({ children }: RequireSubscriptionProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    isLoading, 
    isVerified, 
    hasAccess, 
    user, 
    profile, 
    isTeamMember,
    teamMemberLockout,
    refreshAccess 
  } = useAccess();
  
  const [pathChecked, setPathChecked] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  // Pages that don't require an active subscription - always accessible when logged in
  const exemptPaths = [
    '/upgrade',
    '/checkout',
    '/billing',
    '/profile',
    '/settings',
    '/login',
    '/signup',
    '/auth',
    '/reset-password',
    '/auth/reset-password',
    '/accept-invite',
    '/legal',
    '/terms',
    '/privacy',
    '/cookies',
    '/team',
    '/verify-email',
    '/email-verification-required',
  ];

  useEffect(() => {
    const cleanPath = location.pathname.replace(/#.*$/, '');
    
    // Check if this path is exempt
    const isExemptPath = exemptPaths.some(path => 
      cleanPath === path || cleanPath.startsWith(path + '/')
    );
    
    if (isExemptPath) {
      setPathChecked(true);
      setShouldRender(true);
      return;
    }

    // Wait for access verification to complete
    if (isLoading || !isVerified) {
      setPathChecked(false);
      setShouldRender(false);
      return;
    }

    // No user - let Layout handle redirect
    if (!user) {
      setPathChecked(true);
      setShouldRender(true);
      return;
    }

    // Support impersonation: bypass billing/email-verification gates.
    // Support agents need to see the customer's workspace exactly as the customer
    // would, including when the customer's own subscription is blocked. Billing
    // actions are still enforced read-only at the action layer.
    if (isImpersonating()) {
      setPathChecked(true);
      setShouldRender(true);
      return;
    }

    // Shared demo account has no invoice limits and no email-verification requirement. It's used for public product demos.
    const isDemoUser = user.email?.toLowerCase() === 'demo@recouply.ai';
    if (isDemoUser) {
      setPathChecked(true);
      setShouldRender(true);
      return;
    }

    // Check email verification for non-OAuth users
    const isOAuthUser = user.app_metadata?.provider && user.app_metadata.provider !== 'email';
    if (!isOAuthUser && profile?.email_verified === false) {
      navigate('/email-verification-required', { replace: true });
      setPathChecked(true);
      setShouldRender(false);
      return;
    }

    // Team member lockout check
    if (teamMemberLockout?.isLocked) {
      setPathChecked(true);
      setShouldRender(false);
      return;
    }

    // Check subscription access
    if (hasAccess) {
      setPathChecked(true);
      setShouldRender(true);
      return;
    }

    // No valid access - redirect to upgrade
    navigate('/upgrade', { replace: true });
    setPathChecked(true);
    setShouldRender(false);

  }, [location.pathname, isLoading, isVerified, hasAccess, user, profile, teamMemberLockout, isTeamMember, navigate]);

  // Show loading only during initial verification
  if (isLoading || !isVerified || !pathChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show lockout modal for team members
  if (teamMemberLockout?.isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <TeamMemberLockoutModal
          open={true}
          ownerName={teamMemberLockout.ownerName}
          ownerEmail={teamMemberLockout.ownerEmail}
          ownerCompanyName={teamMemberLockout.ownerCompanyName}
          lockoutReason={teamMemberLockout.reason}
        />
      </div>
    );
  }

  if (!shouldRender) {
    return null;
  }

  return <>{children}</>;
}
