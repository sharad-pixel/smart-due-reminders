import { describe, expect, it } from "bun:test";
import { QueryClient } from "@tanstack/react-query";
import { sharedSubscriptionRequest } from "../src/lib/sharedSubscriptionRequest";

describe("shared subscription loads", () => {
  it("makes one request for concurrent consumers and reuses the result", async () => {
    const client = new QueryClient();
    let calls = 0;
    const load = async () => { calls++; await Promise.resolve(); return { status: "active" }; };
    await Promise.all(Array.from({ length: 10 }, () => sharedSubscriptionRequest(client, "user-a", "account-a", load)));
    await sharedSubscriptionRequest(client, "user-a", "account-a", load);
    expect(calls).toBe(1);
    client.clear();
  });
  it("does not share results across users or accounts", async () => {
    const client = new QueryClient();
    let calls = 0;
    const load = async () => ++calls;
    await sharedSubscriptionRequest(client, "user-a", "account-a", load);
    await sharedSubscriptionRequest(client, "user-b", "account-a", load);
    await sharedSubscriptionRequest(client, "user-a", "account-b", load);
    expect(calls).toBe(3);
    client.clear();
  });
});