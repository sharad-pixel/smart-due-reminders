import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { VoidContractButton } from "./VoidContractButton";
import { formatDateShort } from "@/lib/formatters";
import type { Tables } from "@/integrations/supabase/types";

export function InactiveContractHistory({ contract }: { contract: Tables<"live_contract_imports"> }) {
  const voided = contract.status === "voided";
  const { data, error } = useQuery({
    queryKey: ["inactive-contract-history", contract.id],
    queryFn: async () => {
      const [audit, assessments, fields] = await Promise.all([
        supabase.from("live_contract_audit_log").select("id,event_type,created_at").eq("import_id", contract.id).order("created_at", { ascending: false }),
        supabase.from("asc606_assessments").select("id,status,report_markdown,created_at").eq("contract_id", contract.id).order("created_at", { ascending: false }),
        supabase.from("live_contract_extracted_fields").select("id,field_key,field_value").eq("import_id", contract.id),
      ]);
      if (audit.error || assessments.error || fields.error) throw audit.error || assessments.error || fields.error;
      return { audit: audit.data, assessments: assessments.data, fields: fields.data };
    },
  });
  return <div className="container mx-auto py-6 space-y-6">
    <Button asChild variant="ghost"><Link to="/contracts">Back to Contracts</Link></Button>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold break-words">{contract.contract_name || contract.file_name}</h1>
      <div className="flex items-center gap-2">
        <Badge variant={voided ? "destructive" : "secondary"}>{voided ? "VOID — Invalid" : "Archived"}</Badge>
        {!voided && <VoidContractButton importId={contract.id} contractName={contract.contract_name || contract.file_name} />}
      </div>
    </div>
    <p className="border-l-4 border-border pl-4 text-muted-foreground">
      {voided ? "This contract is permanently invalid. All assessments and extracted analysis have been removed. It cannot be restored or reassessed." : "Historical record only. Contract values are NULL, and future contract alerts are paused. Historical assessments and source records are preserved."}
    </p>
    <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-border py-4">
      <div><dt className="text-sm text-muted-foreground">Contract value</dt><dd className="font-medium">NULL</dd></div>
      <div><dt className="text-sm text-muted-foreground">Effective date</dt><dd>{formatDateShort(contract.effective_date)}</dd></div>
      <div><dt className="text-sm text-muted-foreground">Term end</dt><dd>{formatDateShort(contract.term_end_date)}</dd></div>
    </dl>
    {error && <p role="alert" className="text-destructive">Unable to load historical records.</p>}
    {!voided && <section className="space-y-3"><h2 className="text-lg font-semibold">Historical assessments</h2>
      {data?.assessments.map((assessment) => <details key={assessment.id} className="border-b border-border py-3">
        <summary className="cursor-pointer">{formatDateShort(assessment.created_at)} — {assessment.status}</summary>
        <pre className="whitespace-pre-wrap break-words text-sm mt-3 font-sans">{assessment.report_markdown || "No report recorded."}</pre>
      </details>)}
    </section>}
    {!voided && <section className="space-y-3"><h2 className="text-lg font-semibold">Historical extracted fields</h2>
      <dl className="divide-y divide-border">{data?.fields.map((field) => <div key={field.id} className="grid sm:grid-cols-2 gap-2 py-2 text-sm"><dt className="text-muted-foreground break-words">{field.field_key.replace(/_/g, " ")}</dt><dd className="break-words">{field.field_value || "—"}</dd></div>)}</dl>
    </section>}
    <section className="space-y-3"><h2 className="text-lg font-semibold">Audit history</h2>
      {data?.audit.map((event) => <div key={event.id} className="flex flex-wrap justify-between gap-2 border-b border-border py-2 text-sm"><span>{event.event_type.replace(/_/g, " ")}</span><span className="text-muted-foreground">{formatDateShort(event.created_at)}</span></div>)}
    </section>
  </div>;
}