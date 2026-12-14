import { accountLogoDomain } from "./accountLogo";

export interface AccountSetupProfile {
  industry: string;
  employee_count: string;
  annual_revenue: string;
  additional_context: string;
}

export interface AccountSetupContact {
  name: string;
  title: string;
  email: string;
  phone: string;
  outreach_enabled: boolean;
}

export function manualAccountProfile(profile: AccountSetupProfile): Partial<AccountSetupProfile> {
  return Object.fromEntries(Object.entries(profile)
    .map(([key, value]) => [key, value.trim()])
    .filter(([, value]) => value));
}

export function accountSetupDomain(domain: string, pullProfile: boolean): string | null {
  return pullProfile ? accountLogoDomain(domain) : null;
}

/** Fill only blank fields so website suggestions never overwrite user-entered data. */
export function fillEmptyBusinessFields<T extends Record<string, string>>(
  current: T,
  generated: Partial<T>,
): { values: T; filledCount: number } {
  const values = { ...current };
  let filledCount = 0;

  for (const [key, suggestion] of Object.entries(generated)) {
    if (!(key in current) || typeof suggestion !== "string") continue;
    if (current[key].trim() || !suggestion.trim()) continue;
    (values as Record<string, string>)[key] = suggestion.trim();
    filledCount += 1;
  }

  return { values, filledCount };
}

/**
 * Creating an account with an email already creates its primary contact.
 * Update that row and insert only additional contacts to avoid duplicate primaries.
 */
export function accountContactWrites(
  contacts: AccountSetupContact[],
  debtorId: string,
  userId: string,
) {
  const [primary, ...additional] = contacts;
  return {
    primaryUpdate: {
      name: primary.name,
      title: primary.title || null,
      email: primary.email,
      phone: primary.phone || null,
      outreach_enabled: primary.outreach_enabled,
    },
    additionalInserts: additional.map((contact) => ({
      debtor_id: debtorId,
      user_id: userId,
      name: contact.name,
      title: contact.title || null,
      email: contact.email || null,
      phone: contact.phone || null,
      outreach_enabled: contact.outreach_enabled,
      is_primary: false,
    })),
  };
}
