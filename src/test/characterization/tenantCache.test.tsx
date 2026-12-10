import { afterEach, expect, test, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
const state = vi.hoisted(() => ({ account: "synthetic-A", reads: [] as string[] }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { getUser: async () => ({ data: { user: { id: "synthetic-user" } } }) },
  rpc: async () => ({ data: state.account }),
  from: () => {
    let account = "";
    const query = {
      select: () => query,
      eq: (_field: string, value: string) => { account = value; return query; },
      order: () => query,
      range: async () => { state.reads.push(account); return { data: [{ id: account }], count: 1, error: null }; },
    };
    return query;
  },
} }));
import { usePaymentsActivity } from "@/hooks/usePaymentsActivity";
const clients: QueryClient[] = [];
afterEach(() => { for (const client of clients) client.clear(); state.account = "synthetic-A"; state.reads = []; });
test("H11 current hook reuses A's fresh cache after effective account changes to B", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); clients.push(client);
  const wrapper = ({ children }: PropsWithChildren) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const hook = renderHook(() => usePaymentsActivity(), { wrapper });
  await waitFor(() => expect(hook.result.current.isSuccess).toBe(true));
  expect(hook.result.current.data?.transactions[0]?.id).toBe("synthetic-A");
  state.account = "synthetic-B"; hook.rerender();
  expect(hook.result.current.data?.transactions[0]?.id).toBe("synthetic-A");
  expect(state.reads).toEqual(["synthetic-A"]);
  hook.unmount();
});
