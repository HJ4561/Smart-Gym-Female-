// Import React helpers.
import { useState } from 'react';
// Import the API calls, the texts, the form helpers and the shared hooks.
import { removeZatcaLogo, saveZatcaSettings, uploadZatcaLogo } from '../api/adminZatca.api';
import { adminZatcaText } from '../data/admin/zatca';
import { SETTINGS_FIELD_MAP } from '../utils/buildZatcaModel';
import { buildSettingsChanges, buildSettingsDraft, hasSettingsChanges, parseSettingsDraft, validateLogoFile } from '../utils/buildZatcaForms';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';

// Texts of the notices.
const { switchCard, seller, logo } = adminZatcaText.setup;

// Own the first three cards of the setup tab: the switch, the seller details and the receipt logo.
// Every call answers with the whole status object, which is handed to "applyStatus"; nothing is loaded again.
export function useZatcaSettings({ status, applyStatus }) {
  const { settings, lockedFields } = status;
  // One mutation per card, so a refusal appears only in the card that caused it.
  const switchCall = useAdminMutation();
  const saveCall = useAdminMutation();
  const logoCall = useAdminMutation();
  const { notice, show } = useActionNotice();

  // Draft of the seller form; it starts again from the saved details whenever they change.
  const settingsKey = JSON.stringify(settings);
  const [draft, setDraft] = useState(() => buildSettingsDraft(settings));
  const [source, setSource] = useState(settingsKey);
  // Messages of the checks made in the browser, keyed by form field.
  const [localErrors, setLocalErrors] = useState({});
  if (settingsKey !== source) {
    setSource(settingsKey);
    setDraft(buildSettingsDraft(settings));
    setLocalErrors({});
  }
  // Message of the logo check made in the browser.
  const [logoProblem, setLogoProblem] = useState('');

  // Change one field of the draft and forget the message of that field.
  const setField = (name, value) => {
    setDraft((current) => ({ ...current, [name]: value }));
    setLocalErrors((current) => ({ ...current, [name]: undefined }));
  };

  // Messages of the backend, keyed by form field instead of backend name.
  const serverErrors = Object.fromEntries(Object.entries(SETTINGS_FIELD_MAP).filter(([, backendName]) => saveCall.fieldErrors[backendName]).map(([name, backendName]) => [name, saveCall.fieldErrors[backendName]]));
  const errorOf = (name) => localErrors[name] || serverErrors[name] || '';

  // Save only the fields that changed, after the checks of the form.
  const save = async () => {
    const parsed = parseSettingsDraft(draft, { locked: lockedFields });
    if (parsed.error) {
      setLocalErrors(parsed.error);
      return;
    }
    const changes = buildSettingsChanges(parsed.values, settings);
    if (Object.keys(changes).length === 0) return;
    const result = await saveCall.run(() => saveZatcaSettings(changes));
    if (!result.ok) return;
    applyStatus(result.value);
    show('success', seller.notice);
  };

  // Switch e-invoicing on or off at once.
  const toggleEnabled = async () => {
    const next = !status.enabled;
    const result = await switchCall.run(() => saveZatcaSettings({ enabled: next }));
    if (!result.ok) return;
    applyStatus(result.value);
    show('success', next ? switchCard.notices.on : switchCard.notices.off);
  };

  // Upload a new logo after the check of its type and size.
  const uploadLogo = async (file) => {
    const problem = validateLogoFile(file);
    setLogoProblem(problem);
    if (problem || !file) return;
    const result = await logoCall.run(() => uploadZatcaLogo(file));
    if (!result.ok) return;
    applyStatus(result.value);
    show('success', logo.notices.updated);
  };

  // Remove the logo; the caller asks for the confirmation first. The answer tells whether the logo was removed.
  const removeLogo = async () => {
    setLogoProblem('');
    const result = await logoCall.run(() => removeZatcaLogo());
    if (!result.ok) return false;
    applyStatus(result.value);
    show('success', logo.notices.removed);
    return true;
  };

  return {
    notice,
    switchBusy: switchCall.busy,
    switchError: switchCall.error || switchCall.fieldErrors.enabled || '',
    toggleEnabled,
    draft,
    setField,
    errorOf,
    dirty: hasSettingsChanges(draft, settings, { locked: lockedFields }),
    saving: saveCall.busy,
    saveError: saveCall.error,
    save,
    logoBusy: logoCall.busy,
    logoError: logoProblem || logoCall.error || logoCall.fieldErrors.logo || '',
    uploadLogo,
    removeLogo,
  };
}
