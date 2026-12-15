// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';

// Own the open state of a small popup menu and close it when the visitor clicks elsewhere or presses Escape.
export function useDismissibleMenu() {
  // Whether the menu is open.
  const [open, setOpen] = useState(false);
  // Element that wraps the button and the menu; clicks inside it never close the menu.
  const containerRef = useRef(null);

  // Open the menu when it is closed and close it when it is open.
  const toggle = useCallback(() => setOpen((value) => !value), []);
  // Close the menu.
  const close = useCallback(() => setOpen(false), []);

  // Listen for outside clicks and the Escape key while the menu is open.
  useEffect(() => {
    // Nothing to listen to while the menu is closed.
    if (!open) return undefined;

    // Close the menu when the pointer goes down outside of its container.
    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    // Close the menu with the Escape key.
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    // Remove both listeners when the menu closes or the component unmounts.
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return { open, toggle, close, containerRef };
}
