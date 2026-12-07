import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  invoiceId: string;
  source: "stripe" | "quickbooks" | "xero";
  onConverted?: () => void;
}

const LABELS = { stripe: "Stripe", quickbooks: "QuickBooks", xero: "Xero" } as const;

export const ConvertToRecouplyButton = ({ invoiceId, source, onConverted }: Props) => {
  const [open, setOpen] = useState(false);
  const [ack, setAck] = useState(false);
  const [saving, setSaving] = useState(false);
  const label = LABELS[source];

  const convert = async () => {
    setSaving(true);
    try {
      // Only ownership fields change: source IDs and payment links are kept intact.
      const { error } = await supabase
        .from("invoices")
        .update({
          integration_source: "recouply_manual",
          converted_from_source: source,
          converted_at: new Date().toISOString(),
          has_local_overrides: false,
          override_count: 0,
        })
        .eq("id", invoiceId);
      if (error) throw error;
      toast.success(`Converted to a Recouply invoice. The ${label} link is kept.`);
      setOpen(false);
      onConverted?.();
    } catch (e: any) {
      toast.error(e.message || "Failed to convert invoice");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => { setAck(false); setOpen(true); }}>
        <FileText className="h-3 w-3 mr-1" />
        Convert to Recouply
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Convert to a Recouply invoice?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>This invoice becomes fully editable in Recouply and uses the Recouply invoice template.</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>The {label} payment link and reference stay attached.</li>
                  <li>Future {label} syncs will no longer change this invoice.</li>
                  <li>Changes made here are not sent back to {label}. Settle or void it there as needed.</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={ack} onCheckedChange={(v) => setAck(v === true)} />
            <span>I understand {label} will stop syncing this invoice.</span>
          </label>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={!ack || saving} onClick={(e) => { e.preventDefault(); convert(); }}>
              {saving ? "Converting..." : "Convert"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
