// Signs email-based unsubscribe links so nobody can unsubscribe someone else's address.
async function key(): Promise<CryptoKey> {
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  return crypto.subtle.importKey("raw", new TextEncoder().encode(`unsubscribe:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
export async function unsubscribeSignature(email: string): Promise<string> {
  const sig = await crypto.subtle.sign("HMAC", await key(), new TextEncoder().encode(email.trim().toLowerCase()));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
export async function verifyUnsubscribeSignature(email: string, sig: string | null): Promise<boolean> {
  return !!sig && sig === (await unsubscribeSignature(email));
}
export async function emailUnsubscribeUrl(supabaseUrl: string, email: string): Promise<string> {
  return `${supabaseUrl}/functions/v1/handle-unsubscribe?email=${encodeURIComponent(email)}&sig=${await unsubscribeSignature(email)}`;
}
