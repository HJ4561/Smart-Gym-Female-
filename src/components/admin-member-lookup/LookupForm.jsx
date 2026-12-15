// Import React helpers.
import { useCallback, useEffect, useState } from 'react';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import MachineScanPanel from '../member-machines/MachineScanPanel';
// Import the camera scanner, texts and the pass prefix.
import { useQrScanner } from '../../hooks/useQrScanner';
import { adminMemberLookupText, PASS_PREFIX } from '../../data/admin/memberLookup';

// Card with the Iqama or pass field, the lookup, scan and clear buttons and the recent inquiries of this visit.
// A hardware scanner types into the field like a keyboard, and the scan button reads the QR code of a pass with the camera.
// The field stays usable while a lookup runs, because a newer lookup replaces the older one.
export default function LookupForm({ recent, onLookup, canClear, onClear, linkedText = '' }) {
  // Read the texts and icons of the form.
  const { label, inputLabel, placeholder, inputIcon: InputIcon, lookupLabel, lookupIcon: LookupIcon, scanLabel, scanIcon: ScanIcon, clearLabel, clearIcon: ClearIcon, scanner, recentLabel, emptyError } = adminMemberLookupText.form;
  // Typed text, the message of a failed check and the flag that tells the camera has read a code that is not a member pass.
  const [text, setText] = useState(linkedText);
  const [message, setMessage] = useState('');
  const [notPass, setNotPass] = useState(false);

  // Show the linked member in the field when a link opens the desk or names another member.
  useEffect(() => {
    if (linkedText) setText(linkedText);
  }, [linkedText]);

  // Look a scanned pass up and switch the camera off; a code that is not a member pass is refused and the camera keeps scanning.
  const handleDetect = useCallback(
    (code) => {
      const pass = code.trim();
      if (!pass.startsWith(PASS_PREFIX)) {
        setNotPass(true);
        return false;
      }
      setNotPass(false);
      setMessage('');
      setText('');
      onLookup(pass, 'pass');
      return true;
    },
    [onLookup],
  );
  const { videoRef, status, errorKey, start, stop } = useQrScanner({ onDetect: handleDetect });
  const cameraOn = status === 'starting' || status === 'scanning';
  // The message under the form: a camera failure, or the refusal of a code that is not a member pass.
  const scannerMessage = errorKey ? scanner.errors[errorKey] : notPass && cameraOn ? scanner.errors.notPass : '';

  // Open the camera with a clean message.
  const openCamera = () => {
    setNotPass(false);
    start();
  };

  // Look the text up, or show the message when nothing was typed.
  const submit = (event) => {
    event.preventDefault();
    if (!text.trim()) {
      setMessage(emptyError);
      return;
    }
    setMessage('');
    stop();
    onLookup(text);
  };

  // Fill the field with the text of a recent inquiry and look it up at once.
  const pickRecent = (item) => {
    stop();
    setText(item.text);
    setMessage('');
    onLookup(item.text);
  };

  // Empty the field, switch the camera off and return the desk to its starting state.
  const clear = () => {
    stop();
    setText('');
    setMessage('');
    setNotPass(false);
    onClear();
  };

  // Render the field with its buttons, the camera view and the recent inquiries.
  return (
    <Reveal from="up" distance={30} duration={0.6} className="print:hidden">
      <PanelCard className="flex flex-col gap-2.5">
        <form onSubmit={submit} noValidate aria-label={label} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <InputIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gold-dark" />
            <input
              aria-label={inputLabel}
              aria-invalid={Boolean(message)}
              aria-describedby={message ? 'member-lookup-error' : undefined}
              autoComplete="off"
              maxLength={100}
              placeholder={placeholder}
              value={text}
              onChange={(event) => {
                setMessage('');
                setText(event.target.value);
              }}
              className="h-10 w-full rounded-full border border-charcoal/15 bg-cream pl-9 pr-3 text-sm font-semibold placeholder:text-xs placeholder:font-normal placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" icon={<LookupIcon aria-hidden="true" className="size-4" />} className="h-10 min-w-0 flex-1 px-3 uppercase tracking-wide sm:flex-none sm:px-4">
              {lookupLabel}
            </Button>
            <Button type="button" variant="dark" disabled={cameraOn} onClick={openCamera} icon={<ScanIcon aria-hidden="true" className="size-4" />} className="h-10 min-w-0 flex-1 px-3 uppercase tracking-wide sm:flex-none sm:px-4">
              {scanLabel}
            </Button>
            {canClear && (
              <Button type="button" variant="soft" onClick={clear} icon={<ClearIcon aria-hidden="true" className="size-4" />} className="h-10 min-w-0 flex-1 px-3 uppercase tracking-wide sm:flex-none sm:px-4">
                {clearLabel}
              </Button>
            )}
          </div>
        </form>
        {message && (
          <p id="member-lookup-error" role="alert" className="text-[11px] font-medium text-red-600">
            {message}
          </p>
        )}

        {/* Camera view of the pass scanner; the lookup starts as soon as a member pass is read. */}
        <MachineScanPanel videoRef={videoRef} active={cameraOn} starting={status === 'starting'} title={scanner.title} description={scanner.description} startingLabel={scanner.startingLabel} closeLabel={scanner.closeLabel} onClose={stop} />
        {scannerMessage && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {scannerMessage}
          </p>
        )}

        {/* Recent inquiries; a click looks the member up again. */}
        {recent.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{recentLabel}</span>
            {recent.map((item) => (
              <button key={item.id} type="button" onClick={() => pickRecent(item)} className="rounded-full bg-alabaster px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-gold-soft">
                {item.fullName}
              </button>
            ))}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
