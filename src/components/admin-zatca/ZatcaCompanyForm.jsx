// Import React helpers.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
import ZatcaOwnerPicker from './ZatcaOwnerPicker';
// Import the rules, the hook, the helpers and the texts.
import { COMPANY_NAME_MAX, toCompanyFormValues } from '../../schemas/companySchema';
import { useZatcaOwnerSearch } from '../../hooks/useZatcaOwnerSearch';
import { EMPTY_ZATCA_COMPANY, parseCompanyValues } from '../../utils/buildZatcaForms';
import { adminZatcaText } from '../../data/admin/zatca';

// Fields of the form in the order in which they are shown, with the length rule of each: "digits" fields accept digits only.
const FIELDS = [
  { name: 'name', maxLength: COMPANY_NAME_MAX, wide: true, required: true },
  { name: 'vatNumber', rule: 'digits', maxLength: 15, required: true },
  { name: 'crn', rule: 'digits', maxLength: 10 },
  { name: 'street', maxLength: 100, wide: true, required: true },
  { name: 'buildingNumber', rule: 'digits', maxLength: 4, required: true },
  { name: 'additionalNumber', rule: 'digits', maxLength: 4 },
  { name: 'district', maxLength: 100, required: true },
  { name: 'city', maxLength: 100, required: true },
  { name: 'postalCode', rule: 'digits', maxLength: 5, required: true },
];

// Dialog that adds a company on behalf of a member, or changes a saved company.
// The fields follow the same rules as the company form of the member; the messages of the backend appear under the matching fields.
// "onSubmit(values, owner)" receives the checked values and the chosen member (null while a company is edited).
export default function ZatcaCompanyForm({ company, busy, error, fieldErrors, ownerError, onSubmit, onClose }) {
  // Read the texts of the dialog.
  const { form, picker } = adminZatcaText.companies;
  const isEdit = Boolean(company);
  // The values of the form, the chosen member and the messages of the checks made in the browser.
  const [values, setValues] = useState(() => (isEdit ? toCompanyFormValues(company) : { ...EMPTY_ZATCA_COMPANY }));
  const [owner, setOwner] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  const [localOwnerError, setLocalOwnerError] = useState('');
  // Member search of a new company.
  const search = useZatcaOwnerSearch();

  // Change one value and forget the message of that field.
  const change = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setLocalErrors((current) => ({ ...current, [name]: undefined }));
  };
  // Message of a field: the check of the form first, then the message of the backend.
  const errorOf = (name) => localErrors[name] || fieldErrors[name] || '';

  // Check the values and the member, then hand them over to the owner of the dialog.
  const submit = (event) => {
    event.preventDefault();
    const parsed = parseCompanyValues(values);
    const missingOwner = !isEdit && !owner;
    setLocalErrors(parsed.error ?? {});
    setLocalOwnerError(missingOwner ? picker.required : '');
    if (parsed.error || missingOwner) return;
    onSubmit(parsed.values, owner);
  };

  // Render the dialog with the member, the fields and the buttons.
  return (
    <Modal title={isEdit ? form.editTitle : form.addTitle} description={isEdit ? form.editDescription : form.addDescription} size="md" onClose={onClose} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} className="mb-2.5" />
      <form onSubmit={submit} noValidate className="grid gap-2.5 sm:grid-cols-2">
        {isEdit ? (
          <p className="text-xs sm:col-span-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-gold-dark">{form.fields.owner}</span>
            {company.ownerName}
          </p>
        ) : (
          <ZatcaOwnerPicker
            owner={owner}
            search={search}
            error={localOwnerError || ownerError}
            disabled={busy}
            onChoose={(member) => {
              setOwner(member);
              setLocalOwnerError('');
              search.setQuery('');
            }}
            onChange={() => setOwner(null)}
          />
        )}
        {FIELDS.map(({ name, rule, maxLength, wide, required }) => (
          <AdminField key={name} id={`zatca-company-${name}`} label={form.fields[name]} error={errorOf(name)} rule={rule} maxLength={maxLength} required={required} className={wide ? 'sm:col-span-2' : undefined}>
            <input type="text" value={values[name]} disabled={busy} onChange={(event) => change(name, event.target.value)} className={adminControlClass} />
          </AdminField>
        ))}
        <div className="flex items-center justify-end gap-2 sm:col-span-2">
          <Button type="button" size="sm" variant="soft" disabled={busy} onClick={onClose}>
            {form.cancelLabel}
          </Button>
          <Button type="submit" size="sm" disabled={busy} icon={busy ? <Spinner className="size-3.5" /> : undefined}>
            {busy ? form.savingLabel : form.saveLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
