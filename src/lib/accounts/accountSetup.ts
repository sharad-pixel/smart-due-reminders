import { accountLogoDomain } from "./accountLogo";

export interface AccountSetupProfile {
  industry: string;
  employee_count: string;
  annual_revenue: string;
  additional_context: string;
}

export function manualAccountProfile(profile: AccountSetupProfile): Partial<AccountSetupProfile> {
  return Object.fromEntries(Object.entries(profile)
    .map(([key, value]) => [key, value.trim()])
    .filter(([, value]) => value));
}

export function accountSetupDomain(domain: string, pullProfile: boolean): string | null {
  return pullProfile ? accountLogoDomain(domain) : null;
}