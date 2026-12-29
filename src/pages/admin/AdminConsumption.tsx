import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useFounderAuth } from '@/hooks/useFounderAuth';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertTriangle, DollarSign, Pencil } from 'lucide-react';
import { toast } from 'sonner';

interface Service { service_key: string; name: string; billing_unit: string; unit_price_usd: string | null; enabled: boolean; approved: boolean; price_version_id: string | null; effective_from: string | null; }
interface Summary { services: Service[]; enabled_organizations: number; wallet_count: number; posted_balance_usd: string; held_balance_usd: string; settled_usage_usd: string; activation_ready: boolean; }
async function request(body: Record<string, unknown>): Promise<Summary> {
 const { data, error } = await supabase.functions.invoke('consumption-billing', { body });
 if (error) {
  let message = error.message;
  if (error instanceof FunctionsHttpError) { try { message = (await error.context.json()).error || message; } catch { /* Keep original error. */ } }
  throw new Error(message);
 }
 return data;
}
const money = (value: string | null | undefined) => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:6}).format(Number(value || 0));
export default function AdminConsumption() {
 const { isFounder, founderProfile } = useFounderAuth();
 const client = useQueryClient();
 const key = ['admin-consumption', founderProfile?.id];
 const summary = useQuery({ queryKey:key, queryFn:()=>request({action:'summary'}), enabled:isFounder });
 const [selected,setSelected] = useState<Service | null>(null);
 const [price,setPrice] = useState('');
 const save = useMutation({
  mutationFn:()=>request({action:'propose_price',service_key:selected?.service_key,unit_price_usd:price.trim()}),
  onSuccess:()=>{ client.invalidateQueries({queryKey:key});setSelected(null);toast.success('Price proposal saved. Billing remains inactive.'); },
  onError:(error:Error)=>toast.error(error.message),
 });
 return <AdminLayout title="Consumption Pricing" description="Review the USD service catalog and propose prices before activation.">
  <div className="space-y-6 min-w-0">
   <Card className="border-primary/30 bg-primary/5"><CardContent className="flex gap-3 p-5"><AlertTriangle className="h-5 w-5 shrink-0 text-primary"/><div><h2 className="font-semibold">Consumption billing is not active</h2><p className="mt-1 text-sm text-muted-foreground">The separate USD wallet is ready for validation. Existing credits and billing rules remain unchanged. Prices below are provisional; saving a proposal does not activate a service or charge anyone.</p></div></CardContent></Card>
   {summary.isLoading && <p role="status">Loading consumption catalog…</p>}
   {summary.isError && <div role="alert" className="rounded-lg border border-destructive/30 p-4"><p>{summary.error.message}</p><Button className="mt-3" variant="outline" onClick={()=>summary.refetch()}>Retry catalog</Button></div>}
   {summary.data && <>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
     {[['USD wallet balance',money(summary.data.posted_balance_usd)],['Funds reserved',money(summary.data.held_balance_usd)],['Settled service usage',money(summary.data.settled_usage_usd)],['Enabled organizations',String(summary.data.enabled_organizations)]].map(([label,value])=><Card key={label}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>)}
    </div>
    <Card><CardHeader><CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5"/>Service pricing catalog</CardTitle><p className="text-sm text-muted-foreground">Each saved proposal creates a new price version. Financial history is retained.</p></CardHeader><CardContent className="space-y-3">
     {summary.data.services.map(service=><div key={service.service_key} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-medium">{service.name}</p><p className="text-sm text-muted-foreground">Per {service.billing_unit}</p></div><div className="flex flex-wrap items-center gap-3"><span className="font-mono font-semibold">{service.unit_price_usd ? money(service.unit_price_usd) : 'Not priced'}</span><Badge variant="outline">{service.approved ? 'Approved version' : 'Provisional'}</Badge><Badge variant="secondary">{service.enabled ? 'Enabled' : 'Disabled'}</Badge><Button size="sm" variant="outline" aria-label={`Propose price for ${service.name}`} onClick={()=>{setSelected(service);setPrice(service.unit_price_usd || '');}}><Pencil className="mr-1 h-4 w-4"/>Propose price</Button></div></div>)}
    </CardContent></Card>
    <p className="text-sm text-muted-foreground">Provider costs, service bundles, spending limits and payment configuration must be validated before activation. Recouply.ai usage charges remain separate from your customers’ invoices.</p>
   </>}
  </div>
  <Dialog open={!!selected} onOpenChange={open=>{if(!open && !save.isPending)setSelected(null);}}><DialogContent><DialogHeader><DialogTitle>Propose a service price</DialogTitle><DialogDescription>{selected?.name}. The new version remains provisional and cannot charge customers.</DialogDescription></DialogHeader><form onSubmit={event=>{event.preventDefault();save.mutate();}} className="space-y-4"><div className="space-y-2"><Label htmlFor="consumption-price">Unit price in USD</Label><Input id="consumption-price" inputMode="decimal" value={price} maxLength={30} required onChange={event=>setPrice(event.target.value)} disabled={save.isPending}/></div><Button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving proposal…' : 'Save price proposal'}</Button></form></DialogContent></Dialog>
 </AdminLayout>;
}
