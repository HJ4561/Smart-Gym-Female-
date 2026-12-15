// Import clsx to build a class string from conditional values.
import { clsx } from 'clsx';
// Import twMerge to resolve conflicting Tailwind utility classes.
import { twMerge } from 'tailwind-merge';

// Combine conditional class names and merge conflicting Tailwind utilities into one string.
export function cn(...inputs) {
  // First flatten conditional inputs with clsx, then let twMerge keep the last conflicting class.
  return twMerge(clsx(inputs));
}
