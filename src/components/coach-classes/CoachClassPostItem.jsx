// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import ConfirmStep from '../admin-shared/ConfirmStep';
// Import texts and helpers.
import { coachClassesText } from '../../data/coach/classes';
import { formatSessionMoment } from '../../utils/formatSessionMoment';

// One message or video that the coach sent to a class: kind, title, text, link, status and the date it was sent, with a two-step remove.
// "remove" holds the open remove question ("step"), and the handlers that ask, confirm and cancel it.
export default function CoachClassPostItem({ classId, post, remove }) {
  // Read the texts and the icons of a post.
  const { post: text } = coachClassesText;
  const KindIcon = text.kindIcons[post.kind];
  const RemoveIcon = text.removeIcon;
  const status = post.approvalStatus;
  const step = remove.step && remove.step.classId === classId && remove.step.postId === post.id ? remove.step : null;
  const sent = formatSessionMoment(post.createdAt);

  // Render the summary, the optional text and link, and the remove question when it is open.
  return (
    <li className="flex flex-col gap-1.5 rounded-lg bg-white p-2 text-[11px] shadow-card">
      <div className="flex items-start gap-2">
        <KindIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-dark" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 font-extrabold">
            <span className="break-words">{post.title}</span>
            {post.kind === 'video' && <StatusPill tone={text.statusTones[status] ?? 'neutral'}>{text.statusLabels[status] ?? status}</StatusPill>}
          </p>
          {post.body && <p className="mt-0.5 whitespace-pre-line break-words text-muted">{post.body}</p>}
          {post.videoUrl && (
            <a href={post.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-block break-all font-semibold text-gold-dark underline-offset-2 hover:underline">
              {text.watchLabel}
            </a>
          )}
          {sent && <p className="mt-0.5 text-[10px] text-muted">{[text.kindLabels[post.kind], sent].join(' · ')}</p>}
        </div>
        <button
          type="button"
          onClick={() => remove.ask(classId, post)}
          aria-label={text.removeAriaLabel(post.title)}
          title={text.removeLabel}
          className="grid size-6 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-red-50 hover:text-red-700"
        >
          <RemoveIcon aria-hidden="true" className="size-4" />
        </button>
      </div>
      {step && <ConfirmStep question={text.removeQuestion} confirmLabel={text.removeConfirm} busy={step.busy} error={step.error} onConfirm={remove.confirm} onCancel={remove.cancel} />}
    </li>
  );
}
