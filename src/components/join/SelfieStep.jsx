// Import React helpers.
import { useEffect, useRef } from "react";
// Import icons.
import { MdPhotoCamera, MdRefresh, MdArrowForward, MdArrowBack } from "react-icons/md";
// Import shared pieces.
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import FormAlert from "../ui/FormAlert";
import LivenessGuide from "./LivenessGuide";
// Import the live check hook and the content.
import { useLiveSelfie } from "../../hooks/useLiveSelfie";
import { selfieStep } from "../../data/join";

// Second step of the signup: a guided live face check followed by a photo that the backend verifies. Uploading a file is not offered on purpose.
// "photo" is the accepted photo kept by the signup flow; it is set again when the member comes back to this step.
export default function SelfieStep({ photo, serverErrors, onVerified, onRetake, onNext, onBack }) {
  // State and actions of the live check.
  const live = useLiveSelfie();
  const { videoRef, phase, prompt, hint, progress, faceVisible, errorMessage, start, takePhoto, reset } = live;

  // Hand an accepted photo over to the signup flow exactly once.
  const reportedRef = useRef(null);
  useEffect(() => {
    if (phase === "verified" && live.photo && reportedRef.current !== live.photo) {
      reportedRef.current = live.photo;
      onVerified(live.photo.file, live.photo.token);
    }
  }, [phase, live.photo, onVerified]);

  // The phase that decides what the screen shows: an accepted photo of the flow always counts as verified,
  // and the moment between the acceptance and the hand-over still shows the checking line.
  const view = photo ? "verified" : phase === "verified" ? "verifying" : phase;
  // Messages the backend returned for the photo or its token; they are only shown while no new check is running.
  const serverMessage = [serverErrors.fields.photo, serverErrors.fields.liveness_token].flat().filter(Boolean).join(" ");
  const showServerMessage = view === "idle" || view === "failed";
  // The camera is on while the check runs and while the photo can be taken.
  const cameraVisible = view === "checking" || view === "ready";

  // Forget the accepted photo and return to the start state.
  const handleRetake = () => {
    reset();
    onRetake();
  };

  // Render the frame, the guide, the controls and the messages.
  return (
    <div>
      <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">{selfieStep.title}</h2>
      <p className="mt-0.5 text-xs text-muted">{selfieStep.description}</p>

      {/* Frame that shows the live camera, a waiting indicator or the accepted photo. */}
      <div className="relative mx-auto mt-3 aspect-[3/4] w-full max-w-xs overflow-hidden rounded-2xl bg-charcoal">
        {/* The video element is always mounted so the camera can attach to it; it is mirrored like a mirror selfie. */}
        <video
          ref={videoRef}
          muted
          playsInline
          aria-label={selfieStep.previewLabel}
          className={`size-full -scale-x-100 object-cover ${cameraVisible ? "" : "hidden"}`}
        />
        {view === "verified" && photo && <img src={photo.previewUrl} alt={selfieStep.previewAlt} className="size-full object-cover" />}
        {/* Empty state shown before the camera is opened, while it opens and while the photo is checked. */}
        {!cameraVisible && view !== "verified" && (
          <div className="absolute inset-0 grid place-items-center text-white/60">
            {view === "starting" || view === "verifying" ? <Spinner className="size-6" /> : <MdPhotoCamera aria-hidden="true" className="size-12" />}
          </div>
        )}
      </div>

      {/* Prompt, progress dots and hint of the live check. */}
      {cameraVisible && <LivenessGuide prompt={prompt} hint={hint} progress={progress} faceVisible={faceVisible} />}

      <div className="mt-3 flex flex-col gap-2">
        {/* Controls change with the phase: start or repeat the check, take the photo, or retake and continue. */}
        {(view === "idle" || view === "failed" || view === "starting") && (
          <Button
            type="button"
            size="sm"
            disabled={view === "starting"}
            onClick={start}
            icon={view === "starting" ? <Spinner className="size-3.5" /> : view === "failed" ? <MdRefresh aria-hidden="true" /> : <MdPhotoCamera aria-hidden="true" />}
          >
            {view === "failed" ? selfieStep.retryLabel : selfieStep.startLabel}
          </Button>
        )}
        {view === "ready" && (
          <Button type="button" size="sm" onClick={takePhoto} icon={<MdPhotoCamera aria-hidden="true" />}>
            {selfieStep.captureLabel}
          </Button>
        )}
        {view === "verifying" && (
          <p role="status" className="flex items-center justify-center gap-1.5 text-xs font-semibold text-charcoal">
            <Spinner className="size-3.5" />
            {selfieStep.verifyingLine}
          </p>
        )}
        {view === "verified" && (
          <>
            <Button type="button" size="sm" variant="soft" onClick={handleRetake} icon={<MdRefresh aria-hidden="true" />}>
              {selfieStep.retakeLabel}
            </Button>
            <Button type="button" size="sm" onClick={onNext} icon={<MdArrowForward aria-hidden="true" />}>
              {selfieStep.continueLabel}
            </Button>
          </>
        )}
        <Button type="button" size="sm" variant="dark" disabled={view === "verifying"} onClick={onBack} icon={<MdArrowBack aria-hidden="true" />}>
          {selfieStep.backLabel}
        </Button>
        <FormAlert status="error" message={errorMessage || (showServerMessage ? serverMessage : "")} />
      </div>
    </div>
  );
}
