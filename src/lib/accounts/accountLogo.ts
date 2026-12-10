import { suggestDomainFromEmail } from "@/lib/creditLimit";

export function accountLogoDomain(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const input = value.trim();
    const url = new URL(input.includes("://") ? input : `https://${input}`);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    const domain = url.hostname.toLowerCase().replace(/^www\./, "");
    if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) return null;
    return domain;
  } catch {
    return null;
  }
}

export function resolveAccountLogoDomain(
  domain: string | null | undefined,
  assessmentDomain: string | null | undefined,
  email: string | null | undefined,
): string | null {
  return accountLogoDomain(domain)
    ?? accountLogoDomain(assessmentDomain)
    ?? accountLogoDomain(suggestDomainFromEmail(email));
}