// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import ListItemImageField from './ListItemImageField';
// Import texts and helpers.
import { adminWebsiteListsText } from '../../data/admin/websiteLists';
import { adminSharedText } from '../../data/admin/adminShared';
import { createItemDraft, getFieldKind, getFieldRule, parseItemDraft } from '../../utils/buildWebsiteListModel';
import { validateImageFile } from '../../utils/buildImageForm';
import { formatSessionMoment } from '../../utils/formatSessionMoment';

// Tell whether a field is edited in a tall text area: a long maximum or a name that stands for long text.
function isLongField(field, { longFieldNames, longFieldMinLength }) {
  return field.maxLength > longFieldMinLength || longFieldNames.includes(field.name);
}

// Form panel that adds an item or edits one; its fields come from the schema of the open collection and the checks run before any request is sent.
// The optional "titles" ({ add, edit }) lets a screen name the dialog after what it manages; the fields and the checks are the same everywhere.
export default function ListItemForm({ schema, mode, item, busy, error, fieldErrors, photoError, titles, onSubmit, onCancel, onResetPhoto }) {
  // Read the texts of the form.
  const { form: text } = adminWebsiteListsText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // Text draft of the fields, the chosen photo and the messages of the local checks.
  const [draft, setDraft] = useState(() => createItemDraft(schema, item));
  const [file, setFile] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[field] || '';
  // Update one field of the draft.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, values: { ...current.values, [field]: event.target.value } }));
  };

  // Check the draft and the photo; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseItemDraft(schema, draft);
    const photoProblem = schema.hasImage ? validateImageFile(file) : '';
    if (Object.keys(result.errors).length > 0 || photoProblem) {
      setLocalErrors({ ...result.errors, ...(photoProblem ? { photo: photoProblem } : {}) });
      return;
    }
    setLocalErrors({});
    onSubmit({ values: result.values, file });
  };
  // Remember the chosen photo and check it at once, so the message shows before saving.
  const handleFile = (chosen) => {
    setFile(chosen);
    setLocalErrors((current) => ({ ...current, photo: validateImageFile(chosen) }));
  };

  // Render one control of a schema field: a select for choices, a calendar for dates, a digit-only input for whole numbers, a text area for long text, otherwise an input.
  const renderControl = (field) => {
    const value = draft.values[field.name] ?? '';
    const kind = getFieldKind(field);
    const common = { value, onChange: change(field.name), disabled: busy, maxLength: field.maxLength > 0 ? field.maxLength : undefined };
    if (kind === 'choice') {
      return (
        <select value={value} onChange={change(field.name)} disabled={busy} className={adminControlClass}>
          <option value="">{text.choosePlaceholder}</option>
          {field.choices.map((choice) => (
            <option key={choice.value} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
      );
    }
    if (kind === 'date') return <input type="date" value={value} onChange={change(field.name)} disabled={busy} className={adminControlClass} />;
    if (kind === 'integer') return <input type="text" value={value} onChange={change(field.name)} disabled={busy} className={adminControlClass} />;
    if (isLongField(field, text)) return <textarea rows={4} {...common} className={adminTextareaClass} />;
    return <input type="text" {...common} className={adminControlClass} />;
  };

  // Input rule of a field: the rule of its kind for choices, dates and numbers, the web address rule for the slug and a text rule with the length of the schema otherwise.
  const ruleOf = (field) => {
    const kind = getFieldKind(field);
    if (kind === 'choice') return { kind: 'choice' };
    if (kind === 'date' || kind === 'integer') return getFieldRule(field);
    if (field.name === 'slug') return { kind: 'slug' };
    return isLongField(field, text) ? { kind: 'multiline', maxLength: field.maxLength > 0 ? field.maxLength : 2000 } : { kind: 'text', maxLength: field.maxLength > 0 ? field.maxLength : 200 };
  };

  // Line under the title of an edited item with the moment of its last change.
  const changedAt = isEdit ? formatSessionMoment(item?.updatedAt) : '';

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? (titles?.edit ?? text.editTitle) : (titles?.add ?? text.addTitle)} description={changedAt ? text.lastChanged(changedAt, item.updatedBy) : undefined} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {schema.fields.map((field) => (
          <AdminField key={field.name} id={`list-field-${field.name}`} rule={ruleOf(field)} label={field.label} required={field.required} hint={getFieldKind(field) === 'text' && field.maxLength > 0 ? text.lengthHint((draft.values[field.name] ?? '').length, field.maxLength) : undefined} error={errorOf(field.name)} className={isLongField(field, text) ? 'sm:col-span-2 lg:col-span-3' : undefined}>
            {renderControl(field)}
          </AdminField>
        ))}
        {schema.hasSlug && (
          <AdminField id="list-slug" rule={{ kind: 'slug' }} label={text.slugLabel} hint={text.slugHint} error={errorOf('slug')}>
            <input type="text" value={draft.slug} onChange={(event) => setDraft((current) => ({ ...current, slug: event.target.value }))} disabled={busy} className={adminControlClass} />
          </AdminField>
        )}
        {schema.hasImage && <ListItemImageField id="list-photo" item={item} file={file} error={errorOf('photo') || photoError} disabled={busy} busy={busy} resetError={photoError} onChange={handleFile} onResetPhoto={onResetPhoto} />}
        <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-3">
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={draft.active} onChange={(event) => setDraft((current) => ({ ...current, active: event.target.checked }))} disabled={busy} className="size-4 accent-gold" />
            {text.visibleLabel}
          </label>
        </div>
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
