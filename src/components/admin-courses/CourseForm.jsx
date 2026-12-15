// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import CourseCoverField from './CourseCoverField';
import CourseLessonsField from './CourseLessonsField';
// Import texts and helpers.
import { adminCoursesText } from '../../data/admin/adminCourses';
import { adminSharedText } from '../../data/admin/adminShared';
import { COURSE_FIELD_KEYS, buildCourseDraft, parseCourseDraft } from '../../utils/buildAdminCourseModel';
import { validateImageFile } from '../../utils/buildImageForm';

// Form panel that adds a course or edits one; the checks run before any request is sent.
// "course" already carries its lessons when a course is edited.
export default function CourseForm({ mode, course, trainers, busy, error, fieldErrors, onSubmit, onCancel }) {
  // Read the texts of the form.
  const { form: text, levels, statusOptions: baseStatusOptions, reviewStatusOption } = adminCoursesText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // The review status is selectable only for a course that is currently in review.
  const statusOptions = course?.status === reviewStatusOption.value ? [...baseStatusOptions, reviewStatusOption] : baseStatusOptions;
  // Text draft of the fields, the chosen cover and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildCourseDraft(course));
  const [file, setFile] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[COURSE_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  // Trainers of the select; the trainer of the course is kept even when the list does not contain it.
  const options = [...trainers];
  if (course?.trainerId !== null && course?.trainerId !== undefined && !options.some((item) => String(item.id) === String(course.trainerId))) {
    options.push({ id: course.trainerId, fullName: course.trainerName || String(course.trainerId) });
  }

  // Check the draft and the cover; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseCourseDraft(draft, { trainers: options });
    const coverProblem = validateImageFile(file);
    if (result.error || coverProblem) {
      setLocalErrors({ ...(result.error ?? {}), ...(coverProblem ? { cover: coverProblem } : {}) });
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values, file });
  };
  // Remember the chosen cover and check it at once, so the message shows before saving.
  const handleFile = (chosen) => {
    setFile(chosen);
    setLocalErrors((current) => ({ ...current, cover: validateImageFile(chosen) }));
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="course-title" rule={{ kind: 'title', maxLength: text.limits.title }} label={text.fields.title} required error={errorOf('title')}>
          <input type="text" value={draft.title} onChange={change('title')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="course-subtitle" rule={{ kind: 'title', maxLength: text.limits.subtitle }} label={text.fields.subtitle} error={errorOf('subtitle')} className="lg:col-span-2">
          <input type="text" value={draft.subtitle} onChange={change('subtitle')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="course-description" rule={{ kind: 'multiline', maxLength: text.limits.description }} label={text.fields.description} error={errorOf('description')} className="sm:col-span-2 lg:col-span-3">
          <textarea rows={3} value={draft.description} onChange={change('description')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <AdminField id="course-category" rule={{ kind: 'title', maxLength: text.limits.category }} label={text.fields.category} error={errorOf('category')}>
          <input type="text" value={draft.category} onChange={change('category')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="course-trainer" rule="choice" label={text.fields.trainer} required error={errorOf('trainerId')}>
          <select value={draft.trainerId} onChange={change('trainerId')} disabled={busy} className={adminControlClass}>
            <option value="">{text.trainerPlaceholder}</option>
            {options.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.fullName}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="course-level" rule="choice" label={text.fields.level} required error={errorOf('level')}>
          <select value={draft.level} onChange={change('level')} disabled={busy} className={adminControlClass}>
            {levels.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="course-price" rule={{ kind: 'money', maxLength: 9, max: text.limits.maxPrice }} label={text.fields.price} required hint={text.priceHint} error={errorOf('price')}>
          <input type="text" inputMode="decimal" value={draft.price} onChange={change('price')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="course-status" rule="choice" label={text.fields.status} required error={errorOf('status')}>
          <select value={draft.status} onChange={change('status')} disabled={busy} className={adminControlClass}>
            {statusOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="course-weeks" rule={{ kind: 'integer', maxLength: 2, min: 1, max: text.limits.maxWeeks }} label={text.fields.durationWeeks} error={errorOf('durationWeeks')}>
          <input type="text" inputMode="numeric" value={draft.durationWeeks} onChange={change('durationWeeks')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="course-days" rule={{ kind: 'integer', maxLength: 1, min: 1, max: text.limits.maxDays }} label={text.fields.daysPerWeek} error={errorOf('daysPerWeek')}>
          <input type="text" inputMode="numeric" value={draft.daysPerWeek} onChange={change('daysPerWeek')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <CourseCoverField id="course-cover" course={course} file={file} error={errorOf('cover')} disabled={busy} onChange={handleFile} />
        <CourseLessonsField rows={draft.lessons} rowErrors={localErrors.lessonRows} error={errorOf('lessons')} disabled={busy} onChange={(lessons) => setDraft((current) => ({ ...current, lessons }))} />
        {isEdit && (
          <label className="flex items-center gap-2 text-xs font-semibold sm:col-span-2 lg:col-span-3">
            <input type="checkbox" checked={draft.featured} onChange={(event) => setDraft((current) => ({ ...current, featured: event.target.checked }))} disabled={busy} className="size-4 accent-gold" />
            {text.fields.featured}
          </label>
        )}
        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? actions.saving : isEdit ? text.save : text.create}
          </Button>
          <Button type="button" variant="light" size="sm" disabled={busy} onClick={onCancel}>
            {actions.cancel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
