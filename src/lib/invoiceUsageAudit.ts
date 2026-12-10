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