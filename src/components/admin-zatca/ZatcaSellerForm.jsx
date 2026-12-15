// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import the limits, the field map and the texts.
import { ADDRESS_MAX, SELLER_NAME_MAX } from '../../utils/buildZatcaForms';
import { SETTINGS_FIELD_MAP } from '../../utils/buildZatcaModel';
import { adminZatcaText } from '../../data/admin/zatca';

// Fields of the form in the order in which they are shown. "arabic" fields are written right to left; "rule" limits the characters of the field.
const FIELDS = [
  { name: 'sellerNameAr', maxLength: SELLER_NAME_MAX, arabic: true },
  { name: 'sellerNameEn', maxLength: SELLER_NAME_MAX, required: true },
  { name: 'vatNumber', rule: 'digits', maxLength: 15, required: true },
  { name: 'crn', rule: 'digits', maxLength: 10 },
  { name: 'street' },
  { name: 'buildingNumber', rule: 'digits', maxLength: 4, required: true },
  { name: 'additionalNumber', rule: 'digits', maxLength: 4 },
  { name: 'district' },
  { name: 'city' },
  { name: 'postalCode', rule: 'digits', maxLength: 5, required: true },
  { name: 'addressAr', arabic: true, multiline: true },
  { name: 'branchName' },
  { name: 'businessCategory' },
  { name: 'vatRate', rule: { kind: 'decimal', maxLength: 6 }, required: true },
];

// Card with the business details of the gym. Fields that a live device locks are disabled, and "Save details" sends only what changed.
// "setup" is the result of useZatcaSettings and "lockedFields" lists the locked names of the backend. A manager sees the fields disabled and no button.
export default function ZatcaSellerForm({ setup, lockedFields, canEdit }) {
  // Read the texts of the card.
  const { title, icon: TitleIcon, intro, fields, lockedHint, arabicHint, saveLabel, savingLabel } = adminZatcaText.setup.seller;

  // Save without reloading the page.
  const submit = (event) => {
    event.preventDefault();
    setup.save();
  };

  // Render the heading, the fields and the button.
  return (
    <PanelCard as="section" aria-labelledby="zatca-seller-title" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="zatca-seller-title" className="flex items-center gap-2 text-base font-bold uppercase leading-tight sm:text-lg">
          <TitleIcon aria-hidden="true" className="size-5 text-gold-dark" />
          {title}
        </h2>
        <p className="text-xs text-muted">{intro}</p>
      </div>
      <FormAlert status={setup.saveError ? 'error' : 'idle'} message={setup.saveError} />
      <form onSubmit={submit} noValidate className="grid gap-2.5 sm:grid-cols-2">
        {FIELDS.map(({ name, rule, maxLength, required, arabic, multiline }) => {
          const locked = lockedFields.includes(SETTINGS_FIELD_MAP[name]);
          const disabled = !canEdit || locked || setup.saving;
          const hint = locked ? lockedHint : arabic ? arabicHint : undefined;
          return (
            <AdminField key={name} id={`zatca-seller-${name}`} label={fields[name]} hint={hint} error={setup.errorOf(name)} rule={rule} maxLength={maxLength} required={required} className={multiline ? 'sm:col-span-2' : undefined}>
              {multiline ? (
                <textarea rows={3} maxLength={ADDRESS_MAX} dir="rtl" value={setup.draft[name]} disabled={disabled} onChange={(event) => setup.setField(name, event.target.value)} className={adminTextareaClass} />
              ) : (
                <input type="text" dir={arabic ? 'rtl' : undefined} value={setup.draft[name]} disabled={disabled} onChange={(event) => setup.setField(name, event.target.value)} className={adminControlClass} />
              )}
            </AdminField>
          );
        })}
        {canEdit && (
          <div className="flex items-center justify-end sm:col-span-2">
            <Button type="submit" size="sm" disabled={!setup.dirty || setup.saving}>
              {setup.saving ? savingLabel : saveLabel}
            </Button>
          </div>
        )}
      </form>
    </PanelCard>
  );
}
