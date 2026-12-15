// Import React helpers and the portal used to render above the whole page.
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MdClose } from 'react-icons/md';
// Import the class merging helper.
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// Duration of the closing animation in milliseconds; it matches the closing keyframes in the global stylesheet.
const CLOSE_DURATION_MS = 180;

// Selector of the elements that can take keyboard focus inside the drawer.
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Side panel that slides in from the right edge while the page behind it blurs.
// It closes with the cross button, a click on the backdrop or the Escape key; the locked prop blocks every way of closing while a request runs.
// The suspended prop hands the keyboard and the backdrop over to a dialog that is open on top of the drawer.
// The panelClassName prop changes the look of the panel itself, for example its width on wide screens; className changes the scrolling body.
// The footer is a node or a function that receives the closing request, so a footer button can close the drawer with its animation.
// The component unmounts only after its closing animation, so the parent can simply stop rendering it inside onClose.
export default function Drawer({ title, description, onClose, locked = false, suspended = false, footer, className, panelClassName, children }) {
  // Identifiers that link the drawer to its title and description for assistive technology.
  const titleId = useId();
  const descriptionId = useId();
  // The drawer plays its closing animation before it asks the parent to remove it.
  const [closing, setClosing] = useState(false);
  // References to the panel, to the element that had focus before the drawer opened and to the closing timer.
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);
  const timerRef = useRef(null);
  // Keep the latest close handler and the latest suspended flag without restarting the effects below.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const suspendedRef = useRef(suspended);
  suspendedRef.current = suspended;

  // Start the closing animation and hand over to the parent once it has finished.
  const requestClose = useCallback(() => {
    if (locked || timerRef.current) return;
    setClosing(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onCloseRef.current?.();
    }, CLOSE_DURATION_MS);
  }, [locked]);

  // Stop a pending closing timer when the drawer is removed from the page.
  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  // Lock the scrolling of the page while the drawer is open and give it back afterwards.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Move the focus into the drawer on opening and return it to the previous element on closing.
  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      const previous = previousFocusRef.current;
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) previous.focus({ preventScroll: true });
    };
  }, []);

  // Close with Escape and keep the Tab key inside the drawer, unless a dialog on top of it owns the keyboard.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (suspendedRef.current) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        requestClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [requestClose]);

  // Render the blurred backdrop and the panel in a portal, so no parent layout or stacking context can clip it.
  return createPortal(
    <div
      onMouseDown={(event) => {
        // A press that starts on the backdrop itself, and not inside the panel, closes the drawer.
        if (event.target === event.currentTarget && !suspendedRef.current) requestClose();
      }}
      className={cn(
        'fixed inset-0 z-[80] flex justify-end bg-charcoal/45 backdrop-blur-sm motion-reduce:animate-none print:hidden',
        closing ? 'animate-modal-backdrop-out' : 'animate-modal-backdrop-in',
      )}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'flex h-dvh w-full flex-col overflow-hidden bg-white shadow-hero outline-none motion-reduce:animate-none sm:max-w-md sm:rounded-l-2xl',
          closing ? 'animate-drawer-panel-out' : 'animate-drawer-panel-in',
          panelClassName,
        )}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-gold/25 bg-cream px-3.5 py-3 sm:px-4">
          <div className="min-w-0">
            <h2 id={titleId} className="break-all text-sm font-extrabold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-0.5 break-all text-[11px] text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={locked}
            aria-label={tr("Close")}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-charcoal shadow-card transition-all duration-200 hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-60"
          >
            <MdClose aria-hidden="true" className="size-4" />
          </button>
        </header>
        <div className={cn('flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5 sm:p-4', className)}>{children}</div>
        {footer && <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-gold/25 bg-white px-3.5 py-2.5 sm:px-4">{typeof footer === 'function' ? footer(requestClose) : footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}
