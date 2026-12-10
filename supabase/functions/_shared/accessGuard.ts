// Shared server-side authorization for edge functions.
// Every guard fails closed: any lookup error is treated as "not allowed".
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// deno-lint-ignore no-explicit-any
type Admin = any;

export interface Caller {
  userId: string;
  email: string | null;
  isService: boolean;
}

export function jsonError(status: number, error: string): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function isServiceRequest(req: Request): boolean {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const cron = Deno.env.get("CRON_SECRET") ?? "";
  if (cron && req.headers.get("X-Cron-Secret") === cron) return true;
  return !!key && (req.headers.get("Authorization") ?? "") === `Bearer ${key}`;
}

/** Resolves the signed-in caller, or null. Service credentials return isService=true. */
export async function getCaller(req: Request, admin: Admin): Promise<Caller | null> {
  if (isServiceRequest(req)) return { userId: "", email: null, isService: true };
  const header = req.headers.get("Authorization") ?? "";
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  try {
    const { data, error } = await admin.auth.getUser(token);
    if (error || !data?.user) return null;
    return { userId: data.user.id, email: data.user.email ?? null, isService: false };
  } catch {
    return null;
  }
}

export async function isRecouplyAdmin(admin: Admin, userId: string): Promise<boolean> {
  if (!userId) return false;
  const { data, error } = await admin.rpc("is_recouply_admin", { _user_id: userId });
  return !error && data === true;
}

/** Service credential or a Recouply platform admin. */
export async function requireServiceOrPlatformAdmin(req: Request, admin: Admin): Promise<Caller | Response> {
  const caller = await getCaller(req, admin);
  if (!caller) return jsonError(401, "Unauthorized");
  if (caller.isService) return caller;
  if (await isRecouplyAdmin(admin, caller.userId)) return caller;
  return jsonError(403, "Forbidden");
}

export async function effectiveAccountId(admin: Admin, userId: string): Promise<string> {
  const { data } = await admin.rpc("get_effective_account_id", { p_user_id: userId });
  return typeof data === "string" && data ? data : userId;
}

/** True when the caller may read data owned by accountId (owner, team member or support grant). */
export async function canReadAccount(admin: Admin, caller: Caller, accountId: string | null | undefined): Promise<boolean> {
  if (!accountId) return false;
  if (caller.isService) return true;
  if (caller.userId === accountId) return true;
  const { data, error } = await admin.rpc("can_access_account_data", { p_user_id: caller.userId, p_data_owner_id: accountId });
  return !error && data === true;
}

/** True when the caller may change data owned by accountId. */
export async function canWriteAccount(admin: Admin, caller: Caller, accountId: string | null | undefined): Promise<boolean> {
  if (!accountId) return false;
  if (caller.isService) return true;
  if (caller.userId === accountId) return true;
  const { data, error } = await admin.rpc("can_write_as_account", { p_user_id: caller.userId, p_account_id: accountId });
  return !error && data === true;
}

/** True only for the account owner itself (not team members). */
export async function isAccountOwner(admin: Admin, caller: Caller, accountId: string): Promise<boolean> {
  if (caller.isService) return true;
  if (caller.userId === accountId) return true;
  const { data } = await admin
    .from("account_users")
    .select("role,is_owner,status")
    .eq("account_id", accountId)
    .eq("user_id", caller.userId)
    .maybeSingle();
  return !!data && data.status === "active" && (data.is_owner === true || data.role === "owner");
}

/**
 * Loads one row by id and confirms the caller may read (or write) the account that owns it.
 * ownerColumn is the column holding the owning account's user id (usually user_id).
 */
export async function loadOwnedRow<T = Record<string, unknown>>(
  admin: Admin,
  caller: Caller,
  table: string,
  id: string,
  opts: { ownerColumn?: string; select?: string; write?: boolean } = {},
): Promise<T | null> {
  const ownerColumn = opts.ownerColumn ?? "user_id";
  const { data, error } = await admin.from(table).select(opts.select ?? "*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const owner = (data as Record<string, unknown>)[ownerColumn] as string | undefined;
  const ok = opts.write ? await canWriteAccount(admin, caller, owner) : await canReadAccount(admin, caller, owner);
  return ok ? (data as T) : null;
}

export { safeRedirect, safeOrigin } from "./safeRedirect.ts";

import { createClient as createGuardClient } from "npm:@supabase/supabase-js@2";

/** Service-role client for authorization lookups. Create per request (no module caching). */
export function guardAdminClient(): Admin {
  return createGuardClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Returns a 401/403 response unless the caller is the backend itself or a Recouply platform admin. */
export async function platformAdminGuard(req: Request): Promise<Response | null> {
  const r = await requireServiceOrPlatformAdmin(req, guardAdminClient());
  return r instanceof Response ? r : null;
}

/** Convenience: signed-in user id may write data owned by accountId. */
export function userCanWrite(admin: Admin, userId: string, accountId: string | null | undefined): Promise<boolean> {
  return canWriteAccount(admin, { userId, email: null, isService: false }, accountId);
}
/** Convenience: signed-in user id may read data owned by accountId. */
export function userCanRead(admin: Admin, userId: string, accountId: string | null | undefined): Promise<boolean> {
  return canReadAccount(admin, { userId, email: null, isService: false }, accountId);
}

/** Document access: via its customer (debtor) owner account or its organization. */
export async function userCanAccessDocument(
  admin: Admin, userId: string, doc: { debtor_id?: string | null; organization_id?: string | null },
): Promise<boolean> {
  if (doc.debtor_id) {
    const { data } = await admin.from("debtors").select("user_id").eq("id", doc.debtor_id).maybeSingle();
    if (data && (await userCanWrite(admin, userId, data.user_id))) return true;
  }
  if (doc.organization_id) {
    const { data, error } = await admin.rpc("can_access_organization", { p_user_id: userId, p_org_id: doc.organization_id });
    if (!error && data === true) return true;
  }
  return false;
}

/** True when userId is the account owner or an active team member of accountId. */
export async function isMemberOfAccount(admin: Admin, userId: string, accountId: string | null | undefined): Promise<boolean> {
  if (!accountId || !userId) return false;
  if (userId === accountId) return true;
  const { data } = await admin.from("account_users").select("status").eq("account_id", accountId).eq("user_id", userId).maybeSingle();
  return data?.status === "active";
}

/** True when the caller may change the contract (live import or contract row) with this id. */
export async function canWriteContract(admin: Admin, caller: Caller, contractId: unknown): Promise<boolean> {
  if (typeof contractId !== "string" || !contractId) return false;
  if (caller.isService) return true;
  const [{ data: imp }, { data: c }] = await Promise.all([
    admin.from("live_contract_imports").select("account_id").eq("id", contractId).maybeSingle(),
    admin.from("contracts").select("account_id").eq("id", contractId).maybeSingle(),
  ]);
  const owner = (imp?.account_id ?? c?.account_id) as string | undefined;
  return canWriteAccount(admin, caller, owner);
}

/** True when every non-empty id belongs (user_id) to an account the caller may write. */
export async function ownsRows(admin: Admin, caller: Caller, table: string, ids: Array<unknown>): Promise<boolean> {
  for (const id of ids) {
    if (id === null || id === undefined || id === "") continue;
    if (typeof id !== "string") return false;
    if (!(await loadOwnedRow(admin, caller, table, id, { select: "id,user_id", write: true }))) return false;
  }
  return true;
}
