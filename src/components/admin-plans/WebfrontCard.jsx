// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import PassQr from '../member-profile/PassQr';
// Import texts and routes.
import { adminPlansText } from '../../data/admin/plans';
import { ROUTES } from '../../constants/routes';

// Card with the public address of the plans, a link to the page and a QR code for the front desk display.
export default function WebfrontCard() {
  // Read the texts and icons of the card.
  const { icon: Icon, title, visitLabel, visitIcon: VisitIcon, qrLabel, qrHideLabel, qrIcon: QrIcon, qrCaption } = adminPlansText.webfront;
  // Whether the QR code is shown.
  const [showQr, setShowQr] = useState(false);
  const address = `${window.location.origin}${ROUTES.MEMBERSHIP}`;
  const display = `${window.location.host}${ROUTES.MEMBERSHIP}`;

  // Render the address, the buttons and, on request, the QR code.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-alabaster text-xl text-gold-dark">
              <Icon />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold leading-tight">{title}</h2>
              <p className="break-all text-[11px] text-muted">{display}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button href={address} variant="light" size="sm" icon={<VisitIcon aria-hidden="true" className="size-4" />}>
              {visitLabel}
            </Button>
            <Button type="button" variant="light" size="sm" aria-expanded={showQr} onClick={() => setShowQr((value) => !value)} icon={<QrIcon aria-hidden="true" className="size-4" />}>
              {showQr ? qrHideLabel : qrLabel}
            </Button>
          </div>
        </div>
        {showQr && (
          <figure className="flex flex-col items-center gap-2 rounded-2xl bg-alabaster p-4">
            <PassQr value={address} label={qrCaption} className="size-40" />
            <figcaption className="text-[11px] font-semibold text-muted">{qrCaption}</figcaption>
          </figure>
        )}
      </PanelCard>
    </Reveal>
  );
}
