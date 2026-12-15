// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts, the company rules and the shared hooks.
import { createZatcaCompany, deleteZatcaCompany, getZatcaCompanies, updateZatcaCompany } from '../api/adminZatca.api';
import { adminZatcaText } from '../data/admin/zatca';
import { toCompanyChanges, toCompanyFieldErrors, toCompanyPayload } from '../schemas/companySchema';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the notices.
const { notices } = adminZatcaText.companies;
// Delay in milliseconds between the last key press in the search box and the request.
const SEARCH_DELAY = 300;

// Own the companies tab: the search, the list, the form (add or edit), the two-step remove and the notices.
export function useZatcaCompanies() {
  // The typed search text; the request is sent after the delay.
  const [query, setQuery] = useState('');
  const q = useDebouncedValue(query.trim(), SEARCH_DELAY);
  const list = useRefreshableResource(getZatcaCompanies, { q });
  // The open form: null while closed, { company: null } for a new company or { company } for an edit.
  const [form, setForm] = useState(null);
  // The id of the company whose removal is being confirmed.
  const [removingId, setRemovingId] = useState(null);
  // One mutation for the form and one for the removal.
  const save = useAdminMutation();
  const remove = useAdminMutation();
  const { notice, show } = useActionNotice();

  // Open the form for a new company.
  const openAdd = () => {
    save.reset();
    setForm({ company: null });
  };
  // Open the form for a saved company.
  const openEdit = (company) => {
    save.reset();
    setForm({ company });
  };
  // Close the form without saving.
  const closeForm = () => {
    save.reset();
    setForm(null);
  };

  // Save the checked values of the form: a new company is created for the chosen member, an edit sends only the changed fields.
  const submit = async (values, owner) => {
    const company = form?.company ?? null;
    if (company) {
      const changes = toCompanyChanges(values, company);
      // Nothing changed, so there is nothing to send.
      if (Object.keys(changes).length === 0) {
        setForm(null);
        return;
      }
      const result = await save.run(() => updateZatcaCompany(company.id, changes));
      if (!result.ok) return;
      setForm(null);
      show('success', notices.saved);
      list.refresh();
      return;
    }
    const result = await save.run(() => createZatcaCompany({ ...toCompanyPayload(values), owner_id: owner?.id }));
    if (!result.ok) return;
    setForm(null);
    show('success', notices.added);
    list.refresh();
  };

  // Ask for the confirmation of a removal, or take the question back.
  const requestRemove = (company) => {
    remove.reset();
    setRemovingId(company.id);
  };
  const cancelRemove = () => {
    remove.reset();
    setRemovingId(null);
  };
  // Remove the company after the confirmation.
  const confirmRemove = async (company) => {
    const result = await remove.run(() => deleteZatcaCompany(company.id));
    if (!result.ok) return;
    setRemovingId(null);
    show('success', notices.removed);
    list.refresh();
  };

  return {
    query,
    setQuery,
    list,
    form,
    openAdd,
    openEdit,
    closeForm,
    submit,
    saving: save.busy,
    saveError: save.error,
    saveFieldErrors: toCompanyFieldErrors(save.fieldErrors),
    ownerError: save.fieldErrors.owner_id ?? '',
    removingId,
    requestRemove,
    cancelRemove,
    confirmRemove,
    removing: remove.busy,
    removeError: remove.error,
    notice,
  };
}
