import type { QueryClient } from "@tanstack/react-query";

// QueryClient deduplicates simultaneous requests and keeps results isolated by user/workspace.
export function sharedSubscriptionRequest<T>(
  client: QueryClient,
  userId: string,
  accountId: string,
  request: () => Promise<T>,
) {
  return client.fetchQuery({
    queryKey: ["subscription-sync", userId, accountId],
    queryFn: request,
    staleTime: 60_000,
    retry: false,
  });
}