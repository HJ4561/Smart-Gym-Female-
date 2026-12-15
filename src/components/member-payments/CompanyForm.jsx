// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
// Import the validation rules, the texts and the class merging helper.
import { EMPTY_COMPANY_VALUES, COMPANY_NAME_MAX, companySchema, toCompanyFormValues } from '../../schemas/companySchema';
import { paymentsText } from '../../data/member/payments';

// Dialog that adds a company or changes a saved one.
// The checks of the form run first; the messages of the backend appear under the matching fields.
// onSubmit receives the values of the form and answers when the backend has accepted or refused them.
export default function CompanyForm({ company, busy, error, fieldErrors, onSubmit, onClose }) {
  // Read the texts of the dialog.
  const { addTitle, addDescription, editTitle, editDescription, fields, saveLabel, savingLabel, cancelLabel } = paymentsText.companies;
  const isEdit = Boolean(company);
  // Create the form; it starts from the saved company when one is edited.
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: isEdit ? toCompanyFormValues(company) : EMPTY_COMPANY_VALUES,
    mode: 'onTouched',
  });
  const { errors } = formState;
  // Message of a field: the check of the form first, then the message of the backend.
  const errorOf = (name) => errors[name]?.message || fieldErrors[name] || '';

  // Hand the checked values over to the owner of the dialog.
  const submit = handleSubmit((values) => onSubmit(values));

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? editTitle : addTitle} description={isEdit ? editDescription : addDescription} size="md" onClose={onClose} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} className="mb-2.5" />
      <form onSubmit={submit} noValidate className="grid gap-2.5 sm:grid-cols-2">
        <Input id="company-name" label={fields.name} rule={{ kind: 'title', maxLength: COMPANY_NAME_MAX }} autoComplete="organization" disabled={busy} error={errorOf('name')} className="sm:col-span-2" {...register('name')} />
        <Input id="company-vat" label={fields.vatNumber} rule="vatNumber" disabled={busy} error={errorOf('vatNumber')} {...register('vatNumber')} />
        <Input id="company-crn" label={fields.crn} optional rule={{ kind: 'digits', maxLength: 10 }} disabled={busy} error={errorOf('crn')} {...register('crn')} />
        <Input id="company-street" label={fields.street} rule={{ kind: 'title', maxLength: 100 }} autoComplete="address-line1" disabled={busy} error={errorOf('street')} className="sm:col-span-2" {...register('street')} />
        <Input id="company-building" label={fields.buildingNumber} rule={{ kind: 'digits', maxLength: 4 }} disabled={busy} error={errorOf('buildingNumber')} {...register('buildingNumber')} />
        <Input id="company-additional" label={fields.additionalNumber} optional rule={{ kind: 'digits', maxLength: 4 }} disabled={busy} error={errorOf('additionalNumber')} {...register('additionalNumber')} />
        <Input id="company-district" label={fields.district} rule={{ kind: 'title', maxLength: 100 }} disabled={busy} error={errorOf('district')} {...register('district')} />
        <Input id="company-city" label={fields.city} rule={{ kind: 'title', maxLength: 100 }} autoComplete="address-level2" disabled={busy} error={errorOf('city')} {...register('city')} />
        <Input id="company-postal" label={fields.postalCode} rule={{ kind: 'digits', maxLength: 5 }} autoComplete="postal-code" disabled={busy} error={errorOf('postalCode')} {...register('postalCode')} />
        <div className="flex items-center justify-end gap-2 sm:col-span-2">
          <Button type="button" size="sm" variant="soft" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button type="submit" size="sm" disabled={busy} icon={busy ? <Spinner className="size-3.5" /> : undefined}>
            {busy ? savingLabel : saveLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
