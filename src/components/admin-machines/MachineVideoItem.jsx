// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import Button from '../ui/Button';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts and helpers.
import { adminMachinesText } from '../../data/admin/machines';
import { formatAdminPrice } from '../../utils/buildAdminClassModel';
import { cn } from '../../utils/cn';

// Shared look of the small buttons of a video.
const actionClass = 'rounded-full bg-white px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// One video of a machine: level, title, coach, length, price, purchases and revenue, with the edit, hide or show and delete actions.
// "deleteStep" is the open delete question of this video, or null.
export default function MachineVideoItem({ video, rowBusy, deleteStep, onEdit, onToggle, onDelete, onConfirmDelete, onCancelDelete }) {
  // Read the texts of the video.
  const { editLabel, hideLabel, showLabel, deleteLabel, deleteQuestion, deleteConfirm, meta, free, hiddenLabel, gymOwner } = adminMachinesText.videos;
  const toggleLabel = video.active ? hideLabel : showLabel;

  // Render the summary line, the actions and the delete question when it is open.
  return (
    <li className={cn('flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[11px]', !video.active && 'opacity-80')}>
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
            <span className="break-words">{video.title}</span>
            <StatusPill tone="neutral" className="normal-case tracking-normal">
              {video.tierLabel}
            </StatusPill>
            {!video.active && <StatusPill tone="muted">{hiddenLabel}</StatusPill>}
          </p>
          <p className="text-muted">{video.coachName || gymOwner}</p>
          <p className="text-muted">{meta(video.minutes, video.purchases, formatAdminPrice(video.revenue))}</p>
        </div>
        <p className="text-xs font-extrabold">{video.price > 0 ? formatAdminPrice(video.price) : free}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => onEdit(video)} aria-label={`${editLabel} ${video.title}`} className={actionClass}>
          {editLabel}
        </button>
        <button type="button" disabled={rowBusy} onClick={() => onToggle(video)} aria-label={`${toggleLabel} ${video.title}`} className={actionClass}>
          {toggleLabel}
        </button>
        <button type="button" onClick={() => onDelete(video)} aria-label={`${deleteLabel} ${video.title}`} className={actionClass}>
          {deleteLabel}
        </button>
      </div>
      {deleteStep && (
        <ConfirmStep question={deleteQuestion} confirmLabel={deleteConfirm} busy={deleteStep.busy} error={deleteStep.error} onConfirm={onConfirmDelete} onCancel={onCancelDelete}>
          {deleteStep.error && video.active && (
            <Button type="button" variant="soft" size="sm" disabled={rowBusy} onClick={() => onToggle(video)}>
              {hideLabel}
            </Button>
          )}
        </ConfirmStep>
      )}
    </li>
  );
}
