// Import shared pieces.
import Button from '../ui/Button';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Step 2: show the saved business details so they can be checked before the device is created.
// Details that ZATCA requires and that are still empty block the step and are named; "Edit business details" opens the details tab.
export default function ZatcaStepBusiness({ goLive, settings, onOpenDetails }) {
  // Read the texts of the step.
  const { backLabel, business } = adminZatcaText.setup.goLive;
  // Names of the required details that are still empty.
  const missing = business.required.filter((name) => !String(settings[name] ?? '').trim());
  // Rows of the summary; empty values show a dash.
  const nationalAddress = [[settings.buildingNumber, settings.street].filter(Boolean).join(' '), settings.district, [settings.city, settings.postalCode].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const rows = [
    [business.rows.sellerNameEn, settings.sellerNameEn],
    [business.rows.sellerNameAr, settings.sellerNameAr],
    [business.rows.vatNumber, settings.vatNumber],
    [business.rows.crn, settings.crn],
    [business.rows.address, nationalAddress],
    [business.rows.addressAr, settings.addressAr],
  ];

  // Render the summary, the missing details and the buttons.
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs text-muted">{business.intro}</p>
      <dl className="grid gap-x-4 gap-y-1.5 rounded-xl bg-alabaster/70 p-3 text-[11px] sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{label}</dt>
            <dd className="break-words font-semibold">{value || business.notSet}</dd>
          </div>
        ))}
      </dl>
      {missing.length > 0 && (
        <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
          {business.missing} {missing.map((name) => business.missingNames[name]).join(', ')}.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="light" onClick={() => goLive.setStage(1)} className="uppercase tracking-wide">
          {backLabel}
        </Button>
        <Button type="button" size="sm" variant="soft" onClick={onOpenDetails} className="uppercase tracking-wide">
          {business.editLabel}
        </Button>
        <Button type="button" size="sm" disabled={missing.length > 0} onClick={() => goLive.setStage(3)} className="uppercase tracking-wide">
          {business.continueLabel}
        </Button>
      </div>
    </div>
  );
}
