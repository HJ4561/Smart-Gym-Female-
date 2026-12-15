// Import the API call, the texts and the shared hooks.
import { retryZatcaDocuments } from '../api/adminZatca.api';
import { adminZatcaText } from '../data/admin/zatca';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';

// Texts of the retry card.
const { einvoicing: retry } = adminZatcaText.overview;

// Retry every waiting invoice that is due, show the result as one sentence and bring the counters up to date.
// "zatca" is the result of useZatcaStatus.
export function useZatcaRetry(zatca) {
  const mutation = useAdminMutation();
  const { notice, show } = useActionNotice();

  // Run the retry; a refusal of the backend is shown as it was sent.
  const run = async () => {
    const result = await mutation.run(() => retryZatcaDocuments());
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return;
    }
    show('success', retry.result(result.value));
    // The answer carries the new counters; without them the status is loaded again quietly.
    if (result.value.summary) zatca.applySummary(result.value.summary);
    else zatca.refresh();
  };

  return { run, busy: mutation.busy, notice };
}
