// Allows signup notifications only for a real, just-created account whose email matches.
// deno-lint-ignore no-explicit-any
type Admin = any;
export async function isFreshSignup(admin: Admin, userId: unknown, email: unknown, maxAgeMs = 24 * 60 * 60 * 1000): Promise<boolean> {
  if (typeof userId !== "string" || typeof email !== "string" || !userId || !email) return false;
  try {
    const { data, error } = await admin.auth.admin.getUserById(userId);
    const u = data?.user;
    if (error || !u?.email || u.email.toLowerCase() !== email.trim().toLowerCase()) return false;
    return Date.now() - new Date(u.created_at).getTime() <= maxAgeMs;
  } catch {
    return false;
  }
}
