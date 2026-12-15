// Import React helpers and shared pieces.
import { useCallback, useState } from "react";
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
import MachineScanPanel from "./MachineScanPanel";
// Import the form logic hook, the field guard and the texts.
import { useFieldGuard } from "../../hooks/useFieldGuard";
import { useStationLookup } from "../../hooks/useStationLookup";
import { useQrScanner } from "../../hooks/useQrScanner";
import { extractMachineTag } from "../../utils/extractMachineTag";
import { machineGuideText } from "../../data/member/machineGuide";

// Card with the QR tag field and the camera scanner; a typed or scanned tag is looked up in the backend and selects the matching exercise.
export default function StationLookupCard({ onFound, initialTag }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    title,
    description,
    inputIcon: InputIcon,
    placeholder,
    inputLabel,
    badge,
    buttonLabel,
    buttonIcon: ButtonIcon,
    scanLabel,
    scanIcon: ScanIcon,
    scanningTitle,
    scanningDescription,
    startingLabel,
    closeCameraLabel,
    scanErrors,
  } = machineGuideText.lookup;
  // Get the form instance, the submit handler, the lookup message and the busy flag.
  const {
    form,
    onSubmit,
    lookup,
    message: lookupMessage,
    busy,
  } = useStationLookup({ onFound, initialTag });
  const { register, formState } = form;
  const { errors } = formState;
  // True while the camera has read a code that is not a machine tag.
  const [notMachine, setNotMachine] = useState(false);
  // Look up a scanned machine; a code without a machine tag is refused and the camera keeps scanning.
  const handleDetect = useCallback(
    (text) => {
      const tag = extractMachineTag(text);
      if (!tag) {
        setNotMachine(true);
        return false;
      }
      lookup(tag);
      return true;
    },
    [lookup],
  );
  const { videoRef, status, errorKey, start, stop } = useQrScanner({
    onDetect: handleDetect,
  });
  const cameraOn = status === "starting" || status === "scanning";
  // The camera button opens the camera, or closes it while it is on.
  const toggleCamera = () => {
    if (cameraOn) {
      stop();
      return;
    }
    setNotMachine(false);
    start();
  };
  // Guard that removes characters a machine tag cannot contain and explains why.
  const tagGuard = useFieldGuard({ rule: "tag" });
  // Registration of the tag field with the form.
  const tagField = register("tag");
  // Prefer the validation message and fall back to the message of the lookup.
  // A camera failure or a refused code comes after them.
  const cameraMessage = errorKey
    ? scanErrors[errorKey]
    : notMachine && cameraOn
      ? scanErrors.notMachine
      : "";
  const message = errors.tag?.message || lookupMessage || cameraMessage;

  // Render the heading on the left, the field and the buttons on the right, and the camera view below them.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">
              {title}
            </h2>
            <p className="text-[11px] text-muted">{description}</p>
          </div>
          <form
            onSubmit={onSubmit}
            noValidate
            className="flex w-full flex-col gap-1 md:max-w-md"
          >
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <InputIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-gold-dark"
                />
                <input
                  aria-label={inputLabel}
                  aria-invalid={Boolean(message)}
                  aria-describedby={message ? "station-tag-error" : undefined}
                  placeholder={placeholder}
                  autoComplete="off"
                  className="h-9 w-full rounded-full border border-charcoal/15 bg-cream pl-8 pr-16 text-xs placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
                  {...tagField}
                  {...tagGuard.attributes}
                  onChange={(event) =>
                    tagGuard.handleChange(event, tagField.onChange)
                  }
                  onBlur={(event) =>
                    tagGuard.handleBlur(event, tagField.onBlur)
                  }
                />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-white px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted">
                  {badge}
                </span>
              </div>
              <Button
                type="submit"
                disabled={busy}
                icon={<ButtonIcon aria-hidden="true" />}
              >
                {buttonLabel}
              </Button>
              <Button
                type="button"
                variant="soft"
                aria-label={scanLabel}
                aria-pressed={cameraOn}
                onClick={toggleCamera}
                icon={<ScanIcon aria-hidden="true" className="size-4" />}
              >
                <span className="hidden sm:inline">{scanLabel}</span>
              </Button>
            </div>
            {message && (
              <p
                id="station-tag-error"
                role="alert"
                className="text-[11px] font-medium text-red-600"
              >
                {message}
              </p>
            )}
          </form>
        </div>
        <MachineScanPanel
          videoRef={videoRef}
          active={cameraOn}
          starting={status === "starting"}
          title={scanningTitle}
          description={scanningDescription}
          startingLabel={startingLabel}
          closeLabel={closeCameraLabel}
          onClose={stop}
        />
      </PanelCard>
    </Reveal>
  );
}
