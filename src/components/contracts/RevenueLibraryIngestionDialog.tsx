import { OcrPricingNotice } from "@/components/ocr/OcrPricingNotice";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAccountId } from "@/hooks/useAccountId";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Loader2, Sparkles, Upload, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errorMessage";
import { REVENUE_TYPES, RECOGNITION_METHODS, type RevenueLibraryItem } from "@/hooks/useRevenueLibrary";
import { candidateQuality, validateLibraryFile, libraryIngestionModel, type LibraryCandidate } from "../../../supabase/functions/_shared/revenueLibraryQuality";

interface IngestionResult {
  items: LibraryCandidate[];
  source_text: string | null;
  source: { id: string; kind: string; name: string; storage_path: string | null; contract_id: string | null };
  warnings: string[];
}
export function RevenueLibraryIngestionDialog({ open, onOpenChange, existing }: {open: boolean; onOpenChange: (open: boolean) => void; existing: RevenueLibraryItem[]}) {
  const account = useAccountId();
  const qc = useQueryClient();
  const [mode, setMode] = useState("content");
  const [model, setModel] = useState<string>(libraryIngestionModel);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [contractId, setContractId] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<IngestionResult | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [acknowledged, setAcknowledged] = useState(false);
  const [saved, setSaved] = useState(false);
  const contracts = useQuery({
    queryKey: ["library-source-contracts", account.accountId], enabled: open && !!account.accountId,
    queryFn: async () => {
      if (!account.accountId) return [];
      const { data, error } = await supabase.from("live_contract_imports").select("id,contract_name,file_name")
        .eq("account_id", account.accountId).not("status", "in", "(archived,voided)").order("created_at", {ascending: false}).limit(100);
      if (error) throw error;
      return data || [];
    },
  });
  const updateItem = (index: number, patch: Partial<LibraryCandidate>) => {
    setResult(r => r ? {...r, items: r.items.map((item, i) => i === index ? {...item, ...patch} : item)} : r);
    setAcknowledged(false);
  };
  const analyze = async () => {
    if (!account.userId || !account.accountId) return;
    setBusy(true); setProgress("Preparing source…"); setSaved(false);
    let path: string | null = null;
    try {
      if (mode === "document") {
        if (!file) throw new Error("Choose a document.");
        const issue = validateLibraryFile(file); if (issue) throw new Error(issue);
        path = `${account.userId}/revenue-library/${crypto.randomUUID()}/${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const {error} = await supabase.storage.from("documents").upload(path, file, {upsert:false});
        if (error) throw error;
      }
      setProgress("Extracting and classifying data points…");
      const { data, error } = await supabase.functions.invoke("revenue-library-ingest", {
        body: {kind: mode, model, text: mode === "content" ? text : undefined, storage_path: path || undefined, contract_id: mode === "contract" ? contractId : undefined},
      });
      if (error) throw error;
      if (!(data instanceof Response) || !data.body) throw new Error("Ingestion did not return a result stream.");
      const reader = data.body.getReader(); const decoder = new TextDecoder(); let pending = ""; let completed = false;
      const processLine = (line: string) => {
        if (!line.startsWith("data: ")) return;
        const event = JSON.parse(line.slice(6));
        if (event.error) throw new Error(event.error);
        if (event.progress) setProgress(event.progress);
        if (event.result) { setResult(event.result); setSelected(event.result.items.map((_: unknown, i: number) => i)); setAcknowledged(false); completed = true; }
      };
      try {
        while (true) {
          const {value, done} = await reader.read();
          if (done) break;
          pending += decoder.decode(value, {stream:true});
          const lines = pending.split("\n"); pending = lines.pop() || ""; lines.forEach(processLine);
        }
        pending += decoder.decode(); processLine(pending);
      } finally { reader.releaseLock(); }
      if (!completed) throw new Error("Ingestion ended without a result. Your source has been preserved.");
    } catch (error) {
      if (path) { const {error: cleanupError} = await supabase.storage.from("documents").remove([path]); if (cleanupError) toast.error("The unused source could not be removed."); }
      toast.error(errorMessage(error, "Unable to ingest source. Your input is preserved."));
    } finally { setBusy(false); }
  };
  const issuesFor = (item: LibraryCandidate, index: number) => candidateQuality(item, result?.source_text ?? null,
    [...existing, ...(result?.items.filter((_,i)=>i !== index && selected.includes(i)) || [])]);
  const blocked = !!result && selected.some(i => issuesFor(result.items[i], i).some(issue => issue.blocking));
  const warnings = !!result && (result.warnings.length > 0 || selected.some(i => issuesFor(result.items[i], i).length > 0));
  const accept = async () => {
    if (!result || !account.accountId || !account.userId || blocked || !selected.length || (warnings && !acknowledged)) return;
    setBusy(true); setProgress("Saving reviewed library items…");
    try {
      const {data: fresh, error: readError} = await supabase.from("revenue_library_items").select("name,sku").eq("account_id",account.accountId);
      if (readError) throw readError;
      for (const i of selected) {
        const issues = candidateQuality(result.items[i],result.source_text, [...(fresh || []), ...result.items.filter((_,j)=>j !== i && selected.includes(j))]);
        if (issues.some(issue=>issue.blocking)) throw new Error(issues.find(issue=>issue.blocking)?.message || "Quality review failed.");
      }
      const rows = selected.map(i => {
        const item = result.items[i];
        return {
          account_id: account.accountId, user_id: account.userId, name:item.name.trim(), description:item.description, sku:item.sku,
          revenue_type:item.revenue_type || "other", recognition_method:item.recognition_method || "point_in_time",
          performance_obligation:item.performance_obligation, standalone_selling_price:item.standalone_selling_price,
          currency:item.currency || "USD", default_term_months:item.default_term_months, billing_frequency:item.billing_frequency, is_active:true,
          metadata: {ingestion_source: {...result.source, text: result.source_text}, evidence:item.evidence, extraction_confidence:item.confidence,
            quality_issues:issuesFor(item,i).map(issue=>issue.message), reviewed_at:new Date().toISOString(), reviewed_by:account.userId},
        };
      });
      const {error} = await supabase.from("revenue_library_items").insert(rows);
      if (error) throw error;
      await qc.invalidateQueries({queryKey:["revenue-library"]}); setSaved(true);
      toast.success(`${rows.length} reviewed item${rows.length === 1 ? "" : "s"} added to the library`);
    } catch(error) {toast.error(errorMessage(error,"Could not save reviewed items."));}
    finally {setBusy(false);}
  };
  const close = async () => {
    if (busy) return;
    if (result?.source.storage_path && !saved) {
      const {error} = await supabase.storage.from("documents").remove([result.source.storage_path]);
      if (error) {toast.error("Could not remove unused source. Try closing again."); return;}
    }
    setResult(null); setSaved(false); setSelected([]); onOpenChange(false);
  };
  return <Dialog open={open} onOpenChange={value=>{if(!value) void close();}}>
    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" onInteractOutside={e=>{if(busy)e.preventDefault();}}>
      <DialogHeader><DialogTitle>Ingest into Revenue Library</DialogTitle><DialogDescription>Source documents and reviewed data points</DialogDescription></DialogHeader>
      {mode === "document" && !result && (!file || /\.(pdf|png|jpe?g)$/i.test(file.name)) && <OcrPricingNotice />}
      {saved ? <div className="space-y-4 py-6"><CheckCircle2 className="h-8 w-8 text-primary"/><p>Reviewed items are now in your library.</p><Button onClick={()=>void close()}>Done</Button></div> : result ? <div className="space-y-5">
        <div className="flex justify-between gap-3 flex-wrap"><p className="text-sm text-muted-foreground break-all">{result.source.name} · {result.items.length} extracted items</p><Badge variant="outline">Review required</Badge></div>
        {result.warnings.map(w=><p key={w} className="text-sm text-muted-foreground">{w}</p>)}
        {!result.items.length && <p>No supported products or services were found. Nothing has been added.</p>}
        {result.items.map((item,index)=><section key={index} className="border rounded-md p-4 space-y-3">
          <div className="flex items-center gap-3"><Checkbox id={`include-${index}`} checked={selected.includes(index)} disabled={busy} onCheckedChange={v=>setSelected(s=>v?[...s,index]:s.filter(i=>i!==index))}/><Label htmlFor={`include-${index}`}>Include item {index+1}</Label><Badge variant="secondary">{Math.round(item.confidence*100)}% confidence</Badge></div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label htmlFor={`name-${index}`}>Name</Label><Input id={`name-${index}`} maxLength={200} value={item.name} disabled={busy} onChange={e=>updateItem(index,{name:e.target.value})}/></div>
            <div><Label htmlFor={`sku-${index}`}>SKU</Label><Input id={`sku-${index}`} maxLength={100} value={item.sku || ""} disabled={busy} onChange={e=>updateItem(index,{sku:e.target.value || null})}/></div>
            <div><Label>Revenue type</Label><Select disabled={busy} value={item.revenue_type || ""} onValueChange={v=>{const match=REVENUE_TYPES.find(t=>t.value===v); if(match)updateItem(index,{revenue_type:match.value});}}><SelectTrigger aria-label={`Revenue type ${index+1}`}><SelectValue placeholder="Select classification"/></SelectTrigger><SelectContent>{REVENUE_TYPES.map(t=><SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Recognition method</Label><Select disabled={busy} value={item.recognition_method || ""} onValueChange={v=>{const match=RECOGNITION_METHODS.find(t=>t.value===v);if(match)updateItem(index,{recognition_method:match.value});}}><SelectTrigger aria-label={`Recognition method ${index+1}`}><SelectValue placeholder="Select recognition"/></SelectTrigger><SelectContent>{RECOGNITION_METHODS.map(t=><SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select></div>
            <div><Label htmlFor={`ssp-${index}`}>Standalone selling price</Label><Input id={`ssp-${index}`} type="number" min="0" step="0.01" disabled={busy} value={item.standalone_selling_price ?? ""} onChange={e=>updateItem(index,{standalone_selling_price:e.target.value === "" ? null : Number(e.target.value)})}/></div>
            <div><Label htmlFor={`currency-${index}`}>Currency</Label><Input id={`currency-${index}`} maxLength={3} disabled={busy} value={item.currency || ""} onChange={e=>updateItem(index,{currency:e.target.value.toUpperCase() || null})}/></div>
            <div className="sm:col-span-2"><Label htmlFor={`obligation-${index}`}>Performance obligation</Label><Textarea id={`obligation-${index}`} maxLength={2000} disabled={busy} value={item.performance_obligation || ""} onChange={e=>updateItem(index,{performance_obligation:e.target.value || null})}/></div>
          </div>
          <details><summary className="text-sm cursor-pointer">Source evidence and data points</summary><p className="text-sm mt-2">{item.description || "No description extracted."}</p><dl className="text-xs text-muted-foreground mt-2"><dt>Term / billing</dt><dd>{item.default_term_months ?? "Unknown"} months · {item.billing_frequency || "Unknown"}</dd></dl>{item.evidence.map((e,i)=><blockquote key={i} className="border-l-2 pl-3 mt-2 text-sm break-words"><span className="font-medium">{e.field}: </span>{e.quote}</blockquote>)}</details>
          <ul className="space-y-1">{issuesFor(item,index).map(issue=><li key={issue.code} className={issue.blocking?"text-sm text-destructive":"text-sm text-muted-foreground"}>{issue.message}</li>)}</ul>
        </section>)}
        {warnings && <div className="flex items-start gap-3"><Checkbox id="quality-review" disabled={busy} checked={acknowledged} onCheckedChange={v=>setAcknowledged(v===true)}/><Label htmlFor="quality-review" className="leading-relaxed">I reviewed the source evidence and accept the listed gaps. Missing values will remain missing.</Label></div>}
        <div className="flex items-center justify-end gap-3 flex-wrap"><Button variant="outline" disabled={busy} onClick={()=>void close()}>Discard</Button><Button onClick={()=>void accept()} disabled={busy || blocked || !selected.length || (warnings && !acknowledged)}>Add {selected.length} reviewed items</Button></div>
      </div> : <div className="space-y-4">
        <Tabs value={mode} onValueChange={setMode}><TabsList className="w-full"><TabsTrigger value="content" disabled={busy}>Content</TabsTrigger><TabsTrigger value="document" disabled={busy}>Document</TabsTrigger><TabsTrigger value="contract" disabled={busy}>Contract results</TabsTrigger></TabsList>
          <TabsContent value="content"><Label htmlFor="library-content">Source content</Label><Textarea id="library-content" className="min-h-48" maxLength={60000} value={text} disabled={busy} onChange={e=>setText(e.target.value)}/><p className="text-xs text-muted-foreground mt-2">{text.length.toLocaleString()} / 60,000 characters</p></TabsContent>
          <TabsContent value="document" className="space-y-3"><Label htmlFor="library-document">Source document</Label><Input id="library-document" type="file" accept=".pdf,.txt,.csv,.png,.jpg,.jpeg" disabled={busy} onChange={e=>{const next=e.target.files?.[0];if(next){const issue=validateLibraryFile(next);if(issue){toast.error(issue);e.target.value="";setFile(null);}else setFile(next);}}}/><p className="text-xs text-muted-foreground">PDF, TXT, CSV, PNG or JPEG · up to 5MB · private source</p></TabsContent>
          <TabsContent value="contract"><Label>Contract ingestion results</Label><Select value={contractId} disabled={busy} onValueChange={setContractId}><SelectTrigger aria-label="Source contract"><SelectValue placeholder="Choose a contract"/></SelectTrigger><SelectContent>{(contracts.data || []).map(c=><SelectItem value={c.id} key={c.id}>{c.contract_name || c.file_name || c.id}</SelectItem>)}</SelectContent></Select>{contracts.isError && <p className="text-sm text-destructive">Unable to load contracts.</p>}</TabsContent>
        </Tabs>
        <div><Label>AI model</Label><Select value={model} disabled={busy} onValueChange={setModel}><SelectTrigger aria-label="AI model"><SelectValue placeholder="Choose an available model"/></SelectTrigger><SelectContent><SelectItem value="google/gemini-3.8-flash">Gemini 3.8 Flash</SelectItem><SelectItem value="openai/gpt-6-astra">GPT-6 Astra</SelectItem></SelectContent></Select></div>
        <div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={()=>void close()}>Cancel</Button><Button onClick={()=>void analyze()} disabled={busy || !model || !account.accountId || (mode==="content"?!text.trim():mode==="document"?!file:!contractId)}>{busy?<Loader2 className="h-4 w-4 mr-2 animate-spin"/>:<Sparkles className="h-4 w-4 mr-2"/>}Ingest and classify</Button></div>
      </div>}
      {busy && <p role="status" className="text-sm text-muted-foreground">{progress}</p>}
    </DialogContent>
  </Dialog>;
}