// Import the sections of the tab.
import ZatcaSummaryTiles from './ZatcaSummaryTiles';
import ZatcaAttentionCard from './ZatcaAttentionCard';
import ZatcaEinvoicingCard from './ZatcaEinvoicingCard';
import ZatcaDeviceCard from './ZatcaDeviceCard';
// Import the hooks and the helper.
import { useZatcaRetry } from '../../hooks/useZatcaRetry';
import { useZatcaSettings } from '../../hooks/useZatcaSettings';
import { buildAttentionItems } from '../../utils/buildZatcaModel';

// Overview tab: the six counters, what needs attention, the e-invoicing switch with the retry of waiting invoices and the device with its credentials.
// "zatca" is the result of useZatcaStatus; "onOpenInvoices" opens the invoice log with a status filter and "onOpenGoLive" opens the go-live tab.
export default function ZatcaOverviewTab({ zatca, canEdit, onOpenInvoices, onOpenGoLive }) {
  const { status, applyStatus } = zatca;
  // Own the switch and the retry action.
  const setup = useZatcaSettings({ status, applyStatus });
  const retry = useZatcaRetry(zatca);

  // Render the counters and the cards.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <ZatcaSummaryTiles summary={status.summary} onOpenInvoices={onOpenInvoices} />
      <ZatcaAttentionCard items={buildAttentionItems(status)} />
      <div className="grid items-start gap-2.5 sm:gap-3 lg:grid-cols-2">
        <ZatcaEinvoicingCard status={status} canEdit={canEdit} setup={setup} retry={retry} />
        <ZatcaDeviceCard device={status.device} onOpenGoLive={onOpenGoLive} />
      </div>
    </div>
  );
}
