// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import PreferenceSwitch from '../member-notifications/PreferenceSwitch';
// Import texts and helpers.
import { adminZatcaText } from '../../data/admin/zatca';
import { formatZatcaDateTime } from '../../utils/buildZatcaModel';
import { cn } from '../../utils/cn';

// One labelled line of the card.
function Row({ label, children, tone }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-t border-gold-soft/70 py-1.5 text-[11px]">
      <dt className="text-muted">{label}</dt>
      <dd className={cn('text-right font-semibold', tone)}>{children}</dd>
    </div>
  );
}

// Overview card with the e-invoicing switch, the environment, the moment it was switched on, the state of the retry job and the button that sends waiting invoices now.
// "setup" is the result of useZatcaSettings (for the switch) and "retry" the result of useZatcaRetry. A manager sees the switch but cannot change it.
export default function ZatcaEinvoicingCard({ status, canEdit, setup, retry }) {
  // Read the texts and the icon of the card.
  const { title, onSentence, offSentence, offNote, environment, switchedOn, retryJob, endpointReady, endpointMissing, unknown, sendWaitingLabel } = adminZatcaText.overview.einvoicing;
  const { workingLabel } = adminZatcaText;
  // Nothing is waiting when both counters are zero, so the button has nothing to send.
  const nothingWaiting = status.summary.pending + status.summary.late === 0;

  // Render the heading, the switch, the facts and the button.
  return (
    <PanelCard as="section" aria-labelledby="zatca-einvoicing-title" className="flex flex-col gap-2">
      <h2 id="zatca-einvoicing-title" className="text-base font-bold leading-tight sm:text-lg">
        {title}
      </h2>
      <FormAlert status={setup.notice.status} message={setup.notice.message} />
      <PreferenceSwitch id="zatca-enabled" label={status.enabled ? onSentence : offSentence} description={offNote} checked={status.enabled} disabled={!canEdit || setup.switchBusy} onToggle={setup.toggleEnabled} />
      <FormAlert status={setup.switchError ? 'error' : 'idle'} message={setup.switchError} />
      <dl className="flex flex-col">
        <Row label={environment} tone="text-amber-700">
          {status.environmentLabel}
        </Row>
        <Row label={switchedOn}>{formatZatcaDateTime(status.enabledAt) || unknown}</Row>
        <Row label={retryJob} tone={status.cronSecretSet ? 'text-emerald-700' : 'text-amber-700'}>
          {status.cronSecretSet ? endpointReady : endpointMissing}
        </Row>
      </dl>
      <FormAlert status={retry.notice.status} message={retry.notice.message} />
      {canEdit && (
        <div>
          <Button type="button" size="sm" variant="soft" disabled={retry.busy || nothingWaiting} onClick={retry.run} className="uppercase tracking-wide">
            {retry.busy ? workingLabel : sendWaitingLabel}
          </Button>
        </div>
      )}
    </PanelCard>
  );
}
