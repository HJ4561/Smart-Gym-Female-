// Import React helpers.
import { useRef, useState } from 'react';
// Import the API calls, the model helpers and the shared mutation hook.
import { createCollectionItem, resetCollectionItemImage, updateCollectionItem, uploadCollectionItemImage } from '../api/adminWebsiteLists.api';
import { buildCollectionItem, buildItemBody } from '../utils/buildWebsiteListModel';
import { useAdminMutation } from './useAdminMutation';

// Own the add and edit form of one website collection: the open form, the saving of the item, the upload of its photo and the return to the original photo.
// The screens that use it decide what happens around the form through the callbacks:
// "storeRaw" receives every raw item the backend answers with, "onSaved" runs after a complete save, "onPhotoReset" after the original photo came back
// and "onUploadFailed" when the item was saved but its photo could not be uploaded.
export function useCollectionItemForm({ name, schema, storeRaw, onSaved, onPhotoReset, onUploadFailed }) {
  // Open form ({ key, mode, item }); the key makes every opening a new form.
  const [form, setForm] = useState(null);
  const formKeyRef = useRef(0);
  // One mutation for the item and one for the photo, so the two never block each other.
  const formMutation = useAdminMutation();
  const photoMutation = useAdminMutation();

  // Open the form for a new item or for an existing one; an open form is replaced.
  const openForm = (mode, item = null) => {
    formMutation.reset();
    photoMutation.reset();
    formKeyRef.current += 1;
    setForm({ key: formKeyRef.current, mode, item });
  };

  // Close the form and forget any refusal.
  const closeForm = () => {
    formMutation.reset();
    photoMutation.reset();
    setForm(null);
  };

  // Save the form: create the item or send only the changed fields, then upload the chosen photo.
  // After a save the form switches to the saved item, so a failed upload never creates the item twice.
  const submitForm = async ({ values, file }) => {
    if (!form || !schema) return;
    const existing = form.item;
    let saved = existing;
    const body = buildItemBody(schema, existing, values, existing ? 'edit' : 'create');
    if (!existing || Object.keys(body).length > 0) {
      const result = await formMutation.run(() => (existing ? updateCollectionItem({ name, id: existing.id, changes: body }) : createCollectionItem({ name, data: body.data, isActive: body.is_active, slug: body.slug })));
      if (!result.ok) return;
      saved = buildCollectionItem(result.value, schema) ?? existing;
      storeRaw(result.value, { append: true });
      setForm((state) => (state ? { ...state, mode: 'edit', item: saved } : state));
    } else if (!file) {
      closeForm();
      return;
    }
    if (file && saved) {
      const upload = await photoMutation.run(() => uploadCollectionItemImage({ name, id: saved.id, file }));
      if (!upload.ok) {
        onUploadFailed?.();
        return;
      }
      storeRaw(upload.value);
      saved = buildCollectionItem(upload.value, schema) ?? saved;
    }
    setForm(null);
    onSaved({ saved, existing });
  };

  // Put the original photo of the item of the open form back.
  const resetPhoto = async () => {
    const item = form?.item;
    if (!item) return;
    const result = await photoMutation.run(() => resetCollectionItemImage({ name, id: item.id }));
    if (!result.ok) return;
    storeRaw(result.value);
    const updated = buildCollectionItem(result.value, schema) ?? { ...item, hasUploadedImage: false };
    setForm((state) => (state ? { ...state, item: updated } : state));
    onPhotoReset(updated);
  };

  return {
    form,
    openForm,
    closeForm,
    submitForm,
    resetPhoto,
    busy: formMutation.busy || photoMutation.busy,
    error: formMutation.error,
    fieldErrors: formMutation.fieldErrors,
    photoError: photoMutation.error || Object.values(photoMutation.fieldErrors).filter(Boolean).join(' '),
  };
}
