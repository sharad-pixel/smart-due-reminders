import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CheckCircle, AlertTriangle, XCircle, Sparkles, Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { runQualityChecks, type ImportFileType, type ExistingReferences } from "@/lib/dataCenter/dataQuality";
import type { ParsedFileData, ColumnMapping } from "../DataCenterUploadWizard";

interface DataCenterPreviewStepProps {
  parsedData: ParsedFileData;
  columnMappings: ColumnMapping[];
  fieldDefinitions: any[];
  fileType: ImportFileType;
  skipBlocking: boolean;
  onSkipBlockingChange: (v: boolean) => void;
  onBlockingRowsChange: (rows: number[]) => void;
}

interface AIAssessment {
  summary: string;
  outreach_readiness: string;
  matching_readiness: string;
  findings: { title: string; impact: "High" | "Medium" | "Low"; recommendation: string }[];
}

const CHUNK = 200;

async function fetchExisting(
  fileType: ImportFileType,
  rows: Record<string, unknown>[],
  map: Record<string, string>,
): Promise<ExistingReferences> {
  const values = (key: string) =>
    map[key]
      ? Array.from(new Set(rows.map((r) => String(r[map[key]] ?? "").trim()).filter(Boolean))).slice(0, 5000)
      : [];
  const lookup = async (table: "debtors" | "invoices", col: string, vals: string[]) => {
    const found = new Set<string>();
    for (let i = 0; i < vals.length; i += CHUNK) {
      const { data } = await (supabase as any).from(table).select(col).in(col, vals.slice(i, i + CHUNK));
      (data as any[] | null)?.forEach((d) => d[col] && found.add(String(d[col]).toUpperCase()));
    }
    return found;
  };
  if (fileType === "invoice_aging") {
    const ids = values("recouply_account_id");
    return ids.length ? { accountIds: await lookup("debtors", "reference_id", ids) } : {};
  }
  if (fileType === "payments") {
    const refs = values("recouply_invoice_id");
    const nums = values("payment_invoice_number");
    return {
      invoiceRefs: refs.length ? await lookup("invoices", "reference_id", refs) : undefined,
      invoiceNumbers: nums.length ? await lookup("invoices", "invoice_number", nums) : undefined,
    };
  }
  return {};
}

const levelClass = (l: string) =>
  l === "Ready" ? "text-green-700 border-green-600" : l === "Not ready" ? "text-destructive border-destructive" : "text-amber-700 border-amber-600";

