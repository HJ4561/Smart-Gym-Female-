// Import shared pieces.
import Button from '../ui/Button';
// Import texts and helpers.
import { adminZatcaText } from '../../data/admin/zatca';
import { cn } from '../../utils/cn';

// Step 1: choose the environment (one card each) and whether company invoices are issued, then continue.
// The production environment needs an extra confirmation. Nothing is sent to the backend yet.
export default function ZatcaStepChoose({ goLive, environments, sandboxOtp }) {
  // Read the texts of the step.
  const { choose } = adminZatcaText.setup.goLive;
  const { draft } = goLive;

  // Description of an environment; the sandbox one names its test code.
  const describe = (value) => {
    const text = choose.descriptions[value];
    return typeof text === 'function' ? text(sandboxOtp) : (text ?? '');
  };

  // Render the environment cards, the options and the button.
  return (
    <div className="flex flex-col gap-2.5">
      <div role="radiogroup" aria-label={choose.groupLabel} className="grid gap-2 sm:grid-cols-3">
        {environments.map((environment) => {
          const selected = draft.environment === environment.value;
          return (
            <button
              key={environment.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={goLive.busy}
              onClick={() => goLive.setDraftField('environment', environment.value)}
              className={cn('flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-60', selected ? 'border-gold bg-gold-soft/50' : 'border-charcoal/15 bg-white hover:border-gold/60')}
            >
              <span className="text-xs font-extrabold">{environment.label}</span>
              <span className="text-[11px] leading-snug text-muted">{describe(environment.value)}</span>
            </button>
          );
        })}
      </div>
      <label className="flex cursor-pointer items-start gap-2 text-xs font-semibold">
        <input type="checkbox" checked={draft.b2b} disabled={goLive.busy} onChange={(event) => goLive.setDraftField('b2b', event.target.checked)} className="mt-0.5 size-3.5 shrink-0 accent-gold" />
        <span>
          {choose.b2b}
          <span className="block text-[11px] font-normal text-muted">{choose.b2bHint}</span>
        </span>
      </label>
      {draft.environment === 'production' && (
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-red-700">
          <input type="checkbox" checked={draft.confirmProduction} disabled={goLive.busy} onChange={(event) => goLive.setDraftField('confirmProduction', event.target.checked)} className="size-3.5 accent-gold" />
          {choose.confirmProduction}
        </label>
      )}
      <div>
        <Button type="button" size="sm" disabled={goLive.busy || !goLive.canStart} onClick={() => goLive.setStage(2)} className="uppercase tracking-wide">
          {choose.continueLabel}
        </Button>
      </div>
    </div>
  );
}
