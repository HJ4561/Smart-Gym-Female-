// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import CourseCoverField from '../admin-courses/CourseCoverField';
import CourseLessonsField from '../admin-courses/CourseLessonsField';
// Import texts and helpers.
import { adminCoursesText } from '../../data/admin/adminCourses';
import { coachCoursesText } from '../../data/coach/courses';
import { COACH_COURSE_FIELD_KEYS, COACH_COURSE_LEVELS, buildCoachCourseDraft, buildCoachCourseChanges, parseCoachCourseDraft } from '../../utils/buildCoachCourseModel';
import { canPublish } from '../../utils/buildAdminCourseModel';
import { validateImageFile } from '../../utils/buildImageForm';

// Form of the course editor in a dialog: it creates a draft or edits one, and it can send the saved course for review; the checks run before any request is sent.
// "course" carries its lessons when a draft is edited; "categories" fills the category select; "coverError" is the refusal of the cover upload.
// "onSubmit" receives { values, file, submit } where "submit" tells that the course must be sent for review after it is saved.
export default function CoachCourseForm({ mode, course, categories, busy, error, fieldErrors, coverError, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { form: text } = coachCoursesText;
  const { form: adminForm } = adminCoursesText;
  const isEdit = mode === 'edit';
  // Text draft of the fields, the chosen cover, the messages of the local checks and whether the last press asked for a send.
  const [draft, setDraft] = useState(() => buildCoachCourseDraft(course));
  const [file, setFile] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  const [sendRequested, setSendRequested] = useState(false);
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[COACH_COURSE_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };
  // Replace the lessons of the draft; the messages of the rows are dropped when rows were added, removed or moved, because they belong to row positions.
  const changeLessons = (lessons) => {
    const sameRows = lessons.length === draft.lessons.length && lessons.every((row, index) => row.key === draft.lessons[index].key);
    if (!sameRows) setLocalErrors((current) => ({ ...current, lessonRows: undefined }));
    setDraft((current) => ({ ...current, lessons }));
  };

  // Options of the category select; the category of the edited course is kept even when the list does not contain it.
  const options = [...categories];
  if (course?.category && !options.includes(course.category)) options.push(course.category);

  // Check the draft and the cover; hand the values over only when everything is valid. "submit" asks for a send for review after the save.
  const save = (submit) => {
    setSendRequested(submit);
    const result = parseCoachCourseDraft(draft, { categories: options });
    const coverProblem = validateImageFile(file);
    if (result.error || coverProblem) {
      setLocalErrors({ ...(result.error ?? {}), ...(coverProblem ? { cover: coverProblem } : {}) });
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values, file, submit });
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    save(false);
  };
  // Remember the chosen cover and check it at once, so the message shows before saving.
  const handleFile = (chosen) => {
    setFile(chosen);
    setLocalErrors((current) => ({ ...current, cover: validateImageFile(chosen) }));
  };

  // An edit can only be saved when a field, a lesson or the cover changed.
  const parsed = isEdit ? parseCoachCourseDraft(draft, { categories: options }) : null;
  const unchanged = isEdit && !file && parsed?.values && Object.keys(buildCoachCourseChanges(parsed.values, course)).length === 0;
  // A course can only be sent for review with a description and at least one lesson.
  const canSend = canPublish({ description: draft.description, lessons: draft.lessons });

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} description={text.intro} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <FormAlert status={coverError ? 'error' : 'idle'} message={coverError} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="coach-course-title" rule={{ kind: 'title', maxLength: adminForm.limits.title }} label={text.fields.title} required error={errorOf('title')}>
          <input type="text" value={draft.title} onChange={change('title')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-course-subtitle" rule={{ kind: 'title', maxLength: adminForm.limits.subtitle }} label={text.fields.subtitle} error={errorOf('subtitle')} className="lg:col-span-2">
          <input type="text" value={draft.subtitle} onChange={change('subtitle')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-course-description" rule={{ kind: 'multiline', maxLength: adminForm.limits.description }} label={text.fields.description} required error={errorOf('description')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.description} onChange={change('description')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <AdminField id="coach-course-category" rule="choice" label={text.fields.category} required error={errorOf('category')}>
          {options.length > 0 ? (
            <select value={draft.category} onChange={change('category')} disabled={busy} className={adminControlClass}>
              <option value="">{text.categoryPlaceholder}</option>
              {options.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          ) : (
            <input type="text" value={draft.category} onChange={change('category')} disabled={busy} className={adminControlClass} />
          )}
        </AdminField>
        <AdminField id="coach-course-level" rule="choice" label={text.fields.level} required error={errorOf('level')}>
          <select value={draft.level} onChange={change('level')} disabled={busy} className={adminControlClass}>
            {COACH_COURSE_LEVELS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="coach-course-weeks" rule={{ kind: 'integer', maxLength: 2, min: 1, max: adminForm.limits.maxWeeks }} label={text.fields.durationWeeks} error={errorOf('durationWeeks')}>
          <input type="text" inputMode="numeric" value={draft.durationWeeks} onChange={change('durationWeeks')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-course-price" rule={{ kind: 'money', maxLength: 9, max: adminForm.limits.maxPrice }} label={text.fields.price} required hint={text.priceHint} error={errorOf('price')}>
          <input type="text" inputMode="decimal" value={draft.price} onChange={change('price')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-course-days" rule={{ kind: 'integer', maxLength: 1, min: 1, max: adminForm.limits.maxDays }} label={text.fields.daysPerWeek} error={errorOf('daysPerWeek')}>
          <input type="text" inputMode="numeric" value={draft.daysPerWeek} onChange={change('daysPerWeek')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="coach-course-minutes" rule={{ kind: 'integer', maxLength: 3, min: 1, max: adminForm.limits.maxLessonMinutes }} label={text.fields.minutesPerSession} error={errorOf('minutesPerSession')}>
          <input type="text" inputMode="numeric" value={draft.minutesPerSession} onChange={change('minutesPerSession')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <CourseCoverField id="coach-course-cover" course={course ? { coverImageUrl: course.coverUrl, title: course.title } : null} file={file} error={errorOf('cover')} disabled={busy} onChange={handleFile} />
        <CourseLessonsField withVideo withPdf reorderable showCount rows={draft.lessons} rowErrors={localErrors.lessonRows} error={errorOf('lessons')} disabled={busy} onChange={changeLessons} />
        <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="sm" variant="soft" disabled={busy || unchanged}>
              {busy && !sendRequested ? text.saving : isEdit ? text.save : text.create}
            </Button>
            <Button type="button" size="sm" disabled={busy || !canSend} onClick={() => save(true)}>
              {busy && sendRequested ? text.sending : text.sendForReview}
            </Button>
            <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
              {text.cancel}
            </Button>
          </div>
          {!canSend && <p className="text-[11px] text-muted">{text.sendHint}</p>}
        </div>
      </form>
    </Modal>
  );
}