export const DataCenterPreviewStep = ({
  parsedData,
  columnMappings,
  fieldDefinitions,
  fileType,
  skipBlocking,
  onSkipBlockingChange,
  onBlockingRowsChange,
}: DataCenterPreviewStepProps) => {
  const mappedColumns = columnMappings.filter((m) => m.fieldKey);
  const totalRows = parsedData.rows.length;
  const [onlyFlagged, setOnlyFlagged] = useState(false);

  const fieldMap = useMemo(
    () => Object.fromEntries(mappedColumns.map((m) => [m.fieldKey!, m.fileColumn])) as Record<string, string>,
    [columnMappings],
  );

  const existingQuery = useQuery({
    queryKey: ["dc-quality-existing", fileType, totalRows, JSON.stringify(fieldMap)],
    queryFn: () => fetchExisting(fileType, parsedData.rows, fieldMap),
    staleTime: 60_000,
  });

  const report = useMemo(
    () => runQualityChecks(parsedData.rows, fieldMap, fileType, existingQuery.data ?? {}),
    [parsedData.rows, fieldMap, fileType, existingQuery.data],
  );

  useEffect(() => {
    onBlockingRowsChange(report.blockingRows);
  }, [report.blockingRows]);

  const getFieldLabel = (key: string) => fieldDefinitions.find((f) => f.key === key)?.label || key;

  const aiReview = useMutation({
    mutationFn: async (): Promise<AIAssessment> => {
      const flagged = Object.keys(report.rowIssues).map(Number).slice(0, 18);
      const clean = parsedData.rows.map((_, i) => i).filter((i) => !report.rowIssues[i]).slice(0, 30 - flagged.length);
      const sampleRows = [...flagged, ...clean].map((i) => {
        const r: Record<string, unknown> = {};
        for (const [k, col] of Object.entries(fieldMap)) r[k] = parsedData.rows[i][col] ?? null;
        if (report.rowIssues[i]) r._issues = report.rowIssues[i].map((x) => x.label);
        return r;
      });
      const { data, error } = await supabase.functions.invoke("data-center-quality-assess", {
        body: {
          fileType,
          totalRows,
          score: report.score,
          outreachReadyPct: report.outreachReadyPct,
          matchReadyPct: report.matchReadyPct,
          mappedFields: Object.keys(fieldMap),
          checkCounts: report.checkCounts,
          sampleRows,
        },
      });
      if (error) {
        const body = await (error as any).context?.json?.().catch(() => null);
        throw new Error(body?.error || "Could not run the AI review.");
      }
      if (data?.error) throw new Error(data.error);
      return data.assessment;
    },
  });

  const checks = Object.entries(report.checkCounts).sort(
    (a, b) => (a[1].severity === b[1].severity ? b[1].count - a[1].count : a[1].severity === "blocker" ? -1 : 1),
  );
  const rowIdx = (onlyFlagged ? Object.keys(report.rowIssues).map(Number) : parsedData.rows.map((_, i) => i)).slice(0, 10);
  const scoreColor = report.score >= 90 ? "text-green-600" : report.score >= 70 ? "text-amber-600" : "text-destructive";
  const readiness = fileType === "payments" ? report.matchReadyPct : report.outreachReadyPct;
  const importing = totalRows - (skipBlocking ? report.blockingRows.length : 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className={`text-2xl font-bold ${scoreColor}`}>{report.score}</div>
            <p className="text-sm text-muted-foreground">Quality score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{readiness ?? "-"}%</div>
            <p className="text-sm text-muted-foreground">{fileType === "payments" ? "Ready to auto-match" : "Ready for outreach"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className={`text-2xl font-bold ${report.blockingRows.length ? "text-destructive" : "text-green-600"}`}>{report.blockingRows.length}</div>
            <p className="text-sm text-muted-foreground">Rows with errors</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className={`text-2xl font-bold ${report.warningRows ? "text-amber-600" : "text-green-600"}`}>{report.warningRows}</div>
            <p className="text-sm text-muted-foreground">Rows with warnings</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="py-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" /> Quality checkpoints
            {existingQuery.isFetching && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
          </CardTitle>
          <span className="text-xs text-muted-foreground">{totalRows} rows · {mappedColumns.length} mapped columns</span>
        </CardHeader>
        <CardContent className="space-y-2">
          {checks.length === 0 ? (
            <p className="text-sm text-green-700 flex items-center gap-2"><CheckCircle className="h-4 w-4" /> All checkpoints passed.</p>
          ) : (
            checks.map(([key, c]) => (
              <div key={key} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  {c.severity === "blocker" ? <XCircle className="h-4 w-4 text-destructive" /> : <AlertTriangle className="h-4 w-4 text-amber-600" />}
                  {c.label}
                </span>
                <Badge variant="outline">{c.count} {c.count === 1 ? "row" : "rows"}</Badge>
              </div>
            ))
          )}
          {report.blockingRows.length > 0 && (
            <div className="flex items-center justify-between gap-3 pt-3 border-t mt-2">
              <Label htmlFor="skip-blocking" className="text-sm font-normal">
                Skip rows with errors (they would break outreach or payment matching)
              </Label>
              <Switch id="skip-blocking" checked={skipBlocking} onCheckedChange={onSkipBlockingChange} />
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            {importing} of {totalRows} rows will be imported. Warning rows are imported and may land in review.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> AI data review</CardTitle>
          <Button size="sm" variant="outline" onClick={() => aiReview.mutate()} disabled={aiReview.isPending}>
            {aiReview.isPending ? <><Loader2 className="h-3 w-3 mr-2 animate-spin" /> Reviewing…</> : aiReview.data ? "Run again" : "Run AI review"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {!aiReview.data && !aiReview.isPending && !aiReview.error && (
            <p className="text-sm text-muted-foreground">
              AI looks for problems rules can miss — swapped dates, placeholder values, mixed currencies, odd amounts — and rates readiness for outreach and payment matching.
            </p>
          )}
          {aiReview.isPending && <Progress value={undefined} className="h-1 animate-pulse" />}
          {aiReview.error && <p className="text-sm text-destructive">{(aiReview.error as Error).message}</p>}
          {aiReview.data && (
            <>
              <p className="text-sm">{aiReview.data.summary}</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className={levelClass(aiReview.data.outreach_readiness)}>Outreach: {aiReview.data.outreach_readiness}</Badge>
                <Badge variant="outline" className={levelClass(aiReview.data.matching_readiness)}>Payment matching: {aiReview.data.matching_readiness}</Badge>
              </div>
              <ul className="space-y-2">
                {aiReview.data.findings.map((f, i) => (
                  <li key={i} className="text-sm border rounded-md p-2">
                    <div className="flex items-center gap-2 font-medium">
                      <Badge variant={f.impact === "High" ? "destructive" : "secondary"} className="text-[10px]">{f.impact}</Badge>
                      {f.title}
                    </div>
                    <p className="text-muted-foreground mt-1">{f.recommendation}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="py-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Data preview</CardTitle>
          <div className="flex items-center gap-2">
            <Label htmlFor="only-flagged" className="text-xs font-normal">Show flagged rows only</Label>
            <Switch id="only-flagged" checked={onlyFlagged} onCheckedChange={setOnlyFlagged} />
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                {mappedColumns.slice(0, 6).map((m) => (
                  <TableHead key={m.fileColumn} className="min-w-[120px]">{getFieldLabel(m.fieldKey!)}</TableHead>
                ))}
                <TableHead className="w-24">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rowIdx.map((i) => {
                const row = parsedData.rows[i];
                const issues = report.rowIssues[i] || [];
                const blocker = issues.some((x) => x.severity === "blocker");
                return (
                  <TableRow key={i}>
                    <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                    {mappedColumns.slice(0, 6).map((m) => (
                      <TableCell key={m.fileColumn} className="truncate max-w-[200px]">
                        {row[m.fileColumn] != null ? String(row[m.fileColumn]) : "-"}
                      </TableCell>
                    ))}
                    <TableCell>
                      {issues.length ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="outline" className={blocker ? "text-destructive border-destructive" : "text-amber-600 border-amber-600"}>
                              {blocker ? <XCircle className="h-3 w-3 mr-1" /> : <AlertTriangle className="h-3 w-3 mr-1" />}
                              {issues.length}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>{issues.map((x) => x.label).join(" · ")}</TooltipContent>
                        </Tooltip>
                      ) : (
                        <Badge variant="outline" className="text-green-600 border-green-600"><CheckCircle className="h-3 w-3 mr-1" />OK</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {rowIdx.length === 0 && <p className="text-xs text-muted-foreground text-center py-2">No flagged rows.</p>}
        </CardContent>
      </Card>
    </div>
  );
};
