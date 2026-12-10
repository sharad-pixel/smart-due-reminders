import { useState, useEffect } from "react";
import { currentInvoiceAmounts } from "@/lib/currentInvoiceAmounts";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Download, Eye } from "lucide-react";
import SEOHead from "@/components/seo/SEOHead";
import { Button } from "@/components/ui/button";
import venmoLogo from "@/assets/venmo-logo.png";
import paypalLogo from "@/assets/paypal-logo.png";
import cashappLogo from "@/assets/cashapp-logo.png";
import stripeLogo from "@/assets/stripe-logo.png";
import { formatInvoiceDate, formatInvoicePeriod } from "@/lib/invoicePeriod";

const QR_LOGOS: Record<string, string> = {
  Venmo: venmoLogo,
  PayPal: paypalLogo,
  "Cash App": cashappLogo,
  Stripe: stripeLogo,
};

interface PaymentRecord {
  amount: number;
  payment_date: string;
  reference: string | null;
}

interface TransactionRecord {
  transaction_type: string;
  amount: number;
  transaction_date: string;
  reason: string | null;
  reference_number: string | null;
}

interface LineItemRecord {
  description: string | null;
  quantity: number | null;
  unit_price: number | null;
  line_total: number | null;
  line_type: string | null;
  unit_type: string | null;
  billing_period?: string | null;
}

interface PublicInvoiceData {
  invoice: {
    id: string;
    invoice_number: string;
    reference_id: string;
    amount: number;
    amount_outstanding: number | null;
    subtotal: number | null;
    subtotal_amount: number | null;
    tax_amount: number | null;
    total_amount: number | null;
    processing_fee_percent: number | null;
    processing_fee_amount: number | null;
    due_date: string;
    issue_date: string;
    billing_period_start?: string | null;
    billing_period_end?: string | null;
    billing_frequency?: string | null;
    status: string;
    payment_terms: string | null;
    currency: string | null;
    product_description: string | null;
    po_number: string | null;
    paid_date: string | null;
  };
  debtor: {
    company_name: string | null;
    name: string | null;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
  };
  branding: {
    business_name: string;
    logo_url: string | null;
    primary_color: string | null;
    accent_color: string | null;
    stripe_payment_link: string | null;
    footer_disclaimer: string | null;
  };
  template: {
    company_address: string | null;
    company_phone: string | null;
    company_website: string | null;
    show_logo: boolean;
    show_po_number: boolean;
    show_sales_rep: boolean;
    show_tax: boolean;
    show_payment_instructions: boolean;
    show_payment_qr_codes: boolean;
    header_color: string | null;
    payment_instructions_wire: string | null;
    payment_instructions_check: string | null;
    footer_note: string | null;
    font_style: string | null;
    qr_code_venmo_url: string | null;
    qr_code_stripe_url: string | null;
    qr_code_paypal_url: string | null;
    qr_code_cashapp_url: string | null;
  } | null;
  line_items?: LineItemRecord[];
  payments?: PaymentRecord[];
  transactions?: TransactionRecord[];
}

