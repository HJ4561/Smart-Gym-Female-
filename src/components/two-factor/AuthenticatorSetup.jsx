// Import React state.
import { useEffect, useRef, useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import PassQr from '../member-profile/PassQr';
// Import texts.
import { twoFactorText } from '../../data/member/twoFactor';

// Split a secret key into groups of four characters so it is easy to type by hand.
const groupKey = (secret) => (secret.replace(/\s/g, '').match(/.{1,4}/g) ?? []).join(' ');

// QR code of an authenticator app together with the secret key and a button that copies the key; "otpauthUri" feeds the QR code and "secret" is the key.
export default function AuthenticatorSetup({ otpauthUri, secret }) {
  // Read the texts and icons of the block.
  const { qrLabel, hint, keyLabel, copyKeyLabel, copiedLabel, copyIcon: CopyIcon, copiedIcon: CopiedIcon } = twoFactorText.authenticator;
  // Whether the key was just copied; the confirmation fades after a short time.
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  // Stop a pending timer when the block is removed.
  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // Copy the plain key; a blocked clipboard simply does nothing.
  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(secret.replace(/\s/g, ''));
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Without clipboard access the key can still be typed by hand.
    }
  };

  // Render the QR code, the grouped key and the copy button.
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-alabaster p-3 text-center">
      <p className="text-[11px] text-muted">{hint}</p>
      {otpauthUri && <PassQr value={otpauthUri} label={qrLabel} className="size-32 rounded-lg" />}
      {secret && (
        <div className="flex w-full flex-col items-center gap-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{keyLabel}</p>
          <p className="break-all font-mono text-xs font-bold tracking-wider">{groupKey(secret)}</p>
          <Button type="button" variant="light" size="xs" onClick={copyKey} icon={copied ? <CopiedIcon aria-hidden="true" className="size-3.5" /> : <CopyIcon aria-hidden="true" className="size-3.5" />}>
            {copied ? copiedLabel : copyKeyLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
