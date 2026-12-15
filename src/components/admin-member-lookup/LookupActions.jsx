// Import shared pieces.
import Button from '../ui/Button';
// Import texts.
import { adminMemberLookupText } from '../../data/admin/memberLookup';

// Shared look of the quick action buttons.
const actionClass = 'inline-flex items-center gap-1.5 rounded-full bg-alabaster px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// Quick actions of the desk: extend, freeze or unfreeze, message, reset the password and print; every action opens the shared panel of the members page.
export default function LookupActions({ model, state, busy, activeKind, onToggle }) {
  // Read the texts and icons of the toolbar.
  const { label, extend, freeze, unfreeze, message, resetPassword, print } = adminMemberLookupText.actions;
  const hasMembership = Boolean(model.membership);
  const frozen = state === 'frozen';
  const toggle = frozen ? unfreeze : freeze;
  const { icon: ExtendIcon } = extend;
  const { icon: ToggleIcon } = toggle;
  const { icon: MessageIcon } = message;
  const { icon: ResetIcon } = resetPassword;
  const { icon: PrintIcon } = print;

  // Render the buttons; printing opens the browser print dialog with the result card only.
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2 print:hidden">
      {hasMembership && (
        <button type="button" disabled={busy} aria-expanded={activeKind === 'extend'} onClick={() => onToggle('extend')} className={actionClass}>
          <ExtendIcon aria-hidden="true" className="size-4 text-gold-dark" />
          {extend.label}
        </button>
      )}
      {hasMembership && (
        <button type="button" disabled={busy || state === 'expired'} aria-expanded={activeKind === (frozen ? 'unfreeze' : 'freeze')} onClick={() => onToggle(frozen ? 'unfreeze' : 'freeze')} className={actionClass}>
          <ToggleIcon aria-hidden="true" className="size-4 text-gold-dark" />
          {toggle.label}
        </button>
      )}
      <button type="button" disabled={busy} aria-expanded={activeKind === 'message'} onClick={() => onToggle('message')} className={actionClass}>
        <MessageIcon aria-hidden="true" className="size-4 text-gold-dark" />
        {message.label}
      </button>
      <button type="button" disabled={busy} aria-expanded={activeKind === 'reset_password'} onClick={() => onToggle('reset_password')} className={actionClass}>
        <ResetIcon aria-hidden="true" className="size-4 text-gold-dark" />
        {resetPassword.label}
      </button>
      <Button type="button" variant="dark" size="sm" onClick={() => window.print()} icon={<PrintIcon aria-hidden="true" className="size-4" />} className="h-9">
        {print.label}
      </Button>
    </div>
  );
}
