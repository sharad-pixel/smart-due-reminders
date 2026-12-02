export function emailsMatch(left: string | null | undefined, right: string | null | undefined): boolean {
  const normalized = left?.trim().toLowerCase();
  return Boolean(normalized && normalized === right?.trim().toLowerCase());
}

export function validateEmailConnection(confirmed: unknown, accountEmail: string | null, stripeEmail: string | null): string | null {
  if (confirmed !== true) return "Confirm that both records belong to the same customer";
  if (!emailsMatch(accountEmail, stripeEmail)) return "Customer emails do not match; review the records again";
  return null;
}