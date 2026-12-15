// Import React helpers.
import { useRef, useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// Card with the logo that is printed on receipts: the current logo, the upload and the two-step removal.
// "setup" is the result of useZatcaSettings. A manager sees the logo and no button.
export default function ZatcaLogoCard({ logoUrl, canEdit, setup }) {
  // Read the texts of the card.
  const { title, hint, alt, empty, uploadLabel, replaceLabel, removeLabel, removeQuestion, removeConfirm, removeKeep, fileLabel, allowedTypes } = adminZatcaText.setup.logo;
  // Reference of the hidden file chooser and whether the removal is being confirmed.
  const fileRef = useRef(null);
  const [confirming, setConfirming] = useState(false);
  // True once the browser could not load the logo.
  const [failed, setFailed] = useState(false);

  // Hand a chosen file to the hook and clear the chooser, so the same file can be chosen again.
  const choose = (event) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (file) setup.uploadLogo(file);
  };
  // Remove the logo and close the question when it worked.
  const remove = async () => {
    if (await setup.removeLogo()) setConfirming(false);
  };

  // Render the heading, the logo and the buttons.
  return (
    <PanelCard as="section" aria-labelledby="zatca-logo-title" className="flex flex-col gap-2.5">
      <h2 id="zatca-logo-title" className="text-base font-bold uppercase leading-tight sm:text-lg">
        {title}
      </h2>
      {logoUrl && !failed ? <img src={logoUrl} alt={alt} onError={() => setFailed(true)} className="h-16 max-w-full self-start rounded-md bg-alabaster/70 object-contain p-1" /> : <p className="text-xs text-muted">{empty}</p>}
      <p className="text-[10px] text-muted">{hint}</p>
      <FormAlert status={setup.logoError ? 'error' : 'idle'} message={setup.logoError} />
      {canEdit && (
        <>
          <input ref={fileRef} type="file" accept={allowedTypes.join(',')} aria-label={fileLabel} disabled={setup.logoBusy} onChange={choose} className="sr-only" />
          {confirming ? (
            <ConfirmStep question={removeQuestion} confirmLabel={removeConfirm} cancelLabel={removeKeep} busy={setup.logoBusy} onConfirm={remove} onCancel={() => setConfirming(false)} />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" disabled={setup.logoBusy} onClick={() => fileRef.current?.click()}>
                {setup.logoBusy ? adminZatcaText.workingLabel : logoUrl ? replaceLabel : uploadLabel}
              </Button>
              {logoUrl && (
                <Button type="button" size="sm" variant="soft" disabled={setup.logoBusy} onClick={() => setConfirming(true)}>
                  {removeLabel}
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </PanelCard>
  );
}
