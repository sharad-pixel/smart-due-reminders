import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Link2, Link2Off, Search, Plus, ExternalLink } from "lucide-react";
import { useStripeConnected } from "@/hooks/useStripeConnected";
import { Checkbox } from "@/components/ui/checkbox";

interface Props {
  debtorId: string;
  debtorName: string;
  debtorEmail?: string | null;
  stripeCustomerId?: string | null;
  onChanged?: () => void;
}

interface Candidate {
  id: string;
  email: string | null;
  name: string | null;
  taken_by: string | null;
  email_match: boolean;
}

export function DebtorStripeLinkCard({
  debtorId,
  debtorName,
  debtorEmail,
  stripeCustomerId,
  onChanged,
}: Props) {
  const { connected, isLoading: stripeLoading } = useStripeConnected();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(debtorEmail || debtorName || "");
  const [searching, setSearching] = useState(false);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [validated, setValidated] = useState(false);

  if (stripeLoading) return null;
  if (!connected) return null;

  const invoke = async (payload: Record<string, unknown>) => {
    const { data, error } = await supabase.functions.invoke("link-debtor-to-stripe", {
      body: { debtor_id: debtorId, ...payload },
    });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(data.error);
    return data;
  };

  const runSearch = async () => {
    setSearching(true);
    try {
      const data = await invoke({ action: "search", query });
      setCandidates(data.candidates || []);
      if (!data.candidates?.length) toast.info("No Stripe customers matched");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Search failed");
    } finally {
      setSearching(false);
    }
  };

  const linkExisting = async (id: string) => {
    if (!validated || selectedCandidate?.id !== id) return;
    setBusyId(id);
    try {
      const data = await invoke({ action: selectedCandidate.email_match ? "connect_email" : "link", stripe_customer_id: id, confirmed: true });
      toast.success(data.merged ? "Customer accounts connected and duplicate consolidated" : "Linked to Stripe customer");
      setOpen(false);
      setSelectedCandidate(null);
      setValidated(false);
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Link failed");
    } finally {
      setBusyId(null);
    }
  };

  const createNew = async (force = false) => {
    setCreating(true);
    try {
      const data = await invoke({
        action: "create",
        email: debtorEmail,
        name: debtorName,
        force_create: force,
      });
      if (data?.duplicate && !force) {
        setCandidates([{ ...data.candidate, taken_by: null, email_match: true }]);
        setSelectedCandidate({ ...data.candidate, taken_by: null, email_match: true });
        setValidated(false);
        return;
      }
      toast.success("Stripe customer created and linked");
      setOpen(false);
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Create failed");
    } finally {
      setCreating(false);
    }
  };

  const unlink = async () => {
    if (!window.confirm("Unlink this account from its Stripe customer?")) return;
    try {
      await invoke({ action: "unlink" });
      toast.success("Unlinked");
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unlink failed");
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Link2 className="h-4 w-4" /> Stripe Customer
            </span>
            {stripeCustomerId ? (
              <Badge variant="secondary">Linked</Badge>
            ) : (
              <Badge variant="outline">Not linked</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stripeCustomerId ? (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <code className="px-2 py-1 rounded bg-muted">{stripeCustomerId}</code>
              <a
                href={`https://dashboard.stripe.com/customers/${stripeCustomerId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                Open in Stripe <ExternalLink className="h-3 w-3" />
              </a>
              <div className="flex-1" />
              <Button variant="ghost" size="sm" onClick={unlink}>
                <Link2Off className="h-4 w-4 mr-1" /> Unlink
              </Button>
              <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                Change
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                Link this account to a Stripe customer to sync invoices and prevent duplicates.
              </p>
              <Button size="sm" onClick={() => { setOpen(true); void runSearch(); }}>
                <Link2 className="h-4 w-4 mr-1" /> Link Stripe
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={(value) => { setOpen(value); setSelectedCandidate(null); setValidated(false); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Link to Stripe Customer</DialogTitle>
            <DialogDescription>Review the customer details before confirming a connection.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Search by email, name, or cus_… id"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && runSearch()}
              />
              <Button onClick={() => { setSelectedCandidate(null); setValidated(false); void runSearch(); }} disabled={searching} aria-label="Search Stripe customers">
                {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              </Button>
            </div>

            <div className="border rounded-md divide-y max-h-80 overflow-y-auto">
              {candidates.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground text-center">
                  Search for an existing Stripe customer, or create a new one below.
                </div>
              ) : (
                candidates.map((c) => (
                  <div key={c.id} className="p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{c.name || "(no name)"}</div>
                      {c.email_match && <Badge variant="secondary" className="mt-1">Email matches</Badge>}
                      <div className="text-xs text-muted-foreground truncate">
                        {c.email || "no email"} · {c.id}
                      </div>
                      {c.taken_by && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Already linked to “{c.taken_by}”
                        </div>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant={c.taken_by ? "outline" : "default"}
                      disabled={(!!c.taken_by && (!c.email_match || !!stripeCustomerId)) || busyId !== null}
                      onClick={() => { setSelectedCandidate(c); setValidated(false); }}
                    >
                      {busyId === c.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Review"
                      )}
                    </Button>
                  </div>
                ))
              )}
            </div>
            {selectedCandidate && (
              <div className="border rounded-md p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="min-w-0"><p className="font-medium">Recouply customer</p><p className="break-words">{debtorName}</p><p className="text-muted-foreground break-all">{debtorEmail || "No email"}</p></div>
                  <div className="min-w-0"><p className="font-medium">Stripe customer</p><p className="break-words">{selectedCandidate.name || "No name"}</p><p className="text-muted-foreground break-all">{selectedCandidate.email || "No email"}</p><code className="text-xs break-all">{selectedCandidate.id}</code></div>
                </div>
                {selectedCandidate.taken_by && <p className="text-sm text-muted-foreground">The imported account “{selectedCandidate.taken_by}” will be archived. Its invoices, payments, contacts, and activities will move to {debtorName}. This consolidation cannot be undone.</p>}
                <p className="text-xs text-muted-foreground">Stripe invoices and payment statuses remain unchanged. Future syncs use this customer connection.</p>
                <label className="flex items-start gap-2 text-sm">
                  <Checkbox checked={validated} onCheckedChange={(value) => setValidated(value === true)} disabled={busyId !== null} />
                  I have checked both records and confirm they belong to the same customer.
                </label>
                <Button disabled={!validated || busyId !== null} onClick={() => linkExisting(selectedCandidate.id)}>
                  {busyId ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Link2 className="h-4 w-4 mr-2" />}
                  Confirm connection
                </Button>
              </div>
            )}
          </div>

          <DialogFooter className="sm:justify-between">
            <div className="text-xs text-muted-foreground">
              Matching emails never connect accounts automatically.
            </div>
            <Button variant="secondary" onClick={() => createNew(false)} disabled={creating}>
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
              ) : (
                <Plus className="h-4 w-4 mr-1" />
              )}
              Create new in Stripe
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
