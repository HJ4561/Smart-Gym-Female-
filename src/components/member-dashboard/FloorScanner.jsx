// Import React helpers and the router link.
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import HighlightedText from "../ui/HighlightedText";
import StatusPill from "../member-shared/StatusPill";
import PanelCard from "../member-shared/PanelCard";
// Import the form logic hook, the field guard, texts and constants.
import { useFieldGuard } from "../../hooks/useFieldGuard";
import { useRigConnect } from "../../hooks/useRigConnect";
import { useQrScanner } from "../../hooks/useQrScanner";
import { extractMachineTag } from "../../utils/extractMachineTag";
import { cn } from "../../utils/cn";
import { dashboardText } from "../../data/member/dashboard";
import { MEMBER_ROUTES, MEMBER_ANCHORS } from "../../constants/routes";

// Card that opens the guide of a machine, either by scanning the QR code with the camera or by typing the tag printed on the machine.
export default function FloorScanner() {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    badge,
    title,
    highlight,
    description,
    readerIcon: ReaderIcon,
    readerTitle,
    readerDescription,
    manualLabel,
    manualPlaceholder,
    connectLabel,
    entryPassIcon: EntryPassIcon,
    entryPassLabel,
    machinesIcon: MachinesIcon,
    machinesLabel,
    openCameraLabel,
    scanningTitle,
    scanningDescription,
    closeCameraLabel,
    startingLabel,
    errors: scannerErrors,
  } = dashboardText.scanner;
  // Get the form instance and the submit handler.
  const { form, onSubmit, openGuide } = useRigConnect();
  const { register, formState } = form;
  const { errors } = formState;
  // True while the camera has read a code that is not a machine tag.
  const [notMachine, setNotMachine] = useState(false);
  // Open the guide of a scanned machine; a code without a machine tag is refused and the camera keeps scanning.
  const handleDetect = useCallback(
    (text) => {
      const tag = extractMachineTag(text);
      if (!tag) {
        setNotMachine(true);
        return false;
      }
      openGuide(tag);
      return true;
    },
    [openGuide],
  );
  const { videoRef, status, errorKey, start, stop } = useQrScanner({
    onDetect: handleDetect,
  });
  const cameraOn = status === "starting" || status === "scanning";
  // The message under the reader: a camera failure, or the refusal of a code that is not a machine tag.
  const readerError = errorKey
    ? scannerErrors[errorKey]
    : notMachine && cameraOn
      ? scannerErrors.notMachine
      : "";
  // Open the camera with a clean message.
  const openCamera = () => {
    setNotMachine(false);
    start();
  };
  // Guard that removes characters a machine tag cannot contain and explains why.
  const tagGuard = useFieldGuard({ rule: "tag" });
  // Registration of the tag field with the form.
  const tagField = register("tag");
  // Message of the tag field: the validation message of the form.
  const tagMessage = errors.tag?.message;

  // Render the heading, the reader panel and the manual field.
  return (
    <Reveal from="left" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div>
          <p className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {eyebrow}
            <StatusPill tone="neutral">{badge}</StatusPill>
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold leading-tight tracking-tight sm:text-xl">
            <HighlightedText
              text={`${title} ${highlight}`}
              highlight={highlight}
            />
          </h2>
          <p className="mt-0.5 text-[11px] text-muted sm:text-xs">
            {description}
          </p>
        </div>

        {/* Camera reader: a tap opens the camera, and the machine guide opens as soon as a machine QR code is read. */}
        <div className="relative flex min-h-44 flex-1 overflow-hidden rounded-2xl bg-alabaster">
          <video
            ref={videoRef}
            muted
            playsInline
            aria-label={scanningTitle}
            className={cn(
              "absolute inset-0 size-full object-cover",
              !cameraOn && "hidden",
            )}
          />
          {/* Four corner marks that frame the reader like a camera viewfinder. */}
          {[
            "left-2.5 top-2.5 rounded-tl-sm border-l-2 border-t-2",
            "right-2.5 top-2.5 rounded-tr-sm border-r-2 border-t-2",
            "bottom-2.5 left-2.5 rounded-bl-sm border-b-2 border-l-2",
            "bottom-2.5 right-2.5 rounded-br-sm border-b-2 border-r-2",
          ].map((position) => (
            <span
              key={position}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute z-10 size-3",
                position,
                cameraOn ? "border-white" : "border-gold-dark",
              )}
            />
          ))}
          {cameraOn ? (
            <div className="relative z-10 mt-auto flex w-full flex-col items-center gap-1.5 bg-linear-to-t from-charcoal/85 to-transparent p-3 pt-8 text-center text-white">
              <p className="text-xs font-extrabold">
                {status === "starting" ? startingLabel : scanningTitle}
              </p>
              <p className="text-[11px] text-white/80">{scanningDescription}</p>
              <Button type="button" size="xs" variant="outline" onClick={stop}>
                {closeCameraLabel}
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openCamera}
              className="flex w-full flex-col items-center justify-center gap-1.5 p-5 text-center focus-visible:outline-2 focus-visible:outline-gold"
            >
              <span
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-full bg-white text-2xl text-gold-dark shadow-card"
              >
                <ReaderIcon />
              </span>
              <span className="text-sm font-extrabold">{readerTitle}</span>
              <span className="max-w-60 text-[11px] text-muted">
                {readerDescription}
              </span>
              <span className="mt-0.5 rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-charcoal">
                {openCameraLabel}
              </span>
            </button>
          )}
        </div>
        {readerError && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {readerError}
          </p>
        )}

        {/* Manual machine tag form. */}
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-1">
          <label
            htmlFor="machine-qr-tag"
            className="text-[10px] font-bold uppercase tracking-wider text-muted"
          >
            {manualLabel}
          </label>
          <div className="flex gap-2">
            <input
              id="machine-qr-tag"
              aria-invalid={Boolean(tagMessage)}
              aria-describedby={tagMessage ? "machine-qr-tag-error" : undefined}
              placeholder={manualPlaceholder}
              autoComplete="off"
              className="h-8 min-w-0 flex-1 rounded-full border border-charcoal/15 bg-cream px-3 text-xs placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
              {...tagField}
              {...tagGuard.attributes}
              onChange={(event) =>
                tagGuard.handleChange(event, tagField.onChange)
              }
              onBlur={(event) => tagGuard.handleBlur(event, tagField.onBlur)}
            />
            <Button type="submit" size="sm">
              {connectLabel}
            </Button>
          </div>
          {tagMessage && (
            <p
              id="machine-qr-tag-error"
              role="alert"
              className="text-[11px] font-medium text-red-600"
            >
              {tagMessage}
            </p>
          )}
        </form>

        {/* Shortcut links under the form: the digital pass on the profile page and the list of all machines. */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-semibold text-gold-deep">
          <Link
            to={MEMBER_ANCHORS.DIGITAL_PASS}
            className="inline-flex items-center gap-1 hover:underline"
          >
            <EntryPassIcon aria-hidden="true" className="size-3.5" />
            {entryPassLabel}
          </Link>
          <Link
            to={MEMBER_ROUTES.MACHINE_GUIDE}
            className="inline-flex items-center gap-1 hover:underline"
          >
            <MachinesIcon aria-hidden="true" className="size-3.5" />
            {machinesLabel}
          </Link>
        </div>
      </PanelCard>
    </Reveal>
  );
}
