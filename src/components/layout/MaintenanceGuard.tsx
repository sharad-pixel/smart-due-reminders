import { ReactNode, useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Maintenance from '@/pages/Maintenance';

interface MaintenanceGuardProps {
  children: ReactNode;
}

// Routes that should be accessible even during maintenance
const ALLOWED_ROUTES = [
  '/admin',
  '/admin/',
  '/login',
  '/signup',
];

// Check if current path starts with any allowed route
const isAllowedRoute = (pathname: string): boolean => {
  if (pathname.startsWith('/admin')) return true;
  return ALLOWED_ROUTES.some(route => pathname === route);
};

// Cache maintenance status to prevent blank flashes on route changes
const CACHE_DURATION_MS = 60 * 1000; // 1 minute

export const MaintenanceGuard = ({ children }: MaintenanceGuardProps) => {
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const lastCheckedRef = useRef(0);
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const now = Date.now();

    // After initial load, only re-check if cache has expired
    if (hasInitializedRef.current && (now - lastCheckedRef.current) < CACHE_DURATION_MS) {
      return;
    }

    const checkMaintenanceAndAdmin = async () => {
      try {
        const { data: configData, error: configError } = await supabase
          .from('system_config')
          .select('value')
          .eq('key', 'maintenance_mode')
          .single();

        if (configError) {
          return;
        }

        const maintenanceEnabled = configData?.value === true || configData?.value === 'true';
        setIsMaintenanceMode(maintenanceEnabled);

        if (maintenanceEnabled) {
          const { data: { user } } = await supabase.auth.getUser();
          
          if (user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('email')
              .eq('id', user.id)
              .single();

            const isFounder = profile?.email === 'sharad@recouply.ai';
            setIsAdmin(isFounder);
          }
        }
      } catch (err) {
        console.error('Error checking maintenance status:', err);
      } finally {
        hasInitializedRef.current = true;
        lastCheckedRef.current = Date.now();
      }
    };

    checkMaintenanceAndAdmin();
  }, [location.pathname]);

  if (isMaintenanceMode && !isAdmin && !isAllowedRoute(location.pathname)) {
    return <Maintenance />;
  }

  return <>{children}</>;
};
