import { describe, it, expect, beforeEach } from "vitest";

// Minimal Deno.env shim for running unit tests under Vitest / Bun
const envMap = new Map<string, string>();
(globalThis as any).Deno = {
  env: {
    get: (k: string) => envMap.get(k),
  },
};

import { isAuthorizedCronRequest, authenticateCronOrUser } from "./cronAuth.ts";

describe("cronAuth", () => {
  beforeEach(() => {
    envMap.clear();
    envMap.set("CRON_SECRET", "test-cron-secret");
    envMap.set("SUPABASE_SERVICE_ROLE_KEY", "test-service-key");
  });

  it("accepts matching X-Cron-Secret header", async () => {
    const req = new Request("https://example.test", {
      headers: { "X-Cron-Secret": "test-cron-secret" },
    });
    expect(await isAuthorizedCronRequest(req)).toBe(true);
  });

  it("accepts service-role bearer token", async () => {
    const req = new Request("https://example.test", {
      headers: { Authorization: "Bearer test-service-key" },
    });
    expect(await isAuthorizedCronRequest(req)).toBe(true);
  });

  it("rejects missing or user bearer tokens for cron-only check", async () => {
    const req = new Request("https://example.test", {
      headers: { Authorization: "Bearer user-jwt-token" },
    });
    expect(await isAuthorizedCronRequest(req)).toBe(false);
  });

  it("scopes valid user JWT callers to their effective account in authenticateCronOrUser", async () => {
    const fakeAdmin = {
      auth: {
        getUser: async (token: string) =>
          token === "valid-user-jwt"
            ? { data: { user: { id: "user-123" } }, error: null }
            : { data: { user: null }, error: { message: "bad token" } },
      },
      rpc: async () => ({ data: "owner-456" }),
    };
    const req = new Request("https://example.test", {
      headers: { Authorization: "Bearer valid-user-jwt" },
    });
    const result = await authenticateCronOrUser(req, fakeAdmin);
    expect(result).toEqual({
      authorized: true,
      isCron: false,
      userId: "user-123",
      effectiveAccountId: "owner-456",
    });
  });

  it("rejects unauthenticated requests in authenticateCronOrUser", async () => {
    const fakeAdmin = { auth: { getUser: async () => ({ data: { user: null }, error: { message: "invalid" } }) } };
    const req = new Request("https://example.test");
    const result = await authenticateCronOrUser(req, fakeAdmin);
    expect(result.authorized).toBe(false);
  });
});