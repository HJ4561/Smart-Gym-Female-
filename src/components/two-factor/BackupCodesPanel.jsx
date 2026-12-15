// Import React state.
import { useEffect, useRef, useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
// Import helpers and texts.
import { downloadBlob } from '../../utils/downloadBlob';
import { twoFactorText } from '../../data/member/twoFactor';

// The backup codes in a compact grid with copy and download buttons; the continue button stays disabled until the person confirms that the codes were saved.
// "codes" is the list of codes, "onContinue" runs when the person continues and "continueLabel" names the continue button.
export default function BackupCodesPanel({ codes, onContinue, continueLabel }) {
  // Read the texts and icons of the panel.
  const { description, listLabel, copyLabel, copiedLabel, copyIcon: CopyIcon, copiedIcon: CopiedIcon, downloadLabel, downloadIcon: DownloadIcon, fileName, confirmLabel } = twoFactorText.backupCodes;
  // Whether the person confirmed that the codes were saved, and whether they were just copied.
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  // Stop a pending timer when the panel is removed.
  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // Copy all codes, one per line; a blocked clipboard simply does nothing.
  const copyCodes = async () => {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Without clipboard access the codes can still be downloaded.
    }
  };

  // Save the codes as a text file.
  const download = () => downloadBlob(fileName, new Blob([`${codes.join('\n')}\n`], { type: 'text/plain' }));

  // Render the sentence, the grid, the buttons, the confirmation and the continue button.
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[11px] text-muted">{description}</p>
      <ul aria-label={listLabel} className="grid grid-cols-2 gap-1.5">
        {codes.map((code) => (
          <li key={code} className="rounded-lg bg-alabaster px-2 py-1.5 text-center font-mono text-xs font-bold tracking-wider">
            {code}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="light" size="xs" onClick={copyCodes} icon={copied ? <CopiedIcon aria-hidden="true" className="size-3.5" /> : <CopyIcon aria-hidden="true" className="size-3.5" />}>
          {copied ? copiedLabel : copyLabel}
        </Button>
        <Button type="button" variant="light" size="xs" onClick={download} icon={<DownloadIcon aria-hidden="true" className="size-3.5" />}>
          {downloadLabel}
        </Button>
      </div>
      <label className="flex w-fit cursor-pointer items-center gap-1.5 text-[11px] text-muted">
        <input type="checkbox" checked={saved} onChange={(event) => setSaved(event.target.checked)} className="size-3.5 accent-gold" />
        {confirmLabel}
      </label>
      <Button type="button" size="sm" disabled={!saved} onClick={onContinue} className="w-full">
        {continueLabel}
      </Button>
    </div>
  );
}
