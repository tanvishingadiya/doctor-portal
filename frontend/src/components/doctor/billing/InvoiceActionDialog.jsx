import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { downloadInvoice, getInvoice, invoiceAction, invoiceFile } from "../../../services/doctor/billingService";

const labels = { send: "Send invoice", paid: "Mark as paid", retry: "Reopen for payment" };
const button = "rounded-lg border px-4 py-2 disabled:opacity-50 hover:bg-slate-50";

export default function InvoiceActionDialog({ action, invoice, onClose, sessionKey }) {
  const dialog = useRef(null);
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sending = action === "send";
  const detail = useQuery({
    queryKey: ["doctor", "billing", sessionKey, "invoice", invoice.id],
    queryFn: ({ signal }) => getInvoice(invoice.id, signal),
    enabled: sending,
    retry: false,
  });
  const pdf = useQuery({
    queryKey: ["doctor", "billing", sessionKey, "share", invoice.id],
    queryFn: ({ signal }) => invoiceFile(invoice, signal),
    enabled: sending && Boolean(navigator.canShare),
    gcTime: 0,
    retry: false,
  });
  const files = pdf.data ? [pdf.data] : [];
  const shareable = files.length && navigator.canShare?.({ files });
  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, []);

  const run = async choice => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (choice === "share") {
        await navigator.share({ files, title: "Invoice " + invoice.number });
        onClose("Invoice shared with the selected app.");
      } else if (choice === "download") {
        await downloadInvoice(invoice);
        onClose("PDF downloaded. Attach it in your preferred app.");
      } else {
        await invoiceAction(invoice, choice === "retry" ? "reopen" : choice);
        if (choice !== "send") {
          await client.invalidateQueries({ queryKey: ["doctor", "billing", sessionKey] });
        }
        onClose({ send: "Invoice accepted by the mail server.", paid: "Invoice marked paid.", retry: "Invoice reopened as pending." }[choice]);
      }
    } catch (err) {
      if (err.name !== "AbortError") setError(err.response?.data?.message || "Action failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return <dialog ref={dialog} aria-labelledby="invoice-action" className="m-auto w-[min(92vw,440px)] rounded-2xl p-6 shadow-xl backdrop:bg-slate-900/40"
    onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <h2 id="invoice-action" className="text-xl font-semibold">{labels[action]} · {invoice.number}</h2>
    <p className="my-3">{invoice.name} · {invoice.amountLabel}</p>
    {sending ? <div className="grid gap-3">
      <p className="break-all text-sm">{detail.isPending ? "Loading patient email…" :
        detail.data?.email && detail.data.email !== "—" ? detail.data.email : "Patient email unavailable"}</p>
      <button className={button} disabled={busy || !detail.data?.email || detail.data.email === "—"}
        onClick={() => run("send")}>Email PDF to patient</button>
      {shareable ? <button className={button} disabled={busy} onClick={() => run("share")}>Share PDF via another app</button>
        : <button className={button} disabled={busy} onClick={() => run("download")}>Download PDF to attach manually</button>}
    </div> : <>
      <p className="mb-4 text-sm">{action === "paid"
        ? "Confirm that payment has already been received. This updates the billing record only."
        : "Move this failed invoice back to Pending? This will not charge the patient."}</p>
      <button className={button} disabled={busy} onClick={() => run(action)}>{labels[action]}</button>
    </>}
    {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    <button disabled={busy} className="mt-4 text-blue-700" onClick={() => onClose()}>{busy ? "Working…" : "Cancel"}</button>
  </dialog>;
}
