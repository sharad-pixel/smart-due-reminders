export function invoiceActorLabel(event: { actor_name: string | null; actor_id: string | null; actor_kind: string }) {
  if (event.actor_name) return event.actor_name;
  if (event.actor_id) return `User ${event.actor_id}`;
  return event.actor_kind === "system" ? "Automated / system" : "User not recorded";
}

export function invoiceActivityLabel(event: { event_type: string; status: string | null }) {
  if (["settled", "settlement_snapshot"].includes(event.event_type)) return event.status ?? "Settled";
  if (event.event_type === "cleared") return "Balance cleared";
  return event.event_type.replace(/_/g, " ").replace(/^./, (letter) => letter.toUpperCase());
}
/** Invoice tracking no longer consumes credits; retained for legacy audit rows. */
export const INVOICE_TERM_CREDITS = 0;

const TERMINAL = new Set(["paid", "settled", "canceled", "cancelled", "voided", "void", "writtenoff", "credited"]);

/** Categorize a counted invoice for the term: settled once terminal or fully paid, otherwise open. */
export function invoiceTermCategory(status: string | null | undefined, outstanding: number | null | undefined): "open" | "settled" {
  if (status && TERMINAL.has(status.toLowerCase().replace(/[\s_-]/g, ""))) return "settled";
  if (outstanding !== null && outstanding !== undefined && Number(outstanding) <= 0) return "settled";
  return "open";
}
