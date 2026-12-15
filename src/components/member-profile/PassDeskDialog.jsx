// Import shared pieces.
import Modal from "../ui/Modal";
import PassQr from "./PassQr";
// Import texts.
import { profileText } from "../../data/member/profile";

// Full-size view of the pass code for the front desk: a large QR code on a white plate, the holder and the live refresh countdown.
// The code is passed in by the pass card, so it keeps renewing while the dialog is open.
export default function PassDeskDialog({
  holder,
  passId,
  token,
  secondsLeft,
  onClose,
}) {
  // Read the texts of the dialog.
  const {
    deskTitle,
    deskDescription,
    deskHint,
    qrLabel,
    holderLabel,
    idPrefix,
    refreshesIn,
    refreshingLabel,
  } = profileText.pass;

  // Render the code, the holder and the countdown inside the dialog.
  return (
    <Modal
      title={deskTitle}
      description={deskDescription}
      onClose={onClose}
      size="md"
      className="items-center"
    >
      {/* White plate and a quiet zone keep the code easy to scan even on a dim screen. */}
      <div className="w-full max-w-xs rounded-2xl bg-white p-3 shadow-card">
        <PassQr
          value={token}
          label={qrLabel}
          className="aspect-square w-full"
        />
      </div>
      <div className="text-center leading-tight">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
          {holderLabel}
        </p>
        <p className="mt-0.5 text-lg font-extrabold">{holder}</p>
        {passId && (
          <p className="mt-0.5 text-[11px] text-muted">
            {idPrefix} {passId}
          </p>
        )}
      </div>
      {secondsLeft !== null && (
        <p
          role="status"
          className="rounded-full bg-gold-soft px-3 py-1 text-[11px] font-bold tabular-nums text-charcoal"
        >
          {secondsLeft > 0 ? refreshesIn(secondsLeft) : refreshingLabel}
        </p>
      )}
      <p className="text-center text-[10px] leading-snug text-muted">
        {deskHint}
      </p>
    </Modal>
  );
}
