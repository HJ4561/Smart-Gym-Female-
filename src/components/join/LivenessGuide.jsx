// Import the helpers and the content.
import { LIVENESS_MOVES } from "../../utils/buildLivenessModel";
import { cn } from "../../utils/cn";
import { liveSelfieText } from "../../data/join";

// Guidance placed directly under the camera frame during the live check: the current prompt, one dot per move and a hint line.
// "progress" is the number of finished moves; the dots before it are filled.
export default function LivenessGuide({ prompt, hint, progress, faceVisible }) {
  // The hint of the backend wins; when no face is visible and there is no hint, a fixed sentence explains what to do.
  const hintText = hint || (faceVisible ? "" : liveSelfieText.noFaceHint);

  // Render the prompt in a polite live region so assistive technology announces every change.
  return (
    <div className="mx-auto mt-3 flex w-full max-w-xs flex-col items-center gap-2 text-center">
      <p aria-live="polite" className="text-sm font-semibold text-charcoal">
        {prompt}
      </p>
      {/* One dot per move: filled gold for a finished move, outlined for the others. */}
      <ol aria-label={liveSelfieText.progressAriaLabel} className="flex w-full items-start justify-between gap-1">
        {LIVENESS_MOVES.map((move, index) => {
          const done = index < progress;
          return (
            <li key={move} aria-current={index === progress ? "step" : undefined} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span
                aria-hidden="true"
                className={cn("size-3 rounded-full border-2 transition-colors", done ? "border-gold bg-gold" : "border-charcoal/25 bg-transparent")}
              />
              <span className={cn("text-[10px] font-semibold", done ? "text-charcoal" : "text-muted")}>{liveSelfieText.progressLabels[index]}</span>
            </li>
          );
        })}
      </ol>
      {/* Hint line; it keeps its height so the layout does not jump when a hint appears. */}
      <p aria-live="polite" className="min-h-4 text-[11px] text-muted">
        {hintText}
      </p>
    </div>
  );
}
