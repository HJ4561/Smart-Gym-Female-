// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import Drawer from '../ui/Drawer';
import FormAlert from '../ui/FormAlert';
import AdminTabs from '../admin-shared/AdminTabs';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { coachClassesText } from '../../data/coach/classes';
import { COACH_CLASS_POST_FIELD_KEYS, COACH_CLASS_POST_KINDS, buildCoachClassPostDraft, formatClassDay, parseCoachClassPostDraft } from '../../utils/buildCoachClassModel';

// Side panel that sends a message or a video to a class, for every week or for one date; the checks run before any request is sent.
// "target" holds the class name and the date ("" for every week); the submit button sits in the footer and belongs to the form by its id.
export default function CoachClassComposer({ target, busy, error, fieldErrors, onSubmit, onCancel }) {
  // Read the texts of the panel.
  const { composer } = coachClassesText;
  const [draft, setDraft] = useState(() => buildCoachClassPostDraft('message'));
  const [localErrors, setLocalErrors] = useState({});
  const isVideo = draft.kind === 'video';
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[COACH_CLASS_POST_FIELD_KEYS[field]] || '';

  // Switch between the message and the video form; the text typed in the title stays.
  const changeKind = (kind) => {
    setLocalErrors({});
    setDraft((current) => ({ ...buildCoachClassPostDraft(kind), title: current.title }));
  };
  // Update one text field from an input event.
  const change = (field) => (event) => {
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Remember the chosen thumbnail; the same file chosen again is accepted because the input is cleared.
  const changeImage = (event) => {
    const file = event.target.files?.[0] ?? null;
    setLocalErrors((current) => ({ ...current, image: '' }));
    setDraft((current) => ({ ...current, image: file }));
  };

  // Check the draft; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseCoachClassPostDraft(draft, composer.messages);
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values });
  };

  // Render the title, the tabs, the form and the footer buttons.
  return (
    <Drawer
      title={composer.title}
      description={composer.description(target.className, target.date ? formatClassDay(target.date) : '')}
      onClose={onCancel}
      locked={busy}
      footer={(close) => (
        <>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={close}>
            {composer.cancel}
          </Button>
          <Button type="submit" form="coach-class-post-form" size="sm" disabled={busy}>
            {busy ? composer.sending : isVideo ? composer.sendVideo : composer.sendMessage}
          </Button>
        </>
      )}
    >
      <AdminTabs tabs={COACH_CLASS_POST_KINDS.map((kind) => ({ id: kind, label: composer.kindLabels[kind] }))} active={draft.kind} onChange={changeKind} label={composer.tabsLabel} />
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form id="coach-class-post-form" onSubmit={handleSubmit} noValidate aria-label={composer.kindLabels[draft.kind]} role="tabpanel" className="flex flex-col gap-2.5">
        <AdminField id="coach-class-post-title" label={composer.fields.title} required error={errorOf('title')}>
          <input type="text" value={draft.title} onChange={change('title')} disabled={busy} autoComplete="off" className={adminControlClass} />
        </AdminField>
        {isVideo ? (
          <>
            <AdminField id="coach-class-post-url" rule="url" label={composer.fields.videoUrl} hint={composer.hints.video} required error={errorOf('videoUrl')}>
              <input type="url" inputMode="url" autoComplete="off" value={draft.videoUrl} onChange={change('videoUrl')} disabled={busy} className={adminControlClass} />
            </AdminField>
            <AdminField id="coach-class-post-image" label={composer.fields.thumbnail} hint={composer.hints.thumbnail} error={errorOf('image')}>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={changeImage} disabled={busy} className="block w-full text-[11px] text-muted file:mr-2 file:h-8 file:cursor-pointer file:rounded-md file:border-0 file:bg-gold-soft file:px-3 file:text-xs file:font-bold file:text-charcoal" />
            </AdminField>
            <AdminField id="coach-class-post-note" label={composer.fields.note} error={errorOf('body')}>
              <textarea rows={3} value={draft.body} onChange={change('body')} disabled={busy} className={adminTextareaClass} />
            </AdminField>
          </>
        ) : (
          <AdminField id="coach-class-post-body" label={composer.fields.message} required error={errorOf('body')}>
            <textarea rows={5} value={draft.body} onChange={change('body')} disabled={busy} className={adminTextareaClass} />
          </AdminField>
        )}
      </form>
    </Drawer>
  );
}
