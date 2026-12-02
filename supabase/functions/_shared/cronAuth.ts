// Shared authorization for cron / scheduled edge functions.
// isAuthorizedCronRequest accepts ONLY:
//   1. X-Cron-Secret header matching the CRON_SECRET env var
//   2. Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY> (server-to-server)
export async function isAuthorizedCronRequest(req: Request): Promise<boolean> {
  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("X-Cron-Secret");
  if (cronSecret && provided && provided === cronSecret) return true;

  const authHeader = req.headers.get("Authorization") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (serviceKey && authHeader === `Bearer ${serviceKey}`) return true;

  return false;
}

export interface CronOrUserAuthResult {
  authorized: boolean;
  isCron: boolean;
  userId: string | null;
  effectiveAccountId: string | null;
  errorDetail?: string;
}

// Accepts either a cron/service credential OR a valid user JWT, resolving the user's
// effective account ID so dual-mode endpoints strictly scope user-initiated calls.
export async function authenticateCronOrUser(
  req: Request,
  supabaseAdmin: any
): Promise<CronOrUserAuthResult> {
  if (await isAuthorizedCronRequest(req)) {
    return { authorized: true, isCron: true, userId: null, effectiveAccountId: null };
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return { authorized: false, isCron: false, userId: null, effectiveAccountId: null, errorDetail: "Missing bearer token" };
  }

  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return { authorized: false, isCron: false, userId: null, effectiveAccountId: null, errorDetail: "Empty bearer token" };
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return {
        authorized: false,
        isCron: false,
        userId: null,
        effectiveAccountId: null,
        errorDetail: error?.message || "Invalid session",
      };
    }

    let effectiveAccountId = data.user.id;
    try {
      const { data: effId } = await supabaseAdmin.rpc("get_effective_account_id", {
        p_user_id: data.user.id,
      });
      if (typeof effId === "string" && effId) {
        effectiveAccountId = effId;
      }
    } catch {
      // Fallback to caller user ID
    }

    return {
      authorized: true,
      isCron: false,
      userId: data.user.id,
      effectiveAccountId,
    };
  } catch (err) {
    return {
      authorized: false,
      isCron: false,
      userId: null,
      effectiveAccountId: null,
      errorDetail: err instanceof Error ? err.message : "Auth check failed",
    };
  }
}

export function unauthorizedResponse(corsHeaders: Record<string, string>): Response {
  return new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
