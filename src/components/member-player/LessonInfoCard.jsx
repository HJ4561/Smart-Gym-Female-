// Import React state.
import { useState } from "react";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import the texts.
import { playerText } from "../../data/member/player";

// Card under the video: lesson pattern and number, title and the lesson actions; the coach has a card of its own.
// The last finished lesson also offers "Undo completion", which needs a second press; canUndo and onUndo come from the progress hook.
export default function LessonInfoCard({
  lesson,
  lessonNumber,
  completed,
  saving,
  saveError,
  notice = "",
  hasNext,
  canUndo = false,
  onComplete,
  onUndo,
  onNext,
}) {
  // Read the texts and icons of the card.
  const {
    numberPrefix,
    completeLabel,
    completedLabel,
    completeIcon: CompleteIcon,
    nextLabel,
    nextIcon: NextIcon,
    saving: savingLabel,
    undoLabel,
    undoConfirmLabel,
  } = playerText.lesson;
  // Identifier of the lesson whose undo waits for the second press.
  const [confirmingId, setConfirmingId] = useState(null);
  const confirming = confirmingId === lesson.id;
  // Pick the label of the completion button.
  const completeText = completed
    ? completedLabel
    : saving
      ? savingLabel
      : completeLabel;

  // Render the title block on the left and the actions on the right.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {lesson.pattern && (
                <StatusPill tone="neutral">{lesson.pattern}</StatusPill>
              )}
              <span className="text-[11px] text-muted">
                {numberPrefix} {String(lessonNumber).padStart(2, "0")}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold leading-tight sm:text-xl">
              {lesson.title}
            </h2>
          </div>
          {/* Lesson actions. */}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={onComplete}
              disabled={completed || saving}
              icon={<CompleteIcon aria-hidden="true" />}
            >
              {completeText}
            </Button>
            {completed && canUndo && (
              <Button
                type="button"
                variant={confirming ? "dark" : "light"}
                size="sm"
                disabled={saving}
                onClick={() => {
                  if (!confirming) {
                    setConfirmingId(lesson.id);
                    return;
                  }
                  setConfirmingId(null);
                  onUndo(lesson.id);
                }}
              >
                {confirming ? undoConfirmLabel : undoLabel}
              </Button>
            )}
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={onNext}
              disabled={!hasNext}
              icon={<NextIcon aria-hidden="true" />}
            >
              {nextLabel}
            </Button>
          </div>
        </div>
        {notice && (
          <p
            role="status"
            className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
          >
            {notice}
          </p>
        )}
        {saveError && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {saveError}
          </p>
        )}
      </PanelCard>
    </Reveal>
  );
}
