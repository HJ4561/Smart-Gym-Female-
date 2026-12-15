// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminShopCategoriesText } from '../../data/admin/shopCategories';
import { adminSharedText } from '../../data/admin/adminShared';
import { CATEGORY_FIELD_KEYS, buildCategoryDraft, parseCategoryDraft } from '../../utils/buildShopCategoryModel';

// Form panel that adds a category or edits one; the display order is only part of the edit form.
export default function CategoryForm({ mode, category, busy, error, fieldErrors, onSubmit, onCancel, approvalNotes }) {
  // Read the texts of the form.
  const { form: text } = adminShopCategoriesText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // Text draft of the fields and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildCategoryDraft(category));
  const [localErrors, setLocalErrors] = useState({});
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[CATEGORY_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  // Check the draft and hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseCategoryDraft(draft, { mode });
    if (result.error) {
      setLocalErrors(result.error);
      return;
    }
    setLocalErrors({});
    onSubmit(result.values);
  };

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} description={isEdit ? approvalNotes?.edit : approvalNotes?.add} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2">
        <AdminField id="category-name" rule={{ kind: 'title', maxLength: text.limits.name }} label={text.fields.name} required error={errorOf('name')}>
          <input type="text" value={draft.name} onChange={change('name')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="category-icon" rule={{ kind: 'text', maxLength: text.limits.icon }} label={text.fields.icon} hint={text.iconHint} error={errorOf('icon')}>
          <input type="text" value={draft.icon} onChange={change('icon')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="category-description" rule={{ kind: 'multiline', maxLength: text.limits.description }} label={text.fields.description} error={errorOf('description')} className="sm:col-span-2">
          <textarea rows={2} value={draft.description} onChange={change('description')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        {isEdit && (
          <AdminField id="category-order" rule={{ kind: 'integer', maxLength: 4 }} label={text.fields.displayOrder} required error={errorOf('displayOrder')}>
            <input type="text" inputMode="numeric" value={draft.displayOrder} onChange={change('displayOrder')} disabled={busy} className={adminControlClass} />
          </AdminField>
        )}
        <div className="flex items-center gap-2 sm:col-span-2">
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
