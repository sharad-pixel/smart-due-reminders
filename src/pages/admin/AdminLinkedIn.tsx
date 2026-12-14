import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { Linkedin, Plus, Sparkles, Save, Copy, CalendarClock, CheckCircle2, AlertTriangle, ExternalLink, History } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useFounderAuth } from '@/hooks/useFounderAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { blogPosts } from '@/lib/blogConfig';
import { CONSULTING_SERVICES } from '@/lib/consultingServices';
import { toast } from 'sonner';

type Status = 'draft' | 'pending_approval' | 'approved' | 'scheduled' | 'published' | 'cancelled';
interface Post { id: string; title: string; body: string; status: Status; source_url: string | null; source_title: string | null; image_url: string | null; scheduled_at: string | null; published_url: string | null; created_at: string; }
interface Editor { id?: string; title: string; body: string; source_url: string; source_title: string; image_url: string; source_excerpt: string; }
interface Event { id: string; event: string; from_status: string | null; to_status: string; created_at: string; }
interface Result { posts?: Post[]; count?: number; post?: Post; events?: Event[]; body?: string; connected?: boolean; automation_ready?: boolean; reason?: string; }
const emptyEditor = (): Editor => ({ title:'',body:'',source_url:'',source_title:'',image_url:'',source_excerpt:'' });
const labels: Record<Status,string> = {draft:'Draft',pending_approval:'Awaiting approval',approved:'Approved',scheduled:'Planned · automation blocked',published:'Posted manually',cancelled:'Cancelled'};
const serviceSources = [
 {title:'AI Revenue Intelligence',url:'https://recouply.ai/revenue-intelligence',excerpt:'AI Revenue Intelligence connects accounts receivable, payment behavior, and revenue risk insights.'},
 ...CONSULTING_SERVICES.map(service=>({title:service.name,url:`https://recouply.ai${service.path}`,excerpt:service.promise})),
];
async function request(payload: Record<string,unknown>): Promise<Result> {
 const {data,error} = await supabase.functions.invoke('linkedin-publishing',{body:payload});
 if(error) {
  let message = error.message;
  if(error instanceof FunctionsHttpError) { try { const detail = await error.context.json(); message = detail.error || message; } catch { /* Preserve original failure. */ } }
  throw new Error(message);
 }
 return data;
}
function date(value: string) { return new Date(value).toLocaleString(); }
export default function AdminLinkedIn() {
 const {isFounder,founderProfile} = useFounderAuth();
 const client = useQueryClient();
 const [params,setParams] = useSearchParams();
 const filter = params.get('status') || 'all';
 const page = Math.max(1,Number(params.get('page')) || 1);
 const [editor,setEditor] = useState<Editor>(emptyEditor);
 const [selected,setSelected] = useState<Post | null>(null);
 const [dirty,setDirty] = useState(false);
 const [plannedDate,setPlannedDate] = useState('');
 const [postedUrl,setPostedUrl] = useState('');
 const [confirm,setConfirm] = useState<'approve'|'cancel'|'record_published'|null>(null);
 const [historyPage,setHistoryPage] = useState(1);
 const key = ['admin-linkedin',founderProfile?.id];
 const connection = useQuery({queryKey:[...key,'connection'],queryFn:()=>request({action:'status'}),enabled:isFounder});
 const posts = useQuery({queryKey:[...key,'posts',filter,page],queryFn:()=>request({action:'list',filter,page}),enabled:isFounder});
 const history = useQuery({queryKey:[...key,'history',selected?.id,historyPage],queryFn:()=>request({action:'history',id:selected?.id,page:historyPage}),enabled:isFounder && !!selected?.id});
 function load(post: Post) {
  setSelected(post); setEditor({id:post.id,title:post.title,body:post.body,source_url:post.source_url || '',source_title:post.source_title || '',image_url:post.image_url || '',source_excerpt:''});
  setDirty(false);setHistoryPage(1);setPostedUrl(post.published_url || '');
  setPlannedDate(post.scheduled_at ? new Date(new Date(post.scheduled_at).getTime()-new Date(post.scheduled_at).getTimezoneOffset()*60000).toISOString().slice(0,16) : '');
 }
 const mutation = useMutation({
  mutationFn:request,
  onSuccess:result=> { if(result.post) load(result.post); client.invalidateQueries({queryKey:key});toast.success('Draft updated. No automatic post was sent.'); },
  onError:(error:Error)=>toast.error(error.message),
 });
 const generate = useMutation({mutationFn:()=>request({action:'generate',title:editor.title,source_url:editor.source_url || null,source_title:editor.source_title || null,source_excerpt:editor.source_excerpt}),onSuccess:result=> { setEditor(previous=>({...previous,body:result.body || ''}));setDirty(true);toast.success('AI draft ready for your review.'); },onError:(error:Error)=>toast.error(error.message)});
 function update(field: keyof Editor,value: string) {setEditor(previous=>({...previous,[field]:value}));setDirty(true);}
 function chooseSource(value: string) {
  if(value.startsWith('blog:')) { const post = blogPosts.find(p=>p.slug === value.slice(5)); if(post) setEditor(previous=>({...previous,title:post.title,source_url:`https://recouply.ai/blog/${post.slug}`,source_title:post.title,image_url:post.shareImage,source_excerpt:post.excerpt})); }
  else { const source = serviceSources[Number(value)];if(source) setEditor(previous=>({...previous,title:source.title,source_url:source.url,source_title:source.title,image_url:'',source_excerpt:source.excerpt})); }
  setDirty(true);
 }
 const busy = mutation.isPending || generate.isPending;
 const locked = selected?.status === 'published' || selected?.status === 'cancelled';
 const canAct = !!selected && !dirty && !busy;
 function action(name: string) { mutation.mutate({action:name,id:selected?.id,...(name==='schedule' ? {scheduled_at:new Date(plannedDate).toISOString()} : {}),...(name==='record_published' ? {published_url:postedUrl} : {})}); }
 function changeList(status: string,newPage=1) {setParams(previous=> {previous.set('status',status);previous.set('page',String(newPage));return previous;});}
 return <AdminLayout title="LinkedIn Publishing" description="Prepare, review, and approve posts for the Recouply.ai company page.">
  <div className="space-y-6 min-w-0">
   <Card className="border-primary/30 bg-primary/5"><CardContent className="p-4 flex gap-3"><AlertTriangle className="h-5 w-5 shrink-0 text-primary mt-0.5"/><div className="min-w-0"><p className="font-semibold">Company-page automation is not enabled</p><p className="text-sm text-muted-foreground mt-1">{connection.data?.reason || 'Drafts and approvals are available. LinkedIn company-page permissions must be approved before automatic posting can be enabled.'}</p><div className="flex flex-wrap gap-3 mt-3"><Badge variant="outline">{connection.data?.connected ? 'LinkedIn connected · personal scope only' : 'Checking LinkedIn connection'}</Badge><a className="text-sm text-primary underline" href="https://www.linkedin.com/developers/apps" target="_blank" rel="noopener noreferrer">Create a LinkedIn developer app <ExternalLink className="inline h-3 w-3"/></a></div>{connection.isError && <p role="alert" className="text-sm text-destructive">Unable to check connection. Publishing remains disabled.</p>}</div></CardContent></Card>
   <div className="grid xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-6">
    <Card className="min-w-0"><CardHeader className="flex flex-row items-center justify-between gap-3"><CardTitle className="text-lg">{selected ? 'Edit draft' : 'New company-page draft'}</CardTitle><Button variant="outline" size="sm" disabled={busy} onClick={()=>{setSelected(null);setEditor(emptyEditor());setDirty(false);setPlannedDate('');setPostedUrl('');}}><Plus className="h-4 w-4 mr-1"/>New draft</Button></CardHeader><CardContent className="space-y-4">
     <fieldset disabled={busy || locked} className="space-y-4">
      <div className="space-y-2"><Label htmlFor="linkedin-source">Start from an article or service</Label><Select onValueChange={chooseSource}><SelectTrigger id="linkedin-source"><SelectValue placeholder="Choose a content source"/></SelectTrigger><SelectContent>{serviceSources.map((source,i)=><SelectItem key={source.url} value={String(i)}>{source.title}</SelectItem>)}{blogPosts.map(post=><SelectItem key={post.slug} value={`blog:${post.slug}`}>{post.title}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label htmlFor="linkedin-title">Internal draft title</Label><Input id="linkedin-title" value={editor.title} maxLength={200} onChange={e=>update('title',e.target.value)} placeholder="What would you like to share?"/></div>
      <div className="space-y-2"><div className="flex items-center justify-between gap-2"><Label htmlFor="linkedin-body">Post text</Label><Button type="button" variant="outline" size="sm" disabled={!editor.title.trim() || busy || locked} onClick={()=>generate.mutate()}><Sparkles className="h-4 w-4 mr-1"/>{generate.isPending ? 'Writing draft…' : 'Generate AI draft'}</Button></div><Textarea id="linkedin-body" value={editor.body} maxLength={3000} onChange={e=>update('body',e.target.value)} rows={10} placeholder="Write your company-page post, or generate a draft to review."/><p className="text-xs text-muted-foreground">{editor.body.length.toLocaleString()} / 3,000 characters · AI drafts use workspace AI credits.</p></div>
      <div className="space-y-2"><Label htmlFor="linkedin-url">Recouply.ai article or service URL (optional)</Label><Input id="linkedin-url" type="url" value={editor.source_url} onChange={e=>{update('source_url',e.target.value);setEditor(previous=>({...previous,source_title:'',image_url:'',source_excerpt:''}));}} placeholder="https://recouply.ai/…"/></div>
     </fieldset>
     {selected && <Badge variant="secondary">{labels[selected.status]}</Badge>}
     <div className="flex flex-wrap gap-2"><Button disabled={busy || locked || !editor.title.trim() || (!!selected && !dirty)} onClick={()=>mutation.mutate({action:'save',...editor,source_url:editor.source_url || null,image_url:editor.image_url || null,source_title:editor.source_title || null})}><Save className="h-4 w-4 mr-2"/>Save draft</Button><Button variant="outline" disabled={!canAct || !['draft','approved','scheduled'].includes(selected?.status || '') || !editor.body.trim()} onClick={()=>action('submit')}>Request approval</Button>{selected?.status==='pending_approval' && <Button disabled={!canAct} onClick={()=>setConfirm('approve')}><CheckCircle2 className="h-4 w-4 mr-2"/>Review and approve</Button>}</div>
     {dirty && selected && <p className="text-xs text-muted-foreground">Save changes before taking action. Editing resets approval and any planned date.</p>}
     {selected && ['approved','scheduled'].includes(selected.status) && <div className="border-t pt-4 space-y-4"><div className="space-y-2"><Label htmlFor="linkedin-date">Planned publishing date · your local time</Label><Input id="linkedin-date" type="datetime-local" value={plannedDate} onChange={e=>setPlannedDate(e.target.value)}/><Button variant="outline" disabled={!canAct || !plannedDate || !Number.isFinite(Date.parse(plannedDate)) || Date.parse(plannedDate)<=Date.now()} onClick={()=>action('schedule')}><CalendarClock className="h-4 w-4 mr-2"/>Save planned date</Button><p className="text-xs text-muted-foreground">This records your plan only. No automatic post or reminder runs until company-page access is enabled.</p></div><div className="space-y-2"><Label htmlFor="linkedin-posted-url">Already posted manually? Add its LinkedIn URL</Label><Input id="linkedin-posted-url" value={postedUrl} onChange={e=>setPostedUrl(e.target.value)} placeholder="https://www.linkedin.com/feed/update/…"/><Button variant="outline" disabled={!canAct || !postedUrl.trim()} onClick={()=>setConfirm('record_published')}>Record manual publication</Button></div></div>}
     {selected && !locked && <Button variant="ghost" disabled={!canAct} onClick={()=>setConfirm('cancel')}>Cancel draft</Button>}
    </CardContent></Card>
    <div className="space-y-4 min-w-0"><Card><CardHeader><CardTitle className="text-lg">Company-page preview</CardTitle><p className="text-xs text-muted-foreground">Illustrative preview. LinkedIn may render links differently.</p></CardHeader><CardContent><div className="flex items-center gap-3 mb-4"><div className="bg-primary/10 p-2 rounded-md"><Linkedin className="h-6 w-6 text-primary"/></div><div><p className="font-semibold">Recouply.ai</p><p className="text-xs text-muted-foreground">Company page · Public post</p></div></div><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{editor.body || 'Your draft preview will appear here.'}</p>{editor.source_url && <div className="border rounded-lg overflow-hidden mt-4">{editor.image_url && <img src={editor.image_url} alt={editor.source_title || 'Article preview'} className="w-full aspect-[1200/630] object-cover"/>}<div className="p-3"><p className="text-sm font-medium">{editor.source_title || editor.title}</p><p className="text-xs text-muted-foreground break-all">{editor.source_url}</p></div></div>}<Button className="mt-4" variant="outline" disabled={!editor.body.trim()} onClick={async()=>{try{await navigator.clipboard.writeText([editor.body,editor.source_url].filter(Boolean).join('\n\n'));toast.success('Post copied. Paste it into the Recouply.ai company page.');}catch{toast.error('Could not copy. Select and copy the post text manually.');}}}><Copy className="h-4 w-4 mr-2"/>Copy for manual posting</Button>{selected?.published_url && <a className="block text-sm underline text-primary mt-3" href={selected.published_url} target="_blank" rel="noopener noreferrer">View published post</a>}</CardContent></Card>
    {selected && <Card><CardHeader><CardTitle className="text-base flex gap-2 items-center"><History className="h-4 w-4"/>Activity history</CardTitle></CardHeader><CardContent className="space-y-3">{history.isLoading ? <p className="text-sm text-muted-foreground">Loading history…</p> : history.isError ? <p role="alert" className="text-sm text-destructive">Could not load activity history.</p> : history.data?.events?.map(event=><div key={event.id} className="text-sm border-b pb-2"><p>{event.event==='created' ? 'Draft created' : event.event==='edited' ? 'Draft edited' : `${event.from_status ? labels[event.from_status as Status] : ''} → ${labels[event.to_status as Status]}`}</p><p className="text-xs text-muted-foreground">{date(event.created_at)}</p></div>)}<div className="flex gap-2"><Button size="sm" variant="ghost" disabled={historyPage<=1} onClick={()=>setHistoryPage(p=>p-1)}>Earlier page</Button><Button size="sm" variant="ghost" disabled={historyPage*10 >= (history.data?.count || 0)} onClick={()=>setHistoryPage(p=>p+1)}>Next history page</Button></div></CardContent></Card>}</div>
   </div>
   <Card><CardHeader className="flex flex-row flex-wrap gap-3 items-center justify-between"><CardTitle className="text-lg">Publishing queue & history</CardTitle><Select value={filter} onValueChange={value=>changeList(value)}><SelectTrigger className="w-56" aria-label="Filter posts"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All posts</SelectItem>{Object.entries(labels).map(([value,label])=><SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></CardHeader><CardContent className="space-y-3">{posts.isLoading ? <p>Loading drafts…</p> : posts.isError ? <div role="alert"><p className="text-destructive">Could not load drafts.</p><Button variant="outline" onClick={()=>posts.refetch()}>Retry loading drafts</Button></div> : !posts.data?.posts?.length ? <div className="py-8 text-center text-muted-foreground"><Linkedin className="mx-auto h-8 w-8 mb-3"/><p>No posts in this view.</p><p className="text-sm">Create a draft above. Nothing is published without your approval.</p></div> : posts.data.posts.map(post=><button key={post.id} disabled={busy} onClick={()=>load(post)} className="w-full rounded-lg border p-4 text-left flex flex-wrap justify-between gap-3 hover:bg-muted/50"><div className="min-w-0"><p className="font-medium break-words">{post.title}</p><p className="text-xs text-muted-foreground mt-1">{post.scheduled_at ? `Planned: ${date(post.scheduled_at)}` : `Created: ${date(post.created_at)}`}</p></div><Badge variant="outline">{labels[post.status]}</Badge></button>)}<div className="flex flex-wrap justify-between gap-3 items-center pt-3"><p className="text-xs text-muted-foreground">{posts.data?.count || 0} posts · Page {page}</p><div className="flex gap-2"><Button variant="outline" size="sm" disabled={page<=1} onClick={()=>changeList(filter,page-1)}>Previous</Button><Button variant="outline" size="sm" disabled={page*15 >= (posts.data?.count || 0)} onClick={()=>changeList(filter,page+1)}>Next</Button></div></div></CardContent></Card>
  </div>
  <AlertDialog open={!!confirm} onOpenChange={open=>!open && setConfirm(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{confirm==='approve' ? 'Approve this company-page draft?' : confirm==='cancel' ? 'Cancel this draft?' : 'Confirm manual publication?'}</AlertDialogTitle><AlertDialogDescription>{confirm==='approve' ? 'Confirm you reviewed the saved text and article link. Approval does not publish it; company-page automation remains disabled.' : confirm==='cancel' ? 'The draft remains in history, but its planned date will be removed.' : 'Confirm you posted this approved draft to the Recouply.ai company page. This records its link only and does not send another post.'}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Go back</AlertDialogCancel><AlertDialogAction onClick={()=>{if(confirm) action(confirm);setConfirm(null);}}>{confirm==='approve' ? 'Approve draft' : confirm==='cancel' ? 'Confirm cancellation' : 'Confirm posted manually'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
 </AdminLayout>;
}
