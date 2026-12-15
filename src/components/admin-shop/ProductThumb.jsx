// Import React state.
import { useState } from 'react';
// Import shared pieces.
import SmartImage from '../ui/SmartImage';
// Import texts.
import { adminShopProductsText } from '../../data/admin/shopProducts';

// Small square photo of a product; a plain icon tile stands in when there is no photo or when the photo address fails to load.
export default function ProductThumb({ product }) {
  // Read the fallback icon.
  const { imageFallbackIcon: FallbackIcon } = adminShopProductsText.table;
  // True once the browser could not load the photo.
  const [failed, setFailed] = useState(false);

  // Render the icon tile without a photo.
  if (!product.imageUrl || failed) {
    return (
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft/60 text-xl text-gold-dark">
        <FallbackIcon />
      </span>
    );
  }

  // Render the photo; the capture handler also sees the error of the image inside.
  return (
    <span onErrorCapture={() => setFailed(true)} className="block size-10 shrink-0 overflow-hidden rounded-xl bg-gold-soft/60">
      <SmartImage src={product.imageUrl} alt={product.name} width={40} height={40} className="size-full object-cover" />
    </span>
  );
}
