import { PDFDocument } from "npm:pdf-lib@1.17.1";
import { createClient } from "npm:@supabase/supabase-js@2";
import { validateLibraryFile } from "../_shared/revenueLibraryQuality.ts";
export async function prepareSource(client: ReturnType<typeof createClient>, userId: string, accountId: string,
  input: {kind: string; text?: string; storage_path?: string; contract_id?: string}) {
  const source = {id:crypto.randomUUID(), kind:input.kind, name:"Pasted content", storage_path:input.storage_path || null, contract_id:input.contract_id || null};
  let pageCount = 0;
  let text: string | null = null;
  let attachment: {mime:string; data:string; name:string} | null = null;
  if (input.kind === "content") text = input.text?.trim() || "";
  else if (input.kind === "contract") {
    const {data: contract, error} = await client.from("live_contract_imports").select("id,status,contract_name,file_name").eq("id",input.contract_id).eq("account_id",accountId).single();
    if (error || !contract) throw new Error("Contract not found or unavailable to your account.");
    if (["archived","voided"].includes(contract.status)) throw new Error("Archived and voided contracts cannot be ingested into the library.");
    source.name = contract.contract_name || contract.file_name || "Contract results";
    const {data: extraction, error: extractionError} = await client.from("live_contract_extractions").select("raw_text").eq("import_id",contract.id).eq("account_id",accountId).order("extracted_at",{ascending:false}).limit(1).maybeSingle();
    if (extractionError) throw extractionError;
    if (!extraction?.raw_text?.trim()) throw new Error("This contract has no extracted source text. Complete contract ingestion first.");
    text = extraction.raw_text;
  } else {
    const path = input.storage_path || "";
    if (!path.startsWith(`${userId}/revenue-library/`) || path.includes("..")) throw new Error("Source document must belong to the signed-in uploader.");
    const {data:file, error} = await client.storage.from("documents").download(path);
    if (error || !file) throw new Error("Source document is unavailable.");
    const name = path.split("/").pop() || "document";
    const issue = validateLibraryFile({name,size:file.size}); if(issue) throw new Error(issue);
    source.name=name;
    if (/\.(txt|csv)$/i.test(name)) text=await file.text();
    else {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const mime = /\.pdf$/i.test(name)?"application/pdf":/\.png$/i.test(name)?"image/png":"image/jpeg";
      if (mime === "application/pdf" && new TextDecoder().decode(bytes.slice(0,5)) !== "%PDF-") throw new Error("Invalid PDF file.");
      if (mime === "image/png" && !(bytes[0]===137 && bytes[1]===80 && bytes[2]===78 && bytes[3]===71)) throw new Error("Invalid PNG file.");
      if (mime === "image/jpeg" && !(bytes[0]===255 && bytes[1]===216)) throw new Error("Invalid JPEG file.");
      pageCount = mime === "application/pdf" ? (await PDFDocument.load(bytes)).getPageCount() : 1;
      let binary="";
      for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
      attachment={mime,data:`data:${mime};base64,${btoa(binary)}`,name};
    }
  }
  if (text !== null && (!text.trim() || text.length > 60000)) throw new Error("Source text must contain 1–60,000 characters. Split larger sources before ingestion.");
  return {source,text,attachment,pageCount};
}