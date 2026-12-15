// Import the helper that resolves an image key to its built asset URL.
import { getImage } from '../../utils/getImage';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Render an optimised image, or a branded gradient placeholder while the file is still missing.
export default function SmartImage({
  // Path relative to src/assets/images, for example "hero/home-hero.webp".
  src,
  // Descriptive alternative text for accessibility.
  alt,
  // Extra classes controlling size, radius and object fit.
  className,
  // Intrinsic width hint that prevents layout shift.
  width,
  // Intrinsic height hint that prevents layout shift.
  height,
  // Set to "eager" for above-the-fold images such as the hero.
  loading = 'lazy',
  // Browser fetch priority hint, use "high" for the main hero image only.
  fetchPriority,
}) {
  // Absolute addresses (for example images served by the backend) are used as they are; everything else is resolved from the image registry.
  const url = /^https?:\/\//.test(src ?? '') ? src : getImage(src);

  // When the file does not exist yet, show a neutral placeholder that keeps the layout intact.
  if (!url) {
    return <div role="img" aria-label={alt} className={cn('img-placeholder size-full', className)} />;
  }

  // Render the real image with lazy loading and async decoding for better performance.
  return (
    <img
      src={url}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      className={cn('size-full object-cover', className)}
    />
  );
}
