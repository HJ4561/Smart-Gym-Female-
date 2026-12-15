// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Banner shown above every tab while the connection is a test connection: it names the environment and says that the invoices are not legal yet.
// Nothing is rendered for a live connection.
export default function ZatcaTestBanner({ status }) {
  // Render nothing unless the backend reports test mode.
  if (!status.testMode) return null;
  // Read the texts and the icon of the banner.
  const { icon: Icon, title, sandboxText, otherText } = adminZatcaText.banner;

  // Render the banner as a calm status message.
  return (
    <p role="status" className="flex items-start gap-2 rounded-xl border border-sky-300/60 bg-sky-50 px-3 py-2.5 text-xs text-sky-950">
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-sky-700" />
      <span>
        <strong className="font-extrabold uppercase">{title(status.environmentLabel)}</strong> {status.environment === 'sandbox' ? sandboxText : otherText}
      </span>
    </p>
  );
}
