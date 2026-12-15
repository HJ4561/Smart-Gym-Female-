// Shared class names of the member top bar so the bar and its dropdown menus keep one look.

// Round white button of the top bar; it holds an icon, the bell or the badge.
export const topbarButtonClass =
  "relative grid size-8 place-items-center rounded-full bg-white text-base text-charcoal/80 shadow-card transition-colors hover:text-charcoal";

// Dropdown panel: full width under the bar on phones and a fixed width card aligned to the right edge of its button from the small breakpoint upwards.
export const topbarPanelClass =
  "absolute inset-x-3 top-full z-30 mt-1.5 overflow-hidden rounded-2xl bg-white shadow-card-hover ring-1 ring-charcoal/5 sm:inset-x-auto sm:right-0 sm:w-72";

// One row of a dropdown menu with an icon and a label.
export const topbarMenuItemClass =
  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-charcoal transition-colors hover:bg-alabaster focus-visible:bg-alabaster";
