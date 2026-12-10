import { Building2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { resolveAccountLogoDomain } from "@/lib/accounts/accountLogo";

export function AccountLogo({ domain, assessmentDomain, email, name }: {
  domain: string | null;
  assessmentDomain?: string | null;
  email?: string | null;
  name: string;
}) {
  const hostname = resolveAccountLogoDomain(domain, assessmentDomain, email);
  const key = import.meta.env.VITE_LOVABLE_CONNECTOR_LOGO_DEV_API_KEY;
  const src = hostname && key
    ? `https://img.logo.dev/${encodeURIComponent(hostname)}?token=${encodeURIComponent(key)}&size=128&format=png`
    : undefined;

  return (
    <Avatar className="h-12 w-12 md:h-14 md:w-14 rounded-md border border-border bg-background">
      <AvatarImage key={src} src={src} alt={`${name} logo`} className="object-contain p-1" referrerPolicy="no-referrer" />
      <AvatarFallback className="rounded-md text-muted-foreground" aria-label={`${name} account`}>
        <Building2 className="h-6 w-6" />
      </AvatarFallback>
    </Avatar>
  );
}