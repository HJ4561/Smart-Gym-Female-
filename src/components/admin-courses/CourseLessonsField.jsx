// Import shared pieces.
import Button from '../ui/Button';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminCoursesText } from '../../data/admin/adminCourses';
import { createLessonRow } from '../../utils/buildAdminCourseModel';
import { cn } from '../../utils/cn';

// Lesson editor of the course form: one block per lesson with its title, week, day, minutes and description, an add button and a remove button per lesson.
// With "withVideo" every block also shows a field for the video link of the lesson, and "withPdf" adds a field for its PDF link.
// With "reorderable" every block gets buttons that move the lesson up or down, and "showCount" puts the number of lessons in the legend.
export default function CourseLessonsField({ rows, rowErrors, error, disabled, withVideo = false, withPdf = false, reorderable = false, showCount = false, onChange }) {
  // Read the texts and the icons of the editor.
  const { lessons: text, form } = adminCoursesText;
  const { addIcon: AddIcon, moveUpIcon: UpIcon, moveDownIcon: DownIcon } = text;

  // Replace one field of one row.
  const changeRow = (index, field, value) => onChange(rows.map((row, position) => (position === index ? { ...row, [field]: value } : row)));
  // Remove one row, or add an empty one at the end.
  const removeRow = (index) => onChange(rows.filter((_, position) => position !== index));
  const addRow = () => onChange([...rows, createLessonRow()]);
  // Swap one row with its neighbour above (-1) or below (1); a move past either end changes nothing.
  const moveRow = (index, step) => {
    const target = index + step;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  // Render the legend, the rows and the add button.
  return (
    <fieldset className="flex flex-col gap-2 sm:col-span-2 lg:col-span-3">
      <legend className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gold-dark">{showCount ? text.countTitle(rows.length) : text.title}</legend>
      {rows.length === 0 && <p className="text-[11px] text-muted">{text.empty}</p>}
      {rows.map((row, index) => {
        const problems = rowErrors?.[index] ?? {};
        const id = `lesson-${row.key}`;
        return (
          <div key={row.key} role="group" aria-label={text.rowLabel(index)} className="grid gap-2 rounded-xl bg-alabaster/70 p-2.5 sm:grid-cols-6">
            <AdminField id={`${id}-title`} rule={{ kind: 'title', maxLength: form.limits.lessonTitle }} label={text.fields.title} required error={problems.title} className="sm:col-span-3">
              <input type="text" value={row.title} onChange={(event) => changeRow(index, 'title', event.target.value)} disabled={disabled} className={adminControlClass} />
            </AdminField>
            <AdminField id={`${id}-week`} rule={{ kind: 'integer', maxLength: 2, min: 1, max: form.limits.maxWeeks }} label={text.fields.weekNumber} required error={problems.weekNumber}>
              <input type="text" inputMode="numeric" value={row.weekNumber} onChange={(event) => changeRow(index, 'weekNumber', event.target.value)} disabled={disabled} className={adminControlClass} />
            </AdminField>
            <AdminField id={`${id}-day`} rule={{ kind: 'integer', maxLength: 1, min: 1, max: form.limits.maxDays }} label={text.fields.dayNumber} required error={problems.dayNumber}>
              <input type="text" inputMode="numeric" value={row.dayNumber} onChange={(event) => changeRow(index, 'dayNumber', event.target.value)} disabled={disabled} className={adminControlClass} />
            </AdminField>
            <AdminField id={`${id}-minutes`} rule={{ kind: 'integer', maxLength: 3, min: 1, max: form.limits.maxLessonMinutes }} label={text.fields.durationMinutes} required error={problems.durationMinutes}>
              <input type="text" inputMode="numeric" value={row.durationMinutes} onChange={(event) => changeRow(index, 'durationMinutes', event.target.value)} disabled={disabled} className={adminControlClass} />
            </AdminField>
            <AdminField id={`${id}-description`} rule={{ kind: 'multiline', maxLength: form.limits.lessonDescription }} label={text.fields.description} error={problems.description} className="sm:col-span-6">
              <textarea rows={2} value={row.description} onChange={(event) => changeRow(index, 'description', event.target.value)} disabled={disabled} className={adminTextareaClass} />
            </AdminField>
            {withVideo && (
              <AdminField id={`${id}-video`} rule="url" label={text.fields.videoUrl} error={problems.videoUrl} className={cn('sm:col-span-6', withPdf && 'sm:col-span-3')}>
                <input type="url" inputMode="url" autoComplete="off" value={row.videoUrl ?? ''} onChange={(event) => changeRow(index, 'videoUrl', event.target.value)} disabled={disabled} className={adminControlClass} />
              </AdminField>
            )}
            {withPdf && (
              <AdminField id={`${id}-pdf`} rule="url" label={text.fields.pdfUrl} error={problems.pdfUrl} className={cn('sm:col-span-6', withVideo && 'sm:col-span-3')}>
                <input type="url" inputMode="url" autoComplete="off" value={row.pdfUrl ?? ''} onChange={(event) => changeRow(index, 'pdfUrl', event.target.value)} disabled={disabled} className={adminControlClass} />
              </AdminField>
            )}
            <div className="flex flex-wrap items-center gap-1.5 sm:col-span-6">
              <Button type="button" variant="light" size="xs" disabled={disabled} onClick={() => removeRow(index)} aria-label={`${text.remove} ${index + 1}`}>
                {text.remove}
              </Button>
              {reorderable && (
                <>
                  <Button type="button" variant="soft" size="xs" className="w-7 px-0" disabled={disabled || index === 0} onClick={() => moveRow(index, -1)} aria-label={`${text.moveUp} ${index + 1}`}>
                    <UpIcon aria-hidden="true" className="size-4" />
                  </Button>
                  <Button type="button" variant="soft" size="xs" className="w-7 px-0" disabled={disabled || index === rows.length - 1} onClick={() => moveRow(index, 1)} aria-label={`${text.moveDown} ${index + 1}`}>
                    <DownIcon aria-hidden="true" className="size-4" />
                  </Button>
                </>
              )}
            </div>
          </div>
        );
      })}
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {error}
        </p>
      )}
      <div>
        <Button type="button" variant="soft" size="xs" disabled={disabled || rows.length >= form.limits.maxLessons} onClick={addRow} icon={<AddIcon aria-hidden="true" className="size-4" />}>
          {text.add}
        </Button>
      </div>
    </fieldset>
  );
}
