// Import React helpers.
import { useCallback, useMemo, useRef, useState } from 'react';
// Import the shared loader, the API calls, the error type, the schema helpers and the texts.
import { useRefreshableResource } from './useRefreshableResource';
import { createCompany, deleteCompany, getCompanies, updateCompany } from '../api/companies.api';
import { ApiError } from '../api/httpClient';
import { toCompanyChanges, toCompanyFieldErrors, toCompanyPayload } from '../schemas/companySchema';
import { paymentsText } from '../data/member/payments';

// Companies used while nothing has been loaded yet; one shared array keeps the memos stable.
const NO_COMPANIES = [];

// Read the sentence of a failed request: the sentence of the backend when there is one, otherwise the given fallback text.
function readFailure(failure, fallback) {
  return failure instanceof ApiError && failure.detail ? failure.detail : fallback;
}

// Own the companies the member saved for tax invoices: the loaded list, the add and edit dialog, the saving and the removal.
// The list is loaded once; when it cannot be loaded, company invoices count as not available and the card hides itself.
// save(values, id) adds a company, or changes the company with that identifier, and answers true when the backend accepted it.
export function useCompanies() {
  // Load the list; refresh reloads it quietly after a change.
  const { data, loading, error, refresh } = useRefreshableResource(getCompanies);
  // Dialog state: null while it is closed, otherwise the company that is edited (null for a new company).
  const [dialog, setDialog] = useState(null);
  // Company that waits for the second removal press, and the result of the last action.
  const [confirmId, setConfirmId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ status: 'idle', text: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // The saved companies, and whether company invoices are switched on.
  const companies = data?.companies ?? NO_COMPANIES;
  const enabled = !error && data?.enabled === true;
  const status = loading ? 'loading' : error ? 'error' : 'ready';
  // Only active companies can receive an invoice.
  const activeCompanies = useMemo(() => companies.filter((company) => company.active), [companies]);

  // Run one action at a time and turn its failure into the message and the field errors of the dialog.
  const run = useCallback(
    async (task, fallback) => {
      if (running.current) return false;
      running.current = true;
      setBusy(true);
      setMessage({ status: 'idle', text: '' });
      setFieldErrors({});
      try {
        await task();
        return true;
      } catch (failure) {
        if (failure?.name === 'AbortError') return false;
        // A rejected form carries one message per field; any other refusal carries one sentence.
        if (failure instanceof ApiError && failure.status === 400 && Object.keys(failure.fieldErrors ?? {}).length > 0) {
          const mapped = toCompanyFieldErrors(failure.fieldErrors);
          setFieldErrors(mapped);
          // Messages that belong to no field of the form are shown as one sentence above the fields.
          const general = Array.isArray(failure.fieldErrors.non_field_errors) ? failure.fieldErrors.non_field_errors[0] : '';
          if (Object.keys(mapped).length === 0) setMessage({ status: 'error', text: typeof general === 'string' && general ? general : fallback });
        } else {
          setMessage({ status: 'error', text: readFailure(failure, fallback) });
        }
        return false;
      } finally {
        running.current = false;
        setBusy(false);
      }
    },
    [],
  );

  // Add a company, or change the company with the given identifier; the dialog closes after a success.
  const save = useCallback(
    async (values, id) => {
      const saved = await run(async () => {
        if (id === undefined || id === null) {
          await createCompany(toCompanyPayload(values));
        } else {
          // Only the fields that differ from the saved company are sent.
          const current = companies.find((company) => company.id === id);
          await updateCompany(id, toCompanyChanges(values, current));
        }
      }, paymentsText.companies.notices.saveError);
      if (saved) {
        setDialog(null);
        setMessage({ status: 'success', text: paymentsText.companies.notices.saved });
        refresh();
      }
      return saved;
    },
    [run, companies, refresh],
  );

  // Remove a company after the second press.
  const remove = useCallback(
    async (id) => {
      const removed = await run(() => deleteCompany(id), paymentsText.companies.notices.removeError);
      setConfirmId(null);
      if (removed) {
        setMessage({ status: 'success', text: paymentsText.companies.notices.removed });
        refresh();
      }
      return removed;
    },
    [run, refresh],
  );

  // Open the dialog for a new company or for an existing one; the messages of an earlier attempt are cleared.
  const openAdd = useCallback(() => {
    setFieldErrors({});
    setMessage({ status: 'idle', text: '' });
    setDialog({ company: null });
  }, []);
  const openEdit = useCallback((company) => {
    setFieldErrors({});
    setMessage({ status: 'idle', text: '' });
    setDialog({ company });
  }, []);
  const closeDialog = useCallback(() => {
    setFieldErrors({});
    setMessage((current) => (current.status === 'error' ? { status: 'idle', text: '' } : current));
    setDialog(null);
  }, []);

  // Ask for the second press of the removal button, or give it up again.
  const askRemove = useCallback((id) => setConfirmId(id), []);
  const keepCompany = useCallback(() => setConfirmId(null), []);

  // Expose the state and the actions.
  return {
    status,
    enabled,
    companies,
    activeCompanies,
    save,
    remove,
    busy,
    // The failure sentence of the last action, and the confirmation of the last successful one.
    error: message.status === 'error' ? message.text : '',
    notice: message.status === 'success' ? message.text : '',
    fieldErrors,
    dialog,
    openAdd,
    openEdit,
    closeDialog,
    confirmId,
    askRemove,
    keepCompany,
  };
}
