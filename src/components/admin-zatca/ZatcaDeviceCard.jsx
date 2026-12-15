// Import shared pieces.
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { adminZatcaText } from '../../data/admin/zatca';
import { formatZatcaDateTime } from '../../utils/buildZatcaModel';
import { cn } from '../../utils/cn';

// One labelled line of the card; "tone" colours the value.
function Row({ label, tone, children }) {
  return (
    <div className="grid gap-x-3 border-t border-gold-soft/70 py-1.5 text-[11px] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <dt className="text-muted">{label}</dt>
      <dd className={cn('break-words font-semibold sm:text-right', tone)}>{children}</dd>
    </div>
  );
}

// Card with the active device and its credentials: name, invoice types, environment, the secrets as set or not set, the certificate and the counters.
// The secrets themselves are never shown. Without a device the card points to the go-live tab.
export default function ZatcaDeviceCard({ device, onOpenGoLive }) {
  // Read the texts and the icon of the card.
  const { title, icon: Icon, activeLabel, rows, invoiceTypesValue, certificateValue, set, notSet, secretsNote, empty, openGoLiveLabel } = adminZatcaText.overview.device;
  // Colour of a secret that is set or missing.
  const flag = (value) => (value ? 'text-emerald-700' : 'text-amber-700');

  // Render the heading.
  const heading = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="zatca-device-title" className="flex items-center gap-2 text-base font-bold leading-tight sm:text-lg">
        <Icon aria-hidden="true" className="size-5 text-gold-dark" />
        {title}
      </h2>
      {device && <StatusPill tone="success">{device.status || activeLabel}</StatusPill>}
    </div>
  );

  // Render the empty state when no device is connected.
  if (!device) {
    return (
      <PanelCard as="section" aria-labelledby="zatca-device-title" className="flex flex-col items-start gap-2">
        {heading}
        <p className="text-xs text-muted">{empty}</p>
        <Button type="button" size="sm" variant="soft" onClick={onOpenGoLive}>
          {openGoLiveLabel}
        </Button>
      </PanelCard>
    );
  }

  // Dates of the certificate and of the activation, on the clock of the gym.
  const expires = formatZatcaDateTime(device.certificateExpiresAt);
  const liveSince = formatZatcaDateTime(device.activatedAt);
  // Render the rows and the note.
  return (
    <PanelCard as="section" aria-labelledby="zatca-device-title" className="flex flex-col gap-2">
      {heading}
      <dl className="flex flex-col">
        <Row label={rows.device}>{device.commonName}</Row>
        <Row label={rows.invoiceTypes}>{invoiceTypesValue(device.b2b)}</Row>
        <Row label={rows.environment}>{device.environmentLabel}</Row>
        <Row label={rows.privateKey} tone={flag(device.keySet)}>
          {device.keySet ? set : notSet}
        </Row>
        <Row label={rows.complianceCertificate} tone={flag(device.complianceSet)}>
          {device.complianceSet ? set : notSet}
        </Row>
        <Row label={rows.productionCertificate} tone={flag(device.productionSet)}>
          {device.productionSet ? set : notSet}
        </Row>
        {device.certificateIssuer && <Row label={rows.issuedBy}>{device.certificateIssuer}</Row>}
        {expires && <Row label={rows.certificateExpires}>{certificateValue(expires, device.certificateDaysLeft)}</Row>}
        {device.lastIcv !== null && <Row label={rows.documentsIssued}>{device.lastIcv}</Row>}
        {liveSince && <Row label={rows.liveSince}>{liveSince}</Row>}
      </dl>
      <p className="text-[10px] text-muted">{secretsNote}</p>
    </PanelCard>
  );
}
