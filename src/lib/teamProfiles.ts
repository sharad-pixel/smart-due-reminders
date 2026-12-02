import { supabase } from "@/integrations/supabase/client";
import { loadUniqueBatches } from "./batchedLookup";

export async function loadTeamProfiles(ids: readonly string[]) {
  const rows = await loadUniqueBatches(ids, async (batch) => {
    const { data, error } = await supabase.from("profiles_team_safe")
      .select("id, name, email").in("id", batch);
    if (error) throw error;
    return data || [];
  });
  return new Map(rows.map(row => [row.id, row]));
}