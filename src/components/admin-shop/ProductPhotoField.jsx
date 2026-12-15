// Import React helpers.
import { useEffect, useMemo } from 'react';
// Import shared pieces.
import AdminField from '../admin-shared/AdminField';
import ProductThumb from './ProductThumb';
// Import texts.
import { adminShopProductsText } from '../../data/admin/shopProducts';

// Photo field of the product form: a small preview of the current or the chosen photo and a file chooser.
export default function ProductPhotoField({ id, currentProduct, file, error, disabled, onChange }) {
  // Read the texts of the field.
  const { fields, photoHint, photoAlt } = adminShopProductsText.form;

  // Address of the preview of the chosen file; browsers without the preview function simply show no preview.
  const previewUrl = useMemo(() => (file && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : ''), [file]);
  // Release the preview address when the file changes or the field closes.
  useEffect(() => () => previewUrl && typeof URL.revokeObjectURL === 'function' && URL.revokeObjectURL(previewUrl), [previewUrl]);

  // Render the preview next to the chooser.
  return (
    <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-3">
      {previewUrl ? <img src={previewUrl} alt={photoAlt} className="size-12 shrink-0 rounded-xl object-cover" /> : <ProductThumb product={currentProduct ?? { imageUrl: '', name: '' }} />}
      <AdminField id={id} label={fields.photo} hint={photoHint} error={error} className="flex-1">
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} onChange={(event) => onChange(event.target.files?.[0] ?? null)} className="w-full text-[11px] file:mr-2 file:rounded-full file:border-0 file:bg-gold-soft file:px-3 file:py-1.5 file:text-[11px] file:font-semibold" />
      </AdminField>
    </div>
  );
}
