import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAccountId } from "@/hooks/useAccountId";

export interface AccountAvgDPD {
  debtor_id: string;
  avg_dpd: number | null;
  open_invoices_count: number;
  max_dpd: number;
  currencies: string[];
}

export interface OrgAvgDPD {
  avg_dpd: number | null;
  total_open_invoices: number;
  accounts_with_overdue: number;
}

/**
 * Calculate Average Days Past Due for all accounts
 * Formula: For each account, average the DPD of all open invoices past their due date
 */
function useReceivablesSummary() {
  const { accountId, userId } = useAccountId();
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return useQuery({
    queryKey: ["receivables-summary", userId, accountId, today],
    enabled: Boolean(userId && accountId),
    queryFn: async () => {
      if (!accountId) throw new Error("Not authenticated");
      const rows: Array<{ debtor_id: string; total_dpd: number; dated_invoice_count: number; overdue_count: number; max_dpd: number; currencies: string[] }> = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await supabase.rpc("account_receivables_summary", { p_account_id: accountId, p_today: today })
          .order("debtor_id").range(offset, offset + 499);
        if (error) throw error;
        rows.push(...(data || []));
        if (!data || data.length < 500) break;
      }
      return rows;
    },
    staleTime: 60000, // 1 minute
  });
}

export const useAccountsAvgDPD = () => {
  const query = useReceivablesSummary();
  return { ...query, data: query.data?.map(row => ({
    debtor_id: row.debtor_id,
    avg_dpd: row.dated_invoice_count > 0 ? Math.round(row.total_dpd / row.dated_invoice_count) : null,
    open_invoices_count: row.dated_invoice_count,
    max_dpd: row.max_dpd,
    currencies: row.currencies,
  })) };
};

/**
 * Calculate organization-level Average Days Past Due
 * This is the average DPD across all open invoices in the org
 */
export const useOrgAvgDPD = () => {
  const query = useReceivablesSummary();
  const totalDpd = query.data?.reduce((sum, row) => sum + Number(row.total_dpd), 0) || 0;
  const invoiceCount = query.data?.reduce((sum, row) => sum + Number(row.dated_invoice_count), 0) || 0;
  return { ...query, data: query.data ? {
    avg_dpd: invoiceCount > 0 ? Math.round(totalDpd / invoiceCount) : null,
    total_open_invoices: invoiceCount,
    accounts_with_overdue: query.data.filter(row => row.overdue_count > 0).length,
  } as OrgAvgDPD : undefined };
};

/**
 * Get Avg DPD for a specific account from the pre-calculated map
 */
export const getAccountAvgDPD = (
  accountsData: AccountAvgDPD[] | undefined,
  debtorId: string
): number | null => {
  if (!accountsData) return null;
  const account = accountsData.find(a => a.debtor_id === debtorId);
  return account?.avg_dpd ?? null;
};
