// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Modal from '../ui/Modal';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import ProductPhotoField from './ProductPhotoField';
// Import texts and helpers.
import { adminShopProductsText } from '../../data/admin/shopProducts';
import { adminSharedText } from '../../data/admin/adminShared';
import { PRODUCT_FIELD_KEYS, buildProductDraft, parseProductDraft } from '../../utils/buildShopProductModel';
import { validateImageFile } from '../../utils/buildImageForm';

// Form panel that adds a product or edits one; the checks run before any request is sent.
export default function ProductForm({ mode, product, categories, busy, error, fieldErrors, onSubmit, onCancel, onSuggestSku, approvalNotes }) {
  // Read the texts of the form.
  const { form: text } = adminShopProductsText;
  const { actions } = adminSharedText;
  const isEdit = mode === 'edit';
  // Text draft of the fields, the chosen photo and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildProductDraft(product));
  const [file, setFile] = useState(null);
  const [localErrors, setLocalErrors] = useState({});
  // Whether a code suggestion is on its way and the short notice of a failed suggestion.
  const [suggesting, setSuggesting] = useState(false);
  const [suggestError, setSuggestError] = useState('');
  // Message of a field: the local check first, then the message of the backend.
  const errorOf = (field) => localErrors[field] || fieldErrors[PRODUCT_FIELD_KEYS[field]] || '';
  // Update one field of the draft from an input event.
  const change = (field) => (event) => {
    // The message of an earlier check no longer applies once the field is edited.
    setLocalErrors((current) => ({ ...current, [field]: '' }));
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  // Ask for the next code of the chosen category and put it into the code field; a failure shows a short notice and keeps the typed code.
  const handleSuggest = async () => {
    setSuggestError('');
    setSuggesting(true);
    try {
      const sku = await onSuggestSku({ categoryId: draft.categoryId, productId: product?.id });
      if (sku) {
        setLocalErrors((current) => ({ ...current, sku: '' }));
        setDraft((current) => ({ ...current, sku }));
      } else {
        setSuggestError(text.suggestFailed);
      }
    } catch {
      setSuggestError(text.suggestFailed);
    } finally {
      setSuggesting(false);
    }
  };

  // Check the draft and the photo; hand the values over only when everything is valid.
  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parseProductDraft(draft, categories);
    const photoProblem = validateImageFile(file);
    if (result.error || photoProblem) {
      setLocalErrors({ ...(result.error ?? {}), ...(photoProblem ? { photo: photoProblem } : {}) });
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

  // Render the dialog with the fields and the buttons.
  return (
    <Modal title={isEdit ? text.editTitle : text.addTitle} description={isEdit ? approvalNotes?.edit : approvalNotes?.add} onClose={onCancel} locked={busy}>
      <FormAlert status={error ? 'error' : 'idle'} message={error} />
      <form onSubmit={handleSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        <AdminField id="product-name" rule={{ kind: 'title', maxLength: text.limits.name }} label={text.fields.name} required error={errorOf('name')}>
          <input type="text" value={draft.name} onChange={change('name')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <div className="relative flex min-w-0 flex-col">
          <AdminField id="product-sku" rule={{ kind: 'code', maxLength: text.limits.sku }} label={text.fields.sku} required hint={draft.categoryId ? undefined : text.suggestHint} error={errorOf('sku') || suggestError}>
            <input type="text" value={draft.sku} onChange={(event) => { setSuggestError(''); change('sku')(event); }} disabled={busy} className={adminControlClass} />
          </AdminField>
          <button type="button" onClick={handleSuggest} disabled={busy || suggesting || !draft.categoryId} className="absolute right-0 top-0 text-[10px] font-bold uppercase tracking-wider text-gold-dark underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:opacity-50">
            {text.suggestLabel}
          </button>
        </div>
        <AdminField id="product-category" rule="choice" label={text.fields.category} required error={errorOf('categoryId')}>
          <select value={draft.categoryId} onChange={change('categoryId')} disabled={busy} className={adminControlClass}>
            <option value="">{text.categoryPlaceholder}</option>
            {categories.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField id="product-price" rule={{ kind: 'money', maxLength: 9, max: text.limits.maxAmount }} label={text.fields.price} required error={errorOf('price')}>
          <input type="text" inputMode="decimal" value={draft.price} onChange={change('price')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="product-original-price" rule={{ kind: 'money', maxLength: 9, max: text.limits.maxAmount }} label={text.fields.originalPrice} hint={text.originalPriceHint} error={errorOf('originalPrice')}>
          <input type="text" inputMode="decimal" value={draft.originalPrice} onChange={change('originalPrice')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="product-price-note" rule={{ kind: 'title', maxLength: text.limits.priceNote }} label={text.fields.priceNote} hint={text.priceNoteHint} error={errorOf('priceNote')}>
          <input type="text" value={draft.priceNote} onChange={change('priceNote')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="product-stock" rule={{ kind: 'integer', maxLength: 6, max: text.limits.maxStock }} label={text.fields.stock} required error={errorOf('stock')}>
          <input type="text" inputMode="numeric" value={draft.stock} onChange={change('stock')} disabled={busy} className={adminControlClass} />
        </AdminField>
        <AdminField id="product-description" rule={{ kind: 'multiline', maxLength: text.limits.description }} label={text.fields.description} error={errorOf('description')} className="sm:col-span-2">
          <textarea rows={2} value={draft.description} onChange={change('description')} disabled={busy} className={adminTextareaClass} />
        </AdminField>
        <ProductPhotoField id="product-photo" currentProduct={product} file={file} error={errorOf('photo')} disabled={busy} onChange={handleFile} />
        <label className="flex items-center gap-2 text-xs font-semibold sm:col-span-2 lg:col-span-3">
          <input type="checkbox" checked={draft.active} onChange={(event) => setDraft((current) => ({ ...current, active: event.target.checked }))} disabled={busy} className="size-4 accent-gold" />
          {text.fields.active}
        </label>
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
