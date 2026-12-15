// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts, the form helpers and the shared hooks.
import { createZatcaDebitNote, sendZatcaDocument } from '../api/adminZatca.api';
import { adminZatcaText } from '../data/admin/zatca';
import { buildDebitBody } from '../utils/buildZatcaForms';
import { useAdminMutation } from './useAdminMutation';

// Texts of the notices.
const { notices } = adminZatcaText.invoices;

// Own the two actions of an open document: "send now" and "add debit note".
// "showNotice" shows a message in the notice area of the tab and "onChanged" reloads the list and the counters after a success.
export function useZatcaDocumentActions({ showNotice, onChanged }) {
  // One mutation for each action, so a refusal of one never appears under the other.
  const send = useAdminMutation();
  const debit = useAdminMutation();
  // The invoice a debit note is being added to, or null while the form is closed.
  const [debitFor, setDebitFor] = useState(null);

  // Send a waiting document now; the sentence of a refusal is shown as received.
  const sendNow = async (document) => {
    const result = await send.run(() => sendZatcaDocument(document.id));
    if (!result.ok) {
      if (result.error) showNotice('error', result.error);
      return;
    }
    showNotice('success', notices.sent(result.value?.statusLabel ?? ''));
    onChanged?.();
  };

  // Open the debit note form of an invoice.
  const openDebit = (document) => {
    debit.reset();
    setDebitFor(document);
  };
  // Close the debit note form.
  const closeDebit = () => {
    debit.reset();
    setDebitFor(null);
  };
  // Create the debit note from the checked values of the form; the form stays open when the backend refuses.
  const createDebit = async (values) => {
    const result = await debit.run(() => createZatcaDebitNote(debitFor.id, buildDebitBody(values)));
    if (!result.ok) return;
    setDebitFor(null);
    showNotice('success', notices.debitCreated(result.value?.number ?? ''));
    onChanged?.();
  };

  return {
    sendNow,
    sending: send.busy,
    debitFor,
    openDebit,
    closeDebit,
    createDebit,
    debitBusy: debit.busy,
    debitError: debit.error,
    debitFieldErrors: debit.fieldErrors,
  };
}