const PublicInvoicePage = () => {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<PublicInvoiceData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [paymentDocuments, setPaymentDocuments] = useState<{ id: string; file_name: string; url: string }[]>([]);
  const [documentError, setDocumentError] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(true);

  useEffect(() => {
    setPaymentDocuments([]);
    setDocumentError(false);
    if (!token || !data) return;
    setDocumentsLoading(true);
    supabase.functions.invoke("invoice-payment-documents", { body: { token } }).then(({ data: result, error }) => {
      if (error || result?.error) setDocumentError(true);
      else setPaymentDocuments(result?.documents ?? []);
      setDocumentsLoading(false);
    });
  }, [token, data]);

  const downloadPaymentDocument = async (documentId: string) => {
    const { data: result, error } = await supabase.functions.invoke("invoice-payment-documents", { body: { token } });
    const doc = result?.documents?.find((d: { id: string }) => d.id === documentId);
    if (error || !doc) { setDocumentError(true); return; }
    const link = document.createElement("a"); link.href = doc.url; link.download = doc.file_name; link.click();
  };

  const viewPaymentDocument = async (documentId: string) => {
    const preview = window.open("about:blank", "_blank");
    if (!preview) return;
    preview.opener = null;
    try {
      const { data: result, error } = await supabase.functions.invoke("invoice-payment-documents", { body: { token } });
      const doc = result?.documents?.find((d: { id: string }) => d.id === documentId);
      if (error || !doc) throw new Error("Document unavailable");
      const response = await fetch(doc.url);
      if (!response.ok) throw new Error("Document unavailable");
      const url = URL.createObjectURL(await response.blob());
      preview.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 300000);
    } catch {
      preview.close();
      setDocumentError(true);
    }
  };

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const { data: rpcData, error: rpcError } = await supabase.rpc(
          "get_public_invoice",
          { p_token: token }
        );
        if (rpcError) throw rpcError;
        const parsed = rpcData as unknown as Record<string, unknown>;
        if (parsed?.error) {
          setError(parsed.error as string);
        } else {
          setData(parsed as unknown as PublicInvoiceData);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load invoice");
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Invoice Not Available</h1>
          <p className="text-gray-500">{error || "This invoice could not be found."}</p>
        </div>
      </div>
    );
  }

  const { invoice, debtor, branding, template, payments = [], transactions = [], line_items = [] } = data;
  const hc = template?.header_color || branding.primary_color || "#1a56db";
  const fontFamily =
    template?.font_style === "classic"
      ? "Georgia, 'Times New Roman', serif"
      : template?.font_style === "minimal"
      ? "'Courier New', monospace"
      : "system-ui, -apple-system, sans-serif";

  const formatCurrency = (val: number | null | undefined) => {
    if (val == null) return "$0.00";
    return `$${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (d: string) => formatInvoiceDate(d) ?? d;
  const servicePeriod = formatInvoicePeriod(invoice.billing_period_start, invoice.billing_period_end);

  const credits = transactions.filter(t => t.transaction_type === 'credit');
  const writeOffs = transactions.filter(t => t.transaction_type === 'write_off');

  const debtorAddress = [
    debtor?.address_line1,
    debtor?.address_line2,
    [debtor?.city, debtor?.state, debtor?.zip].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join("\n");

  const { total, outstanding } = currentInvoiceAmounts(invoice);
  const processingFee = Number(invoice.processing_fee_amount ?? 0);
  const processingFeePercent = Number(invoice.processing_fee_percent ?? 0);
  const tax = Number(invoice.tax_amount ?? 0);
  // Pre-fee subtotal: prefer explicit subtotal_amount, else derive from total - fee - tax
  const subtotal = invoice.subtotal_amount != null
    ? Number(invoice.subtotal_amount)
    : invoice.subtotal != null
      ? Number(invoice.subtotal)
      : Math.max(0, Number(total) - processingFee - tax);
  const isPaid = invoice.status?.toLowerCase() === "paid";

  // Split a line item's description into a primary product name and an optional secondary description
  const splitProduct = (desc: string | null | undefined): { name: string; details: string | null } => {
    const text = (desc || "").trim();
    if (!text) return { name: "Item", details: null };
    const nl = text.indexOf("\n");
    if (nl > -1) {
      return { name: text.slice(0, nl).trim(), details: text.slice(nl + 1).trim() || null };
    }
    // Fallback: split on " - " or " — " for "Product - description" patterns
    const dash = text.search(/\s[-—]\s/);
    if (dash > 0 && dash < 80) {
      return { name: text.slice(0, dash).trim(), details: text.slice(dash).replace(/^\s[-—]\s/, "").trim() || null };
    }
    return { name: text, details: null };
  };

  // Build a normalized list of "product" rows (exclude fee/tax-type lines which are summarized separately)
  const productRows = (line_items || []).filter(li => {
    const t = (li.line_type || "").toLowerCase();
    return t !== "fee" && t !== "tax" && t !== "processing_fee";
  });

  const qrCodes = template?.show_payment_qr_codes
    ? [
        { url: template.qr_code_venmo_url, label: "Venmo" },
        { url: template.qr_code_paypal_url, label: "PayPal" },
        { url: template.qr_code_cashapp_url, label: "Cash App" },
        { url: template.qr_code_stripe_url, label: "Stripe" },
      ].filter((q) => q.url)
    : [];

  const handleDownloadPDF = async () => {
    const el = document.querySelector<HTMLElement>(".print-invoice");
    if (!el || downloading || documentsLoading) return;
    setDownloading(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        onclone: (doc) => doc.querySelectorAll(".no-print").forEach(node => node.remove()),
      });
      // US Letter at 96dpi-equivalent points: 612 x 792 pt
      const pdf = new jsPDF({ unit: "pt", format: "letter", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 36; // 0.5in
      const imgW = pageW - margin * 2;
      const pxPerPt = canvas.width / imgW;
      const pagePxH = Math.floor((pageH - margin * 2) * pxPerPt);

      let y = 0;
      let page = 0;
      while (y < canvas.height) {
        const sliceH = Math.min(pagePxH, canvas.height - y);
        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = sliceH;
        const ctx = slice.getContext("2d");
        if (!ctx) break;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, slice.width, slice.height);
        ctx.drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
        const img = slice.toDataURL("image/jpeg", 0.92);
        if (page > 0) pdf.addPage();
        pdf.addImage(img, "JPEG", margin, margin, imgW, sliceH / pxPerPt);
        y += sliceH;
        page += 1;
      }
      pdf.save(`Invoice-${invoice.invoice_number}.pdf`);
    } catch (err) {
      console.error("PDF download failed, falling back to print:", err);
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <SEOHead
        title={`Invoice ${invoice.invoice_number} | ${branding.business_name}`}
        description={`Invoice ${invoice.invoice_number} from ${branding.business_name}`}
      />
      {/* Print-specific styles */}
      <style>{`
        @page { size: letter; margin: 0.5in; }
        @media print {
          body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
          .print-invoice { box-shadow: none !important; margin: 0 !important; max-width: 100% !important; width: 100% !important; min-height: auto !important; border-radius: 0 !important; }
          .print-container { padding: 0 !important; min-height: auto !important; background: white !important; }
        }
      `}</style>
      <div className="min-h-screen bg-gray-100 py-8 px-4 print-container">
        {/* US Letter aspect ratio (8.5" x 11"): max width 8.5in keeps the on-screen preview true to print */}
        <div className="mx-auto" style={{ maxWidth: "8.5in" }}>
          {/* Download PDF button */}
          <div className="flex justify-end mb-4 no-print">
            <button
              onClick={handleDownloadPDF}
              disabled={downloading || documentsLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white font-medium text-sm transition-opacity hover:opacity-90 shadow-md disabled:opacity-60"
              style={{ backgroundColor: hc }}
            >
              {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {downloading ? "Preparing PDF…" : "Download PDF"}
            </button>
          </div>
          {isPaid && (
            <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3 mb-4 text-center font-medium">
              ✓ This invoice has been paid
            </div>
          )}

          {/* Invoice card */}
          <div
            className="bg-white rounded-lg shadow-lg overflow-hidden print-invoice"
            style={{ fontFamily, fontSize: "14px", lineHeight: 1.6 }}
          >
            {/* Header */}
            <div className="p-8 pb-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  {template?.show_logo && branding.logo_url && (
                    <img
                      src={branding.logo_url}
                      alt="Logo"
                      className="h-14 object-contain mb-3"
                      style={{ maxWidth: 200 }}
                    />
                  )}
                  <div className="font-semibold text-lg" style={{ color: hc }}>
                    {branding.business_name}
                  </div>
                  {template?.company_address && (
                    <div className="text-sm text-gray-600 whitespace-pre-line">
                      {template.company_address}
                    </div>
                  )}
                  {template?.company_phone && (
                    <div className="text-sm text-gray-600">{template.company_phone}</div>
                  )}
                  {template?.company_website && (
                    <div className="text-sm text-gray-600">{template.company_website}</div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-3xl font-light tracking-wide" style={{ color: hc }}>
                    Invoice
                  </div>
                  <div className="text-base font-semibold mt-1 text-gray-800">
                    #{invoice.invoice_number}
                  </div>
                  <div className="mt-3 text-sm text-gray-600 space-y-0.5">
                    <div>
                      <span className="font-semibold" style={{ color: hc }}>Invoice Date:</span>{" "}
                      {formatDate(invoice.issue_date)}
                    </div>
                    <div>
                      <span className="font-semibold" style={{ color: hc }}>Due Date:</span>{" "}
                      {formatDate(invoice.due_date)}
                    </div>
                    {servicePeriod && (
                      <div>
                        <span className="font-semibold" style={{ color: hc }}>Service Period:</span>{" "}
                        {servicePeriod}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bill To / Amount Due */}
            <div className="px-8 pb-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: hc }}>
                    Bill To
                  </div>
                  <div className="text-sm text-gray-700 whitespace-pre-line">
                    {debtor?.company_name || debtor?.name || "Customer"}
                    {debtorAddress && `\n${debtorAddress}`}
                  </div>
                </div>
                <div className="flex items-start justify-end">
                  <div className="rounded-md p-4 text-center" style={{ backgroundColor: `${hc}10` }}>
                    <div className="text-xs font-bold uppercase tracking-wider" style={{ color: hc }}>
                      {isPaid ? "Amount Paid" : "Amount Due"}
                    </div>
                    <div className="text-2xl font-bold mt-1" style={{ color: hc }}>
                      {formatCurrency(isPaid ? total : outstanding)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Terms row */}
            <div className="mx-8">
              <div
                className="grid text-xs font-bold uppercase tracking-wider text-white px-4 py-2 rounded-t"
                style={{
                  backgroundColor: hc,
                  gridTemplateColumns: [
                    "1fr",
                    "1fr",
                    ...(servicePeriod ? ["1.3fr"] : []),
                    ...(template?.show_po_number ? ["1fr"] : []),
                  ].join(" "),
                }}
              >
                <span>Terms</span>
                <span>Due Date</span>
                {servicePeriod && <span>Service Period</span>}
                {template?.show_po_number && <span>PO #</span>}
              </div>
              <div
                className="grid text-sm px-4 py-2 border-x border-b rounded-b text-gray-700"
                style={{
                  gridTemplateColumns: [
                    "1fr",
                    "1fr",
                    ...(servicePeriod ? ["1.3fr"] : []),
                    ...(template?.show_po_number ? ["1fr"] : []),
                  ].join(" "),
                }}
              >
                <span>{invoice.payment_terms || "Net 30"}</span>
                <span>{formatDate(invoice.due_date)}</span>
                {servicePeriod && <span>{servicePeriod}</span>}
                {template?.show_po_number && (
                  <span className="text-gray-400">{invoice.po_number || "—"}</span>
                )}
              </div>
            </div>

            {/* Invoice description (shown above line items when present) */}
            {invoice.product_description && productRows.length > 0 && (
              <div className="mx-8 mt-4">
                <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: hc }}>
                  Description
                </div>
                <div className="text-sm text-gray-700 whitespace-pre-line border-l-2 pl-3" style={{ borderColor: hc }}>
                  {invoice.product_description}
                </div>
              </div>
            )}

            {/* Line Items */}
            <div className="mx-8 mt-4">
              <div
                className="grid text-xs font-bold uppercase tracking-wider text-white px-4 py-2 rounded-t"
                style={{ backgroundColor: hc, gridTemplateColumns: "minmax(0,1fr) 80px 110px 130px" }}
              >
                <span>Description</span>
                <span className="text-center">Qty</span>
                <span className="text-right">Unit Price</span>
                <span className="text-right">Amount</span>
              </div>
              <div className="border-x border-b rounded-b divide-y">
                {productRows.length > 0 ? (
                  productRows.map((li, idx) => {
                    const { name, details } = splitProduct(li.description);
                    const qty = Number(li.quantity ?? 1);
                    const unit = Number(li.unit_price ?? 0);
                    const lineTotal = Number(li.line_total ?? qty * unit);
                    return (
                      <div
                        key={`li-${idx}`}
                        className="grid text-sm px-4 py-3 text-gray-700"
                        style={{ gridTemplateColumns: "minmax(0,1fr) 80px 110px 130px" }}
                      >
                        <div className="pr-3">
                          <div className="font-semibold text-gray-800 leading-snug">{name}</div>
                          {li.billing_period && (
                            <div className="text-xs text-gray-500 mt-0.5">
                              Period: {li.billing_period}
                            </div>
                          )}
                          {details && (
                            <div className="text-xs text-gray-500 mt-1 whitespace-pre-line leading-snug">
                              {details}
                            </div>
                          )}
                        </div>
                        <span className="text-center self-start">
                          {qty.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                          {li.unit_type ? ` ${li.unit_type}` : ""}
                        </span>
                        <span className="text-right self-start">{formatCurrency(unit)}</span>
                        <span className="text-right self-start font-medium">{formatCurrency(lineTotal)}</span>
                      </div>
                    );
                  })
                ) : (
                  (() => {
                    const { name, details } = splitProduct(
                      invoice.product_description || `Invoice ${invoice.invoice_number}`
                    );
                    return (
                      <div
                        className="grid text-sm px-4 py-3 text-gray-700"
                        style={{ gridTemplateColumns: "minmax(0,1fr) 80px 110px 130px" }}
                      >
                        <div className="pr-3">
                          <div className="font-semibold text-gray-800 leading-snug">{name}</div>
                          {details && (
                            <div className="text-xs text-gray-500 mt-1 whitespace-pre-line leading-snug">
                              {details}
                            </div>
                          )}
                        </div>
                        <span className="text-center self-start">1</span>
                        <span className="text-right self-start">{formatCurrency(subtotal)}</span>
                        <span className="text-right self-start font-medium">{formatCurrency(subtotal)}</span>
                      </div>
                    );
                  })()
                )}
              </div>
            </div>

            {/* Totals */}
            <div className="px-8 mt-4">
              <div className="flex justify-end">
                <div className="w-72 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-600">Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {processingFee > 0 && (
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-600">
                        Processing Fee{processingFeePercent > 0 ? ` (${processingFeePercent}%)` : ""}
                      </span>
                      <span>{formatCurrency(processingFee)}</span>
                    </div>
                  )}
                  {template?.show_tax && (
                    <div className="flex justify-between">
                      <span className="font-semibold text-gray-600">Tax</span>
                      <span>{formatCurrency(tax)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold pt-1 border-t" style={{ color: hc }}>
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>

                  {/* Payments applied */}
                  {payments.length > 0 && (
                    <>
                      {payments.map((p, i) => (
                        <div key={`pay-${i}`} className="flex justify-between text-green-700">
                          <span className="text-xs">
                            Payment {formatDate(p.payment_date)}
                            {p.reference ? ` (${p.reference})` : ""}
                          </span>
                          <span>−{formatCurrency(p.amount)}</span>
                        </div>
                      ))}
                    </>
                  )}

                  {/* Credits applied */}
                  {credits.length > 0 && (
                    <>
                      {credits.map((t, i) => (
                        <div key={`cr-${i}`} className="flex justify-between text-blue-700">
                          <span className="text-xs">
                            Credit {formatDate(t.transaction_date)}
                            {t.reason ? ` — ${t.reason}` : ""}
                          </span>
                          <span>−{formatCurrency(t.amount)}</span>
                        </div>
                      ))}
                    </>
                  )}

                  {/* Write-offs */}
                  {writeOffs.length > 0 && (
                    <>
                      {writeOffs.map((t, i) => (
                        <div key={`wo-${i}`} className="flex justify-between text-orange-700">
                          <span className="text-xs">
                            Write-off {formatDate(t.transaction_date)}
                          </span>
                          <span>−{formatCurrency(t.amount)}</span>
                        </div>
                      ))}
                    </>
                  )}

                  {/* Amount Paid (partial or full) */}
                  {(() => {
                    const paidAmount = Math.max(0, total - outstanding);
                    return (
                      <>
                        <div className="flex justify-between font-bold pt-1 border-t" style={{ color: hc }}>
                          <span>Amount Paid</span>
                          <span>{formatCurrency(paidAmount)}</span>
                        </div>
                        {!isPaid && outstanding > 0 && (
                          <div className="flex justify-between font-bold pt-1 border-t" style={{ color: hc }}>
                            <span>Amount Due</span>
                            <span>{formatCurrency(outstanding)}</span>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Pay Now button — routes to AR / Debtor Portal where Stripe Link + all payment options live */}
            {!isPaid && (
              <div className="px-8 mt-6 text-center no-print">
                <a
                  href="https://recouply.ai/debtor-portal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-8 py-3 rounded-lg text-white font-semibold text-base transition-opacity hover:opacity-90"
                  style={{ backgroundColor: hc }}
                >
                  Pay Now
                </a>
                <div className="text-xs text-gray-500 mt-2">
                  Pay via Stripe Link, card, ACH, or set up a payment plan in your secure AR portal.
                </div>
              </div>
            )}

            {/* Footer note */}
            {template?.footer_note && (
              <div className="px-8 mt-6">
                <p className="text-sm text-gray-500 italic">{template.footer_note}</p>
              </div>
            )}

            {/* QR Codes */}
            {qrCodes.length > 0 && !isPaid && (
              <div className="px-8 mt-4">
                <div className="border-t pt-4">
                  <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: hc }}>
                    Scan to Pay
                  </div>
                  <div className="flex gap-6 flex-wrap">
                    {qrCodes.map((q) => (
                      <div key={q.label} className="text-center">
                        <img
                          src={q.url!}
                          alt={`${q.label} QR Code`}
                          className="h-20 w-20 object-contain border rounded"
                        />
                        <div className="flex items-center justify-center gap-1 mt-1">
                          {QR_LOGOS[q.label] && (
                            <img src={QR_LOGOS[q.label]} alt="" className="h-4 w-4 object-cover rounded-sm" />
                          )}
                          <span className="text-xs text-gray-500">{q.label}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Payment Instructions */}
            {template?.show_payment_instructions &&
              (template.payment_instructions_wire || template.payment_instructions_check) && (
                <div className="px-8 mt-4 pb-8">
                  <div className="border-t pt-4">
                    {template.payment_instructions_wire && (
                      <div className="mb-3">
                        <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: hc }}>
                          Wire / ACH Payment
                        </div>
                        <div className="text-sm text-gray-600 whitespace-pre-line">
                          {template.payment_instructions_wire}
                        </div>
                      </div>
                    )}
                    {template.payment_instructions_check && (
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: hc }}>
                          Check Payment
                        </div>
                        <div className="text-sm text-gray-600 whitespace-pre-line">
                          {template.payment_instructions_check}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

            {(paymentDocuments.length > 0 || documentError) && <div className="px-8 py-4 border-t text-foreground">
              <h2 className="font-semibold text-sm mb-2">Wire & Payment Documents</h2>
              {documentError && <p className="text-sm text-destructive">Payment documents could not be loaded. Please refresh to try again.</p>}
              {paymentDocuments.map(doc => <div key={doc.id} className="flex items-center justify-between gap-3 py-2">
                <span className="text-sm break-words min-w-0">{doc.file_name}</span>
                <Button variant="outline" size="sm" className="shrink-0 no-print" onClick={() => viewPaymentDocument(doc.id)}><Eye className="h-4 w-4 mr-2" />View</Button>
                <Button variant="outline" size="sm" className="shrink-0 no-print" onClick={() => downloadPaymentDocument(doc.id)}><Download className="h-4 w-4 mr-2" />Download</Button>
              </div>)}
            </div>}

            {/* Disclaimer */}
            {branding.footer_disclaimer && (
              <div className="px-8 pb-6">
                <p className="text-xs text-gray-400">{branding.footer_disclaimer}</p>
              </div>
            )}

            {/* Bottom bar */}
            <div className="h-2" style={{ backgroundColor: hc }} />
          </div>

          {/* Powered by */}
          <div className="text-center mt-4 text-xs text-gray-400 no-print">
            Powered by Recouply.ai
          </div>
        </div>
      </div>
    </>
  );
};

export default PublicInvoicePage;
