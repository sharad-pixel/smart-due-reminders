import { useState } from "react";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { RevenueLibraryItem } from "@/hooks/useRevenueLibrary";

export function RevenueLibraryEvidence({item}:{item:RevenueLibraryItem}) {
  const [open,setOpen]=useState(false);
  const metadata=item.metadata;
  const source=metadata?.ingestion_source;
  if(!source || typeof source !== "object" || Array.isArray(source))return null;
  const name=typeof source.name==="string"?source.name:"Ingested source";
  const path=typeof source.storage_path==="string"?source.storage_path:null;
  const text=typeof source.text==="string"?source.text:null;
  const evidence=Array.isArray(metadata?.evidence)?metadata.evidence.filter((e:unknown):e is {field:string;quote:string}=>typeof e==="object" && e!==null && "field" in e && typeof e.field==="string" && "quote" in e && typeof e.quote==="string"):[];
  const issues=Array.isArray(metadata?.quality_issues)?metadata.quality_issues.filter((s:unknown):s is string=>typeof s==="string"):[];
  const download=async()=>{
    if(!path)return;
    const {data,error}=await supabase.storage.from("documents").download(path);
    if(error||!data){toast.error("This private source is available only to its uploader.");return;}
    const url=URL.createObjectURL(data);const link=document.createElement("a");link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <><Button variant="ghost" size="sm" className="mt-1" onClick={()=>setOpen(true)}><FileText className="h-3 w-3 mr-1"/>Source evidence</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle>{item.name} — Source evidence</DialogTitle><DialogDescription className="break-all">{name}</DialogDescription></DialogHeader><div className="space-y-3">{evidence.map((e,i)=><blockquote key={i} className="border-l-2 pl-3 text-sm break-words"><strong>{e.field}: </strong>{e.quote}</blockquote>)}{issues.map((issue,i)=><p key={i} className="text-sm text-muted-foreground">{issue}</p>)}{text && <details><summary className="cursor-pointer text-sm">Original source content</summary><pre className="whitespace-pre-wrap break-words text-xs mt-3 font-sans">{text}</pre></details>}{path && <Button variant="outline" onClick={()=>void download()}><FileText className="h-4 w-4 mr-2"/>Download private source</Button>}</div></DialogContent></Dialog></>;
}