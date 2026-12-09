import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Ban } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";

export function VoidContractButton({ importId, contractName }: { importId: string; contractName: string }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const voidContract = async () => {
    if (confirmation !== "VOID") return;
    setPending(true);
    try {
      const { error } = await supabase.rpc("set_contract_lifecycle", { p_import_id: importId, p_status: "voided", p_confirm_void: true });
      if (error) throw error;
      await qc.invalidateQueries();
      setOpen(false);
      toast.success("Contract permanently voided. All assessments removed.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to void contract");
    } finally {
      setPending(false);
    }
  };
  return <>
    <Button variant="outline" size="sm" className="text-destructive border-destructive/30" onClick={() => { setConfirmation(""); setOpen(true); }}>
      <Ban className="h-4 w-4 mr-1" /> Void contract
    </Button>
    <AlertDialog open={open} onOpenChange={(value) => { if (!pending) setOpen(value); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Permanently void “{contractName}”?</AlertDialogTitle>
          <AlertDialogDescription>
            This marks the contract invalid and permanently removes all assessments, extracted analysis, risk flags, and contract schedules. Contract values become NULL and future contract alerts stop. This cannot be undone or reassessed. Existing invoices, payments, and credit charges are not canceled or refunded.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          <Label htmlFor="void-confirmation">Type VOID to confirm permanent removal</Label>
          <Input id="void-confirmation" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} disabled={pending} autoComplete="off" />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={pending || confirmation !== "VOID"} onClick={(e) => { e.preventDefault(); voidContract(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            {pending ? "Voiding…" : "Permanently void contract"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}